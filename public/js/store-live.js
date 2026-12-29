/* LIVE data store: Firebase phone OTP + Cloud Firestore.
   Two property databases: collections "land" and "homes".
   Who may read or write what is enforced by firestore.rules on Google's side. */
window.LiveStore = async function () {
  const load = src => new Promise((ok, bad) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => bad(new Error("Could not load " + src)); document.head.append(s); });
  for (const f of ["app", "auth", "firestore", "functions"]) await load(`vendor/firebase-${f}-compat.js`);
  firebase.initializeApp(HL_CONFIG.firebase);
  const auth = firebase.auth(), db = firebase.firestore();
  const MAXP = 8, MAXD = 6;
  const clean = o => JSON.parse(JSON.stringify(o));
  const col = id => id[0] === "L" ? "land" : "homes";
  const ref = id => db.collection(col(id)).doc(id);
  const S = { user: null, areas: DEFAULT_AREAS, staff: [], sets: {} };
  let cb = () => {}, offs = [], staffOff = null, confirmation = null, verifier = null, scope = "";
  const push = () => {
    const rows = new Map(), buyers = new Map();
    for (const [k, list] of Object.entries(S.sets)) list.forEach(r => (k.startsWith("buyers") ? buyers : rows).set(r.id, r));
    cb({ user: S.user, areas: S.areas, staff: S.staff, listings: [...rows.values()], buyers: [...buyers.values()] });
  };
  const fail = e => { console.error(e); window.dispatchEvent(new CustomEvent("hl-error", { detail: e.code === "permission-denied" ? "This login is not allowed to see that data." : e.message })); };
  const watch = (name, q) => offs.push(q.onSnapshot(s => { S.sets[name] = s.docs.map(x => ({ ...x.data(), id: x.id })); push(); }, fail));
  function subscribe() {
    const u = S.user, key = u ? u.uid + u.role + u.areas.join() : "public";
    if (key === scope) return push();
    scope = key; offs.forEach(f => f()); offs = []; S.sets = {}; S.staff = [];
    for (const c of ["land", "homes"]) {
      if (u?.role === "master") { watch(c, db.collection(c)); continue; }
      watch(c + ":public", db.collection(c).where("status", "==", "verified"));
      if (u) watch(c + ":mine", db.collection(c).where("createdBy", "==", u.uid));
      if (u?.role === "exec") u.areas.forEach(a => watch(c + ":" + a, db.collection(c).where("areaId", "==", a)));
    }
    if (u?.role === "master") {
      watch("buyers", db.collection("buyers"));
      offs.push(db.collection("staff").onSnapshot(s => { S.staff = s.docs.map(x => x.data()); push(); }, fail));
    } else if (u?.role === "exec") u.areas.forEach(a => watch("buyers:" + a, db.collection("buyers").where("areaId", "==", a)));
    push();
  }
  return {
    demo: false,
    init(f) {
      cb = f;
      db.collection("config").doc("areas").onSnapshot(s => { if (s.exists && s.data().list) { S.areas = s.data().list; push(); } }, fail);
      auth.onAuthStateChanged(u => {
        if (staffOff) { staffOff(); staffOff = null; }
        if (!u) { S.user = null; return subscribe(); }
        const phone = (u.phoneNumber || "").replace("+91", ""), base = { uid: u.uid, phone };
        if (phone === HL_CONFIG.masterPhone) { S.user = { ...base, role: "master", name: "Master", areas: [] }; return subscribe(); }
        staffOff = db.collection("staff").doc(u.phoneNumber).onSnapshot(s => {
          const d = s.exists && s.data();
          S.user = d && d.active ? { ...base, role: "exec", name: d.name, areas: d.areas || [] } : { ...base, role: "owner", name: "Seller", areas: [] };
          subscribe();
        }, fail);
      });
    },
    async sendOtp(phone) {
      if (verifier) { verifier.clear(); document.getElementById("captcha").innerHTML = ""; }
      const box = document.createElement("div"); document.getElementById("captcha").append(box);
      verifier = new firebase.auth.RecaptchaVerifier(box, { size: "invisible" });
      try { confirmation = await auth.signInWithPhoneNumber("+91" + phone, verifier); }
      catch (e) { throw new Error(({ "auth/too-many-requests": "Too many tries. Please wait some time and try again.", "auth/billing-not-enabled": "SMS OTP needs the Blaze plan to be switched on in Firebase.", "auth/operation-not-allowed": "Phone login or India SMS is not switched on in Firebase." })[e.code] || "OTP could not be sent: " + e.message); }
    },
    async confirmOtp(code) {
      try { await confirmation.confirm(code); }
      catch (e) { throw new Error(e.code === "auth/invalid-verification-code" ? "Wrong OTP. Please check and enter again." : e.code === "auth/code-expired" ? "This OTP has expired. Send a new one." : e.message); }
    },
    logout: () => auth.signOut(),
    async save(rec, info, photos, papers) {
      const r = ref(rec.id), b = db.batch();
      b.set(r, clean(rec));
      b.set(r.collection("private").doc("info"), clean(info));
      if (photos) for (let i = 0; i < MAXP; i++) { const p = r.collection("photos").doc("p" + i); photos[i] ? b.set(p, { data: photos[i] }) : b.delete(p); }
      if (papers) for (let i = 0; i < MAXD; i++) { const p = r.collection("private").doc("paper" + i); papers[i] ? b.set(p, { data: papers[i] }) : b.delete(p); }
      await b.commit();
    },
    async priv(id) {
      const c = ref(id).collection("private"), out = {};
      await Promise.all((S.user?.role === "owner" ? ["info"] : ["info", "review", "sale"]).map(async k => { const s = await c.doc(k).get(); if (s.exists) out[k] = s.data(); }));
      return out;
    },
    async photos(id) { const s = await ref(id).collection("photos").get(); return s.docs.map(x => x.data().data); },
    async papers(id) {
      const c = ref(id).collection("private");
      return (await Promise.all(Array.from({ length: MAXD }, (_, i) => c.doc("paper" + i).get()))).filter(s => s.exists).map(s => s.data().data);
    },
    async review(id, patch, review) { const b = db.batch(); b.update(ref(id), clean(patch)); b.set(ref(id).collection("private").doc("review"), clean(review)); await b.commit(); },
    async market(id, market, sale) { const b = db.batch(); b.update(ref(id), { market, updatedAt: Date.now() }); if (sale) b.set(ref(id).collection("private").doc("sale"), clean(sale)); await b.commit(); },
    async remove(id) {
      const b = db.batch(), r = ref(id);
      for (let i = 0; i < MAXP; i++) b.delete(r.collection("photos").doc("p" + i));
      for (let i = 0; i < MAXD; i++) b.delete(r.collection("private").doc("paper" + i));
      ["info", "review", "sale"].forEach(k => b.delete(r.collection("private").doc(k)));
      b.delete(r); await b.commit();
    },
    saveBuyer: b => db.collection("buyers").doc(b.id).set(clean(b)),
    removeBuyer: id => db.collection("buyers").doc(id).delete(),
    saveStaff: s => db.collection("staff").doc("+91" + s.phone).set(clean(s)),
    removeStaff: p => db.collection("staff").doc("+91" + p).delete(),
    saveAreas: list => db.collection("config").doc("areas").set({ list: clean(list) }),
    async expand(url) { const r = await firebase.app().functions(HL_CONFIG.functionsRegion).httpsCallable("expandLink")({ url }); return r.data.url || null; }
  };
};
