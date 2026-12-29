(function () {
  "use strict";
  const $ = s => document.querySelector(s), e = U.esc, cfg = HL_CONFIG, preview = !!(HL_CONFIG.preview || window.claude);
  const STATUS = { verified: "Verified", pending: "Waiting for check", returned: "Sent back" };
  const NEED = cfg.publicNeeds || ["loc", "pap"];
  const marks = r => Object.values(VERIFY).map(v => `<span class="pill ${r[v.field] ? "verified" : ""}">${v.name} ${r[v.field] ? "verified" : "not verified"}</span>`).join(" ");
  const MARKET = { available: "Available", hold: "On hold", sold: "Sold" };
  let store, st = { user: null, areas: DEFAULT_AREAS, listings: [], buyers: [], staff: [] };
  let map = null, route = "", loginPhone = "", loginStep = 1, shown = null, fitted = false, ready = false;
  const filter = { db: "", area: "", type: "", max: "", q: "", status: "" };

  /* ---------- small helpers ---------- */
  let tt; const toast = m => { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("on"), 4200); };
  const role = () => st.user?.role || "public";
  const isStaff = () => ["master", "exec"].includes(role());
  const area = id => st.areas.find(a => a.id === id) || { id, name: "Unknown area", group: "other", lat: 25.6, lng: 85.12 };
  const rec = id => st.listings.find(r => r.id === id);
  const covers = r => role() === "master" || (role() === "exec" && st.user.areas.includes(r.areaId));
  const canEdit = r => covers(r) || (st.user && r.createdBy === st.user.uid && r.source === "owner");
  const newId = p => p + Array.from(crypto.getRandomValues(new Uint8Array(6)), b => "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"[b & 31]).join("");
  const go = h => { if (location.hash === "#" + h) render(true); else location.hash = h; };
  const busy = async (btn, fn) => { if (btn) btn.disabled = true; try { return await fn(); } catch (x) { console.error(x); toast(x.code === "permission-denied" ? "Not allowed for this login." : x.message || "Something went wrong"); } finally { if (btn) btn.disabled = false; } };
  const sizeText = r => `${U.num(r.size, 2)} ${U.UNIT_LABEL[r.unit] || ""}`;
  const priceText = r => r.price > 0 ? U.money(r.price) : r.rate > 0 ? rateText(r) : "Price on request";
  const rateText = r => r.rate > 0 && r.rateUnit !== "total" ? `${U.money(r.rate)} per ${U.UNIT_LABEL[r.rateUnit]}` : "";
  const areaOptions = (sel, list = st.areas.filter(a => a.on), first = "") => first + Object.entries(AREA_GROUPS).map(([g, n]) => {
    const l = list.filter(a => a.group === g); return l.length ? `<optgroup label="${e(n)}">${l.map(a => `<option value="${e(a.id)}"${a.id === sel ? " selected" : ""}>${e(a.name)}</option>`).join("")}</optgroup>` : "";
  }).join("");
  const opts = (list, sel, blank) => (blank ? `<option value="">${blank}</option>` : "") + list.map(o => { const [v, t] = Array.isArray(o) ? o : [o, o || "Not noted"]; return `<option value="${e(v)}"${String(v) === String(sel ?? "") ? " selected" : ""}>${e(t)}</option>`; }).join("");

  /* A drawing to scale when there is no photo: plot = front x depth, home = building */
  function sketch(r) {
    if (r.db === "land") {
      const f = r.front || 40, d = r.depth || 60, k = Math.min(110 / f, 62 / d), w = f * k, h = d * k, x = 80 - w / 2, y = 74 - h;
      const lines = r.type === "Plotting development" ? Array.from({ length: 5 }, (_, i) => `<path d="M${x + w * (i + 1) / 6} ${y}V${y + h}"/>`).join("") + `<path d="M${x} ${y + h / 2}H${x + w}" stroke-width="4"/>` : "";
      return `<svg viewBox="0 0 160 100" role="img" aria-label="Plot shape${r.front ? `, ${r.front} by ${r.depth} feet` : ""}" preserveAspectRatio="xMidYMid slice"><rect width="160" height="100" fill="#f3e3cd"/><rect y="78" width="160" height="22" fill="#59636e"/><path d="M0 89H160" stroke="#fff" stroke-dasharray="8 6"/><g fill="#fff" stroke="#b45f06" stroke-width="2"><rect x="${x}" y="${y}" width="${w}" height="${h}"/>${lines}</g>${r.front ? `<text x="80" y="${y + h / 2 + 4}" font-size="11" font-weight="700" text-anchor="middle" fill="#7a3f02" stroke="#fff" stroke-width="3" paint-order="stroke" font-family="Figtree,Arial">${U.num(r.front)}×${U.num(r.depth)} ft</text>` : ""}</svg>`;
    }
    const low = /Bungalow|Duplex|house/i.test(r.type), n = low ? 2 : 6, W = low ? 76 : 46, y = 82 - n * 11;
    return `<svg viewBox="0 0 160 100" role="img" aria-label="${e(r.type)}" preserveAspectRatio="xMidYMid slice"><rect width="160" height="100" fill="#dbe5ff"/><rect y="82" width="160" height="18" fill="#59636e"/><rect x="${80 - W / 2}" y="${y}" width="${W}" height="${n * 11}" fill="#1d4ed8"/>${low ? `<path d="M${76 - W / 2} ${y}H${84 + W / 2}" stroke="#14191f" stroke-width="4"/>` : ""}<g fill="#fff">${Array.from({ length: n }, (_, i) => Array.from({ length: low ? 5 : 3 }, (_, j) => `<rect x="${84 - W / 2 + j * 14}" y="${y + 3 + i * 11}" width="8" height="5"/>`).join("")).join("")}</g></svg>`;
  }
  const thumb = r => U.imgOk(r.cover) ? `<img class="thumb" alt="" src="${r.cover}">` : sketch(r).replace("<svg ", '<svg class="thumb" ');
  const itemHtml = r => `<a class="item" href="#p-${e(r.id)}">${thumb(r)}<span><span class="price">${e(priceText(r))}</span><b>${e(r.title)}</b><span class="meta"><span>${e(sizeText(r))}</span>${r.bhk ? `, <span>${e(r.bhk)} BHK</span>` : ""} · <span>${e(area(r.areaId).name)}</span></span>${marks(r)} ${r.status === "returned" ? `<span class="pill returned">${STATUS.returned}</span> ` : ""}${r.market !== "available" ? `<span class="pill">${MARKET[r.market]}</span>` : ""}</span></a>`;

  function ask(title, body, okText = "Yes", danger) {
    return new Promise(done => {
      const d = $("#dlg");
      d.innerHTML = `<form method="dialog"><h2>${e(title)}</h2>${body}<div class="row"><button class="main ${danger ? "danger" : ""}" value="ok" ${danger ? 'style="background:#b3261e;color:#fff"' : ""}>${e(okText)}</button><button type="button" data-x>Cancel</button></div></form>`;
      let res = null;
      d.querySelector("[data-x]").onclick = () => d.close();
      d.querySelector("form").onsubmit = ev => { ev.preventDefault(); res = Object.fromEntries(new FormData(ev.target)); res._all = k => new FormData(ev.target).getAll(k); d.close(); };
      d.onclose = () => done(res);
      d.showModal();
    });
  }

  /* ---------- shell ---------- */
  function nav() {
    const waiting = st.listings.filter(r => r.status === "pending" && covers(r)).length, u = st.user;
    const tabs = role() === "master" ? [["map", "Map"], ["add", "Add"], ["check", "Verify", waiting], ["buyers", "Buyers"], ["areas", "Areas"], ["team", "Team"]]
      : role() === "exec" ? [["map", "Map"], ["add", "Add"], ["check", "My work", st.listings.filter(r => r.status === "returned" && covers(r)).length], ["buyers", "Buyers"]]
        : u ? [["map", "Map"], ["add", "Sell property"], ["mine", "My property"]] : [];
    const cur = route.startsWith("p-") ? "map" : route.startsWith("edit-") ? "add" : route;
    const links = tabs.map(([h, t, n]) => `<a href="#${h}"${cur === h ? ' aria-current="page"' : ""}>${t}${n ? `<span class="n">${n}</span>` : ""}</a>`).join("");
    $("#top").innerHTML = `<a class="logo" href="#${u ? "map" : "login"}">Jamin Ghar<small>${u ? `<span>${e(u.name)}</span>` : "Homelayer Infra"}</small></a><nav>${links}</nav><button class="lang" data-act="lang">${HINDI.on ? "English" : "हिंदी"}</button><button data-act="${u ? "logout" : "tologin"}">${u ? "Log out" : "Log in"}</button>`;
    $("#tabs").innerHTML = links;
    $("#keywait").hidden = !u;
  }
  const visible = () => st.listings.filter(r => {
    if (role() === "public" && (r.status !== "verified" || r.market === "sold")) return false;
    if (role() === "owner" && r.market === "sold" && r.createdBy !== st.user.uid) return false;
    if (filter.db && r.db !== filter.db) return false;
    if (filter.area && (filter.area.startsWith("g:") ? area(r.areaId).group !== filter.area.slice(2) : r.areaId !== filter.area)) return false;
    if (filter.type && r.type !== filter.type) return false;
    if (filter.max && !(r.price > 0 && r.price <= +filter.max)) return false;
    if (filter.status && r.status !== filter.status && r.market !== filter.status && !(filter.status === "locOk" && r.locOk) && !(filter.status === "papersOk" && r.papersOk)) return false;
    if (filter.q) { const t = [r.title, r.locality, r.id, r.mauza, isStaff() ? r.khesra : "", r.project, r.type, area(r.areaId).name].join(" ").toLowerCase(); if (!filter.q.toLowerCase().split(/\s+/).every(w => t.includes(w))) return false; }
    return true;
  }).sort((a, b) => b.updatedAt - a.updatedAt);

  const COLOR = { land: "#b45f06", homes: "#1d4ed8" };
  function drawPins() {
    if (!map) return;
    const list = visible(), sel = route.startsWith("p-") ? route.slice(2) : "";
    const byArea = map.zoom() < 13 && (!filter.area || filter.area.startsWith("g:")) && !sel;
    if (byArea) {
      const g = {}; list.forEach(r => { (g[r.areaId] ||= { land: 0, homes: 0 })[r.db]++; });
      map.pins(HLMap.spread(Object.entries(g).map(([id, c]) => { const a = area(id), b = HLMap.bubbleSvg(a.name.replace(" Circle", ""), c.land, c.homes); return { lat: a.lat, lng: a.lng, svg: b.svg, w: b.w, h: b.h, ax: b.w / 2, ay: b.h / 2, title: `${a.name}: ${c.land} land, ${c.homes} homes`, onClick: () => { filter.area = id; panelList(); drawPins(); map.fit(list.filter(r => r.areaId === id).map(r => r.loc)); } }; }), map.zoom()));
    } else map.pins(list.map(r => ({ lat: r.loc.lat, lng: r.loc.lng, w: r.id === sel ? 48 : 34, h: r.id === sel ? 62 : 44, ax: r.id === sel ? 24 : 17, ay: r.id === sel ? 61 : 43, z: r.id === sel ? 5 : 1, svg: HLMap.pinSvg(r.status === "verified" ? COLOR[r.db] : "#68727d", r.db), title: r.title + ", " + T(priceText(r)), onClick: () => go("p-" + r.id) })));
  }

  /* ---------- left panel: login, list, one property ---------- */
  function panelLogin() {
    const d = store.demo;
    $("#panel").innerHTML = `<div class="login"><h1>Verified land and homes in Patna district</h1>
      ${loginStep === 1 ? `<form data-form="phone" class="d" style="padding:0"><label>Mobile number<span class="tel"><b>+91</b><input id="lphone" name="phone" type="tel" inputmode="numeric" autocomplete="tel-national" maxlength="14" required value="${e(loginPhone)}"></span></label><p class="err" id="lerr" hidden></p><button class="main">Send OTP</button></form>`
        : `<form data-form="otp" class="d" style="padding:0"><label>OTP sent to +91 ${e(loginPhone)}<input class="otp" id="lotp" name="otp" inputmode="numeric" autocomplete="one-time-code" maxlength="6" required></label><p class="err" id="lerr" hidden></p><button class="main">Log in</button><button type="button" class="link" data-act="changephone">Change number</button></form>`}
      ${d ? `<div class="box"><b>Try it as</b><div class="row"><button data-act="as" data-p="9000000001">Master</button><button data-act="as" data-p="9000000002">Area executive</button><button data-act="as" data-p="9000000009">Seller</button></div><p class="hint">Demo OTP is 123456. No SMS is sent.</p></div>` : ""}
      <button data-act="browse">See verified property without login</button>
      <p class="hint">Want to sell? Log in with your mobile number and send your plot, flat or bungalow with its location.</p></div>`;
  }
  function panelList() {
    const P = $("#panel"), list = visible(), types = filter.db ? TYPES[filter.db] : [...TYPES.land, ...TYPES.homes];
    const had = document.activeElement?.id, pos = had === "fq" ? document.activeElement.selectionStart : 0, top = P.scrollTop;
    const mine = role() === "exec" ? `<optgroup label="My areas">${st.user.areas.map(i => `<option value="${e(i)}">${e(area(i).name)}</option>`).join("")}</optgroup>` : "";
    P.innerHTML = `<div class="filters"><div class="seg">${[["", "All"], ["land", "Land"], ["homes", "Homes"]].map(([k, t]) => `<button class="${k}" data-act="db" data-k="${k}" aria-pressed="${filter.db === k}">${t}</button>`).join("")}</div>
      <input class="wide" id="fq" type="search" placeholder="${isStaff() ? "Search place, project or khesra" : "Search place or project"}" aria-label="Search" value="${e(filter.q)}">
      <select id="farea" class="wide" aria-label="Area"><option value="">All Patna district</option>${mine}${Object.entries(AREA_GROUPS).filter(([g]) => st.areas.some(a => a.group === g)).map(([g, n]) => `<option value="g:${g}"${filter.area === "g:" + g ? " selected" : ""}>All of ${e(n)}</option>`).join("")}${areaOptions(filter.area)}</select>
      <select id="ftype" aria-label="Type">${opts(types, filter.type, "Any type")}</select>
      <select id="fmax" aria-label="Highest price">${opts([[3e6, "Up to ₹30 lakh"], [5e6, "Up to ₹50 lakh"], [1e7, "Up to ₹1 crore"], [2e7, "Up to ₹2 crore"], [5e7, "Up to ₹5 crore"]], filter.max, "Any price")}</select>
      ${isStaff() ? `<select id="fstatus" class="wide" aria-label="Status">${opts([["verified", "Fully verified"], ["locOk", "Location verified"], ["papersOk", "Papers verified"], ["pending", "Waiting for check"], ["returned", "Sent back"], ["available", "Available"], ["hold", "On hold"], ["sold", "Sold"]], filter.status, "Any status")}</select>` : ""}
      <div class="wide row"><b class="grow">${list.length} ${list.length === 1 ? "property" : "properties"}</b>${Object.values(filter).some(Boolean) ? '<button class="link" data-act="clear">Clear filters</button>' : ""}${role() === "master" && !preview ? '<button class="link" data-act="csv">Download list</button>' : ""}</div></div>
      ${list.slice(0, 200).map(itemHtml).join("") || `<p class="pad mute">No property matches. ${Object.values(filter).some(Boolean) ? "Clear a filter to see more." : "New property appears here after it is verified."}</p>`}${list.length > 200 ? '<p class="pad mute">Showing the latest 200. Use a filter to see others.</p>' : ""}`;
    P.scrollTop = top;
    if (had && P.querySelector("#" + had)) { const el = $("#" + had); el.focus(); if (had === "fq") el.setSelectionRange(pos, pos); }
  }
  const METHOD = { gps: "Taken on site by GPS", shared: "From a shared location", pin: "Placed on the map by hand" };
  async function panelDetail(id) {
    const r = rec(id), P = $("#panel");
    if (!r || (role() === "public" && r.status !== "verified")) { shown = null; P.innerHTML = `<div class="d"><a href="#map">Back to list</a><h2>${ready ? "This property is not open for viewing" : "Loading…"}</h2>${ready ? "<p>It may be sold, removed or still being verified.</p>" : ""}</div>`; return; }
    shown = id; P.scrollTop = 0;
    const staff = covers(r), edit = canEdit(r), facts = FIELDS[r.db].filter(f => r[f[0]] !== undefined && r[f[0]] !== "" && r[f[0]] !== 0 && (staff || !STAFF_ONLY.includes(f[0]))).map(f => [f[1], f[2] === "num" ? U.num(r[f[0]]) : r[f[0]]]);
    const pps = r.price > 0 && U.toSqft(r.size, r.unit) ? r.price / U.toSqft(r.size, r.unit) : 0;
    P.innerHTML = `<div class="d"><a href="#map">Back to list</a>
      <div><span class="pill ${r.db}">${e(r.type)}</span> ${marks(r)} ${r.status === "returned" ? `<span class="pill returned">${STATUS.returned}</span>` : ""} ${r.market !== "available" ? `<span class="pill">${MARKET[r.market]}</span>` : ""}</div>
      <h1 style="font-size:25px" lang="und">${e(r.title)}</h1>
      ${r.status === "returned" && edit ? `<div class="box"><p class="err">Sent back: ${e(r.reason)}</p></div>` : ""}
      <div id="photos">${U.imgOk(r.cover) ? `<img class="hero" alt="" src="${r.cover}">` : sketch(r).replace("<svg ", '<svg class="hero" ') + '<p class="hint">Drawing only. No photo added yet.</p>'}</div>
      <div><div class="big">${e(priceText(r))}</div><span class="mute">${e([r.price > 0 ? rateText(r) : "", pps && r.rateUnit !== "sqft" ? `about ₹${U.num(pps)} per sq ft` : ""].filter(Boolean).join(", "))}</span></div>
      <dl><dt>Size</dt><dd>${e(sizeText(r))}${r.unit !== "sqft" ? ` (${U.num(U.toSqft(r.size, r.unit))} sq ft)` : r.db === "land" ? ` (${U.num(r.size / 1361.25, 2)} katha)` : ""}</dd><dt>Place</dt><dd>${[r.locality, area(r.areaId).name].filter((x, i, a) => x && a.indexOf(x) === i).map(x => `<span>${e(x)}</span>`).join(", ")}</dd>${facts.map(([k, v]) => `<dt>${e(k)}</dt><dd>${e(v)}</dd>`).join("")}<dt>Property no.</dt><dd>${e(r.id)}</dd>${edit ? `<dt>Location</dt><dd>${METHOD[r.loc.method] || ""}${r.loc.acc ? `, within ${U.num(r.loc.acc)} m` : ""}</dd><dt>Entered by</dt><dd><span>${e(r.createdName)}</span>, <span>${U.date(r.createdAt)}</span></dd>` : ""}</dl>
      ${r.note ? `<p>${e(r.note)}</p>` : ""}
      <div class="row"><a class="btn" target="_blank" rel="noopener" href="${U.gmap(r.loc)}">Open in Google Maps</a><a class="btn" target="_blank" rel="noopener" href="${U.gdir(r.loc)}">Directions</a></div>
      ${r.status === "verified" ? `<div class="row"><a class="btn main" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(shareText(r))}">Share on WhatsApp</a><button data-act="copy" data-id="${e(id)}">Copy details</button></div>` : edit ? '<p class="hint">Sharing opens after location and papers are both verified.</p>' : ""}
      ${!staff && r.status === "verified" && r.market !== "sold" ? `<form class="box" data-form="enquiry" data-id="${e(id)}"><h3>Interested in this property?</h3><label>Your name<input id="qname" name="name" maxlength="80" required></label><label>Mobile number<input id="qphone" name="phone" type="tel" inputmode="numeric" maxlength="14" required></label><label>Message<textarea id="qnote" name="note" rows="2" maxlength="500"></textarea></label><button class="main">Send enquiry</button>${cfg.salesPhone ? `<a class="btn" href="tel:+91${e(cfg.salesPhone)}">Call ${e(cfg.salesPhone)}</a>` : ""}</form>` : ""}
      <div id="staffbox"></div></div>`;
    store.photos(id).then(ph => { ph = ph.map(U.imgOk).filter(Boolean); if (shown === id && ph.length && $("#photos")) $("#photos").innerHTML = `<div class="strip">${ph.map((p, i) => `<img src="${p}" alt="Photo ${i + 1}">`).join("")}</div>`; }).catch(() => {});
    if (edit) busy(null, async () => {
      const [pv, papers] = await Promise.all([store.priv(id), store.papers(id)]);
      if (shown !== id || !$("#staffbox")) return;
      const inf = pv.info || {}, docs = inf.docs || {}, rv = pv.review || {}, master = role() === "master", C = CHECKS[r.db];
      $("#staffbox").innerHTML = `<div style="display:grid;gap:16px"><div class="box"><h3>Owner (never shown to public)</h3><p><b>${e(inf.ownerName || "Not noted")}</b>${inf.ownerRole ? `, <span>${e(inf.ownerRole)}</span>` : ""}</p>${U.phone10(inf.ownerPhone) ? `<div class="row"><a class="btn" href="tel:+91${U.phone10(inf.ownerPhone)}">Call ${U.phone10(inf.ownerPhone)}</a><a class="btn" target="_blank" rel="noopener" href="https://wa.me/91${U.phone10(inf.ownerPhone)}">WhatsApp</a></div>` : ""}${inf.notes ? `<p>${e(inf.notes)}</p>` : ""}
        ${papers.length ? `<b>Papers</b><div class="pics">${papers.map(U.imgOk).filter(Boolean).map((p, i) => `<div><img src="${p}" alt="Paper ${i + 1}" data-act="paper" style="cursor:zoom-in"></div>`).join("")}</div>` : '<p class="hint">No photos of papers added.</p>'}</div>
        ${master ? Object.entries(VERIFY).map(([k, w]) => `<form class="box" data-form="review" data-by="${k}" data-id="${e(id)}"><h3>${w.name} verification</h3>${r[w.field] ? `<p><span class="pill verified">${w.name} verified</span> <span>${U.date(r[w.field])}</span></p>` : k === "loc" ? `<p><a target="_blank" rel="noopener" href="${U.gmap(r.loc)}">Open in Google Maps</a></p>` : ""}<div>${C.filter(c => c.by === k).map(c => `<label class="tick"><input type="checkbox" name="${c.key}" ${rv.checks?.[c.key] ? "checked" : ""} ${c.must ? "data-must" : ""}><span><span>${e(c.label)}</span>${c.must ? "" : " <span>(optional)</span>"}${docs[c.key] ? ' <span class="pill">Seen by entry person</span>' : ""}</span></label>`).join("")}</div>${r[w.field] ? `<button type="button" data-act="unmark" data-by="${k}" data-id="${e(id)}">Remove this verification</button>` : `<button class="main">Mark ${w.name.toLowerCase()} verified</button><p class="hint" data-left></p>`}</form>`).join("") + (r.status === "returned" ? "" : `<div class="box"><label>Reason, if sending back<textarea id="reason" rows="2" maxlength="300"></textarea></label><button type="button" data-act="sendback" data-id="${e(id)}">Send back to correct</button></div>`)
          : `<div class="box"><h3>Noted at entry</h3><div>${C.map(c => `<div>${docs[c.key] ? "✓" : "–"} ${e(c.label)}${!docs[c.key] && c.must ? ' <span class="pill returned">Needed</span>' : ""}</div>`).join("")}</div></div>`}
        ${staff && r.status === "verified" ? `<form class="box" data-form="market" data-id="${e(id)}"><h3>Sale status</h3><label>Status<select name="market" id="mk">${opts(Object.entries(MARKET), r.market)}</select></label><div class="f"><label>Buyer name<input name="buyer" id="mkb" maxlength="80" value="${e(pv.sale?.buyer)}"></label><label>Final price (₹)<input name="amount" id="mka" inputmode="numeric" value="${e(pv.sale?.amount || "")}"></label><label>Token received (₹)<input name="token" id="mkt" inputmode="numeric" value="${e(pv.sale?.token || "")}"></label></div><button>Save status</button></form>` : ""}
        <div class="row"><a class="btn" href="#edit-${e(id)}">Edit details</a>${master ? `<button class="danger" data-act="del" data-id="${e(id)}">Delete</button>` : ""}</div></div>`;
      leftToTick();
    });
  }
  function leftToTick() {
    document.querySelectorAll('[data-form="review"]').forEach(f => {
      const b = f.querySelector("button.main"); if (!b) return;
      const n = [...f.querySelectorAll("[data-must]")].filter(c => !c.checked).length;
      b.disabled = n > 0; f.querySelector("[data-left]").textContent = n ? `${n} needed ${n === 1 ? "point" : "points"} still to tick.` : "";
    });
  }
  /* Marks or removes one verification. Buyers see the property when all of NEED are done. */
  const setMark = (id, by, on) => {
    const r = rec(id), now = Date.now(), p = { locOk: r.locOk || null, papersOk: r.papersOk || null, updatedAt: now }; p[VERIFY[by].field] = on ? now : null;
    const all = NEED.every(k => p[VERIFY[k].field]);
    p.status = all ? "verified" : r.status === "returned" && !on ? "returned" : "pending"; p.verifiedAt = all ? r.verifiedAt || now : null; if (on) p.reason = "";
    return store.review(id, p, reviewData()).then(() => all);
  };
  const shareText = r => [`*${r.title}*`, [r.type, sizeText(r), r.bhk && r.bhk + " BHK"].filter(Boolean).map(T).join(", "), `${T("Price")}: ${T(priceText(r))}`, `${T("Place")}: ${[r.locality, T(area(r.areaId).name)].filter(Boolean).join(", ")}`, r.locOk ? "✓ " + T("Location verified") : "", r.papersOk ? "✓ " + T("Papers verified") : "", `${T("Location")}: ${U.gmap(r.loc)}`, preview ? "" : `${T("Details")}: ${location.origin}${location.pathname}#p-${r.id}`, cfg.salesPhone ? `Call ${cfg.company}: ${cfg.salesPhone}` : cfg.company].filter(Boolean).join("\n");

  /* ---------- add / edit ---------- */
  let form = null;                       // {id, db, loc, photos, papers, old}
  const DKEY = "hl-draft-v1";
  const saveDraft = () => { if (!form || form.old) return; const v = Object.fromEntries(new FormData($("#pf"))); v._docs = [...document.querySelectorAll('#pf [name^="doc_"]:checked')].map(c => c.name); try { localStorage.setItem(DKEY, JSON.stringify({ db: form.db, loc: form.loc, uid: st.user.uid, v })); } catch (x) { /* storage off */ } };
  const readDraft = () => { try { const d = JSON.parse(localStorage.getItem(DKEY)); return d && d.uid === st.user.uid ? d : null; } catch (x) { return null; } };
  const clearDraft = () => { try { localStorage.removeItem(DKEY); } catch (x) { /* storage off */ } };

  async function pageForm(id) {
    form?.map?.destroy(); form = null;
    let old = null, info = {}, photos = [], papers = [], v = {}, loc = null, db = filter.db || "land";
    if (id) {
      old = rec(id);
      if (!old || !canEdit(old)) { $("#page").innerHTML = `<div class="wrap"><p>${ready ? "You cannot edit this property." : "Loading…"}</p></div>`; return; }
      $("#page").innerHTML = '<div class="wrap"><p>Loading…</p></div>';
      const got = await busy(null, () => Promise.all([store.priv(id), store.photos(id), store.papers(id)]));
      if (!got || route !== "edit-" + id) return;
      info = got[0].info || {}; photos = got[1]; papers = got[2]; db = old.db; loc = old.loc;
      v = { ...old, ownerName: info.ownerName, ownerPhone: info.ownerPhone, ownerRole: info.ownerRole, notes: info.notes, _docs: Object.keys(info.docs || {}).filter(k => info.docs[k]).map(k => "doc_" + k) };
    } else { const d = readDraft(); if (d) { db = d.db; loc = d.loc; v = d.v || {}; if (d.loc || v.title) toast("Your unfinished entry is back. Please add photos again."); } }
    form = { id, old, db, loc, photos: [...photos], papers: [...papers], v, touchedArea: !!v.areaId };
    drawForm();
  }
  function drawForm() {
    const { db, v, old } = form, F = FIELDS[db], T = TYPES[db], type = T.includes(v.type) ? v.type : T[0];
    const areas = role() === "exec" ? st.areas.filter(a => a.on && st.user.areas.includes(a.id)) : st.areas.filter(a => a.on);
    const inp = ([k, l, kind, o, hint, only]) => `<label ${only ? `data-only="${e(only)}"` : ""}>${e(l)}${kind === "sel" ? `<select id="f_${k}" name="${k}">${opts(o, v[k])}</select>` : `<input id="f_${k}" name="${k}" ${kind === "num" ? 'inputmode="decimal" data-num' : 'maxlength="100"'} value="${e(v[k])}">`}${hint ? `<small>${e(hint)}</small>` : ""}</label>`;
    const units = db === "land" ? ["katha", "dhur", "decimal", "bigha", "acre", "sqft"] : ["sqft"];
    form.map?.destroy();
    $("#page").innerHTML = `<form class="wrap" id="pf" data-form="property" novalidate><div class="head"><h1>${old ? "Edit " + e(old.id) : role() === "owner" ? "Sell your property" : "Add property"}</h1>${old ? "" : '<button type="button" class="link" data-act="cleardraft">Clear form</button>'}</div>
      ${old ? "" : `<div class="choice">${["land", "homes"].map(k => `<button type="button" class="${k}" data-act="formdb" data-k="${k}" aria-pressed="${db === k}">${DB_NAME[k]}<small>${k === "land" ? "Plot, parcel, large plot, plotting" : "Flat, bungalow, duplex, house"}</small></button>`).join("")}</div>`}
      <fieldset><legend>Location</legend><div class="row" style="margin-bottom:10px"><button type="button" class="main" data-act="gps">Use my current location</button>${role() !== "owner" ? '<button type="button" data-act="asklink">Ask owner to send location</button>' : ""}</div>
        <label>Or paste a shared location<input id="paste" autocomplete="off" placeholder="WhatsApp or Google Maps link, or 25.6123, 85.1012"></label><p class="hint" id="locmsg" style="margin:8px 0"></p><div class="pick" id="pick"></div><p class="hint">Stand on the plot when using current location. You can also tap the map or drag the pin.</p>
        <div class="f" style="margin-top:12px"><label>Area<select id="f_areaId" name="areaId" required>${areaOptions(v.areaId, areas, '<option value="">Choose area</option>')}</select><small id="areahint"></small></label><label>Locality / mohalla<input id="f_locality" name="locality" maxlength="80" value="${e(v.locality)}"></label></div></fieldset>
      <fieldset><legend>Details</legend><div class="f"><label>Type<select id="f_type" name="type">${opts(T, type)}</select></label><label class="full">Title<input id="f_title" name="title" maxlength="120" required value="${e(v.title)}"><small>Short line buyers will see, such as “Corner plot near Saguna More”</small></label>
        <label>${db === "land" ? "Size" : "Super built-up area"}<input id="f_size" name="size" inputmode="decimal" data-num required value="${e(v.size)}"></label><label>Unit<select id="f_unit" name="unit">${opts(units.map(u => [u, U.UNIT_LABEL[u]]), v.unit)}</select><small id="conv"></small></label>${F.map(inp).join("")}
        <label class="full">Description<textarea id="f_note" name="note" rows="3" maxlength="800">${e(v.note)}</textarea><small>Shown to buyers. Do not write the owner's name or number here.</small></label></div></fieldset>
      <fieldset><legend>Price</legend><div class="f"><label>Rate (₹)<input id="f_rate" name="rate" inputmode="decimal" data-num value="${e(v.rate || "")}"></label><label>Rate is per<select id="f_rateUnit" name="rateUnit">${opts([...(db === "land" ? ["katha", "decimal", "sqft", "bigha", "acre"] : ["sqft"]).map(u => [u, U.UNIT_LABEL[u]]), ["total", "Whole property only"]], v.rateUnit || (db === "land" ? "katha" : "total"))}</select></label><label>Total price (₹)<input id="f_price" name="price" inputmode="decimal" data-num value="${e(v.price || "")}"><small id="pricew"></small></label></div></fieldset>
      <fieldset><legend>Photos</legend><p class="hint">Up to 8. Buyers see these.</p><div class="pics" id="ph"></div><label class="btn" style="margin-top:10px">Add photos<input type="file" id="phin" accept="image/*" multiple hidden></label></fieldset>
      <fieldset><legend>Owner and papers</legend><p class="hint">Only your office can see this part.</p><div class="f"><label>Owner / seller name<input id="f_ownerName" name="ownerName" maxlength="80" required value="${e(v.ownerName)}"></label><label>Owner mobile<input id="f_ownerPhone" name="ownerPhone" type="tel" inputmode="numeric" maxlength="14" required value="${e(v.ownerPhone || (role() === "owner" ? st.user.phone : ""))}"></label><label>Who is this<select id="f_ownerRole" name="ownerRole">${opts(["Owner", "Family member", "Power of attorney", "Broker", "Builder"], v.ownerRole)}</select></label></div>
        <p style="margin:14px 0 0"><b>Tick what ${role() === "owner" ? "you have" : "you have seen"}</b></p><div class="ticks">${CHECKS[db].filter(c => role() !== "owner" || c.key !== "site").map(c => `<label class="tick"><input type="checkbox" name="doc_${c.key}" ${(v._docs || []).includes("doc_" + c.key) ? "checked" : ""}><span>${e(c.label)}${c.must ? "" : " (optional)"}</span></label>`).join("")}</div>
        <p class="hint">Photos of papers, up to 6.</p><div class="pics" id="pa"></div><label class="btn" style="margin:10px 0">Add papers<input type="file" id="pain" accept="image/*" multiple hidden></label><label>Office notes<textarea id="f_notes" name="notes" rows="2" maxlength="500">${e(v.notes)}</textarea></label></fieldset>
      <p class="err" id="ferr" hidden></p><div class="row"><button class="main">${old ? "Save and send for check" : "Send for verification"}</button><span class="hint">${old && old.status === "verified" ? "It leaves the public map until verified again." : "It shows to buyers only after the master verifies location and papers."}</span></div></form>`;
    pics(); onlyType(); numbers(); setLoc(form.loc, null, true);
    const f = form;
    HLMap.create($("#pick"), { center: f.loc || HLMap.PATNA, zoom: f.loc ? 16 : 11, satellite: true, onClick: l => setLoc({ ...l, method: "pin" }) }).then(m => { if (form !== f) return m.destroy(); f.map = m; pickPin(); });
  }
  const pickPin = () => { const f = form; if (!f?.map) return; f.map.pins(f.loc ? [{ ...f.loc, w: 41, h: 53, ax: 20, ay: 52, title: "Property location", svg: HLMap.pinSvg(COLOR[f.db], f.db), onDrag: l => setLoc({ ...l, method: "pin" }) }] : []); };
  function setLoc(l, msg, first) {
    if (!form) return;
    if (l && !first) { l = { lat: +l.lat.toFixed(6), lng: +l.lng.toFixed(6), acc: l.acc ? Math.round(l.acc) : 0, method: l.method, at: Date.now() }; form.loc = l; pickPin(); }
    const box = $("#locmsg"); if (!box) return;
    if (!l) { box.textContent = msg || "No location yet."; return; }
    const near = U.nearestArea(l, st.areas.filter(a => a.on)), sel = $("#f_areaId");
    const far = !near || near.d > 20, mine = [...sel.options].some(o => o.value === near?.area.id);
    if (!first && !far && !form.touchedArea && mine) sel.value = near.area.id;
    box.innerHTML = `<b style="color:var(--${far ? "bad" : "ok"})">${far ? "This is outside Patna district." : "Location set"}</b> ${l.lat}, ${l.lng}. ${METHOD[l.method] || ""}${l.acc ? `, within ${U.num(l.acc)} m` : ""}.${l.acc > 40 ? " Accuracy is weak: move to open sky and try again." : ""}${msg ? " " + e(msg) : ""}`;
    $("#areahint").textContent = far ? "" : mine ? `Nearest: ${near.area.name}. Please confirm.` : `Nearest is ${near.area.name}, which is not in your areas.`;
    saveDraft();
  }
  function gps(btn) {
    const box = $("#locmsg");
    if (!navigator.geolocation || preview) { box.innerHTML = `<b style="color:var(--bad)">${preview ? "This preview page cannot read GPS." : "This device has no GPS access."}</b> ${preview ? "The live app does. Here, tap the map or paste a location." : "Tap the map or paste a location."}`; return; }
    btn.disabled = true; let best = null; box.textContent = "Finding your location…";
    const stop = why => { navigator.geolocation.clearWatch(w); clearTimeout(t); btn.disabled = false; if (!form || !$("#locmsg")) return; if (best) { setLoc(best); form.map?.view(best, 18); } else box.innerHTML = `<b style="color:var(--bad)">${why === 1 ? "Location permission is off." : "Could not get your location."}</b> ${why === 1 ? "Allow location for this app in phone settings, then try again." : "Go outdoors and try again, or tap the map."}`; };
    const w = navigator.geolocation.watchPosition(p => { const c = p.coords; if (!best || c.accuracy < best.acc) best = { lat: c.latitude, lng: c.longitude, acc: c.accuracy, method: "gps" }; box.textContent = `Accuracy now ${Math.round(best.acc)} m…`; if (best.acc <= 8) stop(); }, x => stop(x.code), { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 });
    const t = setTimeout(() => stop(), 12000);
  }
  async function paste(text) {
    let l = U.parseLocation(text);
    if (l?.short) {
      $("#locmsg").textContent = "Opening the short link…"; const s = l.short; l = null;
      try { l = U.parseLocation(await store.expand(s)); } catch (x) { console.warn(x); }
      if (!l?.lat) { if ($("#locmsg")) $("#locmsg").innerHTML = `<b style="color:var(--bad)">This short link could not be read here.</b> <a target="_blank" rel="noopener" href="${e(s)}">Open it</a>, hold on the pin, copy the numbers like 25.6123, 85.1012 and paste them.`; return; }
    }
    if (!$("#locmsg")) return;
    if (!l) { if (text.trim().length > 5) $("#locmsg").innerHTML = '<b style="color:var(--bad)">No location found in this text.</b> Paste the full link or the two numbers.'; return; }
    setLoc({ ...l, method: "shared" }); form.map?.view(l, 17);
  }
  const onlyType = () => document.querySelectorAll("[data-only]").forEach(l => { l.hidden = l.dataset.only !== $("#f_type").value; });
  const val = n => parseFloat(String($("#f_" + n)?.value || "").replace(/[,₹\s]/g, "")) || 0;
  function numbers(ev) {
    const sq = U.toSqft(val("size"), $("#f_unit").value), ru = $("#f_rateUnit").value;
    $("#conv").textContent = !sq ? "" : $("#f_unit").value === "sqft" ? (form.db === "land" ? `= ${U.num(sq / 1361.25, 2)} katha` : "") : `= ${U.num(sq)} sq ft`;
    if (ev && ["f_size", "f_unit", "f_rate", "f_rateUnit"].includes(ev.target.id) && ru !== "total" && val("rate") && sq && $("#f_type").value !== "Plotting development") $("#f_price").value = Math.round(val("rate") * sq / U.UNITS[ru]);
    $("#pricew").textContent = val("price") ? U.money(val("price")) : $("#f_type").value === "Plotting development" ? "Leave blank to show the rate only" : "Blank shows “Price on request”";
  }
  const pics = () => { for (const [k, box] of [["photos", "#ph"], ["papers", "#pa"]]) if ($(box)) $(box).innerHTML = form[k].map((p, i) => `<div><img src="${U.imgOk(p)}" alt="${k === "photos" ? "Photo" : "Paper"} ${i + 1}"><button type="button" data-act="rmpic" data-k="${k}" data-i="${i}" aria-label="Remove">×</button></div>`).join(""); };
  async function shrink(file, side, max) {
    const url = URL.createObjectURL(file);
    try {
      const im = await new Promise((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => bad(new Error(file.name + " is not a photo this phone can open")); i.src = url; });
      for (let s = side, q = .82; ; q -= .12) {
        const k = Math.min(1, s / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
        c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); const d = c.toDataURL("image/jpeg", Math.max(q, .4));
        if (d.length <= max) return d; if (q <= .45) { s *= .75; q = .82; }
      }
    } finally { URL.revokeObjectURL(url); }
  }
  async function saveProperty(btn) {
    const f = form, err = m => { const x = $("#ferr"); x.textContent = m; x.hidden = false; x.scrollIntoView({ block: "center" }); };
    $("#ferr").hidden = true;
    const v = Object.fromEntries([...new FormData($("#pf"))].filter(([k]) => !k.startsWith("doc_")).map(([k, x]) => [k, String(x).trim()]));
    if (!f.loc) return err("Set the location: use current location, paste a shared one, or tap the map.");
    if (U.nearestArea(f.loc, st.areas.filter(a => a.on)).d > 20) return err("The location is outside Patna district. Move the pin, or ask the master to add this town in Areas.");
    if (!v.areaId) return err("Choose the area.");
    if (!v.title) return err("Write a title.");
    if (!val("size")) return err("Enter the size.");
    if (!v.ownerName) return err("Enter the owner or seller name.");
    const ph = U.phone10(v.ownerPhone); if (!ph) return err("Enter a correct 10-digit owner mobile number.");
    const o = f.old, now = Date.now(), id = o?.id || newId(f.db === "land" ? "L" : "H");
    const twin = f.db === "land" && st.listings.find(r => r.id !== id && r.db === "land" && (U.km(r.loc, f.loc) < .02 || (v.khesra && r.khesra === v.khesra && v.mauza && r.mauza?.toLowerCase() === v.mauza.toLowerCase() && r.khata === (v.khata || ""))));
    if (twin && !await ask("Is this the same plot?", `<p>${e(twin.title)} (${e(twin.id)}) is already entered at this place or with the same khesra number.</p>`, "It is different, save")) return;
    const r = { id, db: f.db, status: "pending", market: o?.market || "available", source: o?.source || (role() === "owner" ? "owner" : "staff"), loc: f.loc, createdBy: o?.createdBy || st.user.uid, createdName: o?.createdName || (role() === "owner" ? v.ownerName : st.user.name), createdAt: o?.createdAt || now, updatedAt: now, verifiedAt: null, reason: "", photoCount: f.photos.length, papersOk: null, locOk: o?.locOk && o.loc.lat === f.loc.lat && o.loc.lng === f.loc.lng ? o.locOk : null };
    for (const k of ["areaId", "locality", "type", "title", "unit", "rateUnit", "note"]) r[k] = v[k] || "";
    for (const k of ["size", "rate", "price"]) r[k] = val(k);
    for (const [k, , kind, , , only] of FIELDS[f.db]) if (!only || only === r.type) r[k] = kind === "num" ? val(k) : v[k] || "";
    const docs = Object.fromEntries(CHECKS[f.db].map(c => [c.key, !!$(`#pf [name="doc_${c.key}"]`)?.checked]));
    await busy(btn, async () => {
      r.cover = f.photos[0] ? await shrink(await (await fetchData(f.photos[0])), 320, 40000) : "";
      await store.save(r, { ownerName: v.ownerName, ownerPhone: ph, ownerRole: v.ownerRole, notes: v.notes || "", docs }, f.photos, f.papers);
      if (!o) clearDraft(); f.map?.destroy(); form = null; toast(role() === "master" ? "Saved. Check the papers to verify it." : "Sent for verification."); go("p-" + id);
    });
  }
  const fetchData = d => { const [h, b] = d.split(","), s = atob(b), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return new File([a], "photo", { type: h.slice(5, h.indexOf(";")) }); };

  /* ---------- other pages ---------- */
  const cards = (l, none) => l.length ? `<div class="cards">${l.map(r => `<div class="card">${itemHtml(r)}${r.status === "returned" ? `<span class="err">${e(r.reason)}</span>` : ""}<span class="hint">Entered by ${e(r.createdName)}, ${U.date(r.createdAt)}. ${METHOD[r.loc.method] || ""}.</span></div>`).join("")}</div>` : `<p class="mute">${none}</p>`;
  const sorted = s => st.listings.filter(r => r.status === s && covers(r)).sort((a, b) => a.updatedAt - b.updatedAt);
  const pages = {
    check: () => `<div class="wrap"><div class="head"><h1>${role() === "master" ? "Verify property" : "My work"}</h1><a class="btn main" href="#add">Add property</a></div>${role() === "exec" ? `<h2>Sent back to you</h2>${cards(sorted("returned"), "Nothing to correct.")}` : ""}<h2>Waiting for master's check</h2>${cards(sorted("pending"), "Nothing is waiting.")}${role() === "master" ? `<h2>Sent back for correction</h2>${cards(sorted("returned"), "Nothing sent back.")}` : ""}</div>`,
    mine: () => `<div class="wrap"><div class="head"><h1>My property</h1><a class="btn main" href="#add">Sell property</a></div>${cards(st.listings.filter(r => r.createdBy === st.user.uid), "You have not sent any property yet.")}</div>`,
    buyers: () => `<div class="wrap"><div class="head"><h1>Buyers</h1><button class="main" data-act="buyer">Add buyer</button></div><div class="cards">${st.buyers.slice().sort((a, b) => b.at - a.at).map(b => { const m = matches(b), l = b.listingId && rec(b.listingId); return `<div class="card"><div class="row"><b class="grow">${e(b.name)}</b><span class="pill">${e(b.stage)}</span></div><span>${b.want === "land" ? "Land" : "Home"} in ${e(area(b.areaId).name)}${b.budget ? ", up to " + U.money(b.budget) : ""}${b.minSqft ? `, ${U.num(b.minSqft)} sq ft or more` : ""}</span>${b.note ? `<span class="mute">${e(b.note)}</span>` : ""}${l ? `<span>Asked about <a href="#p-${e(l.id)}">${e(l.title)}</a></span>` : ""}<span class="hint">${b.source === "web" ? "Enquiry from app" : "Added by office"}, ${U.date(b.at)}</span>${m.length ? `<b>${m.length} matching</b>${m.slice(0, 3).map(r => `<a href="#p-${e(r.id)}"><span>${e(r.title)}</span>, <span>${e(priceText(r))}</span></a>`).join("")}` : '<span class="mute">No match yet</span>'}<div class="row">${U.phone10(b.phone) ? `<a class="btn" href="tel:+91${U.phone10(b.phone)}">Call ${U.phone10(b.phone)}</a>` : ""}<button data-act="buyer" data-id="${e(b.id)}">Edit</button></div></div>`; }).join("") || '<p class="mute">No buyers yet.</p>'}</div></div>`,
    areas: () => `<div class="wrap"><div class="head"><h1>Areas</h1><button class="main" data-act="area">Add town or area</button></div><table class="stack"><thead><tr><th>Area</th><th class="r">Land</th><th class="r">Homes</th><th class="r">To check</th><th>Executive</th><th></th></tr></thead><tbody>${Object.entries(AREA_GROUPS).map(([g, n]) => { const l = st.areas.filter(a => a.group === g); return l.length ? `<tr class="grp"><td colspan="6">${e(n)}</td></tr>` + l.map(a => { const c = f => st.listings.filter(r => r.areaId === a.id && f(r)).length, x = st.staff.filter(s => s.active && s.areas.includes(a.id)).map(s => s.name).join(", "); return `<tr${a.on ? "" : ' style="opacity:.55"'}><td>${e(a.name)}${a.on ? "" : " (off)"}</td><td class="r" data-l="Land">${c(r => r.db === "land" && r.status === "verified")}</td><td class="r" data-l="Homes">${c(r => r.db === "homes" && r.status === "verified")}</td><td class="r" data-l="To check">${c(r => r.status === "pending")}</td><td data-l="Executive">${x ? e(x) : '<span class="mute">Nobody yet</span>'}</td><td data-l=""><button data-act="area" data-id="${e(a.id)}">Edit</button></td></tr>`; }).join("") : ""; }).join("")}</tbody></table></div>`,
    team: () => `<div class="wrap"><div class="head"><h1>Sales team</h1><button class="main" data-act="staff">Add executive</button></div><p class="mute">Each person logs in with their own mobile number and OTP. They can enter property only in the areas you give them.</p><div class="cards">${st.staff.map(s => { const l = st.listings.filter(r => s.areas.includes(r.areaId)); return `<div class="card"><div class="row"><b class="grow">${e(s.name)}</b><span class="pill ${s.active ? "verified" : "returned"}">${s.active ? "Active" : "Stopped"}</span></div><span>+91 ${e(s.phone)}</span><span class="mute">${e(s.areas.map(a => area(a).name).join(", ") || "No areas given")}</span><span>${l.filter(r => r.status === "verified").length} verified, ${l.filter(r => r.status === "pending").length} waiting in these areas</span><div class="row"><button data-act="staff" data-p="${e(s.phone)}">Edit</button><button class="danger" data-act="rmstaff" data-p="${e(s.phone)}">Remove</button></div></div>`; }).join("") || '<p class="mute">No executives yet.</p>'}</div></div>`
  };
  const matches = b => st.listings.filter(r => r.status === "verified" && r.market === "available" && r.db === b.want && (r.areaId === b.areaId || U.km(area(r.areaId), area(b.areaId)) <= 8) && (!b.budget || !r.price || r.price <= b.budget * 1.1) && (!b.minSqft || U.toSqft(r.size, r.unit) >= b.minSqft * .9));

  /* ---------- router ---------- */
  function render(force) {
    if (!store) return;
    let h = location.hash.slice(1);
    if (h === "land" || h === "homes") {               // links from the company website
      filter.db = h; filter.type = ""; h = "map"; history.replaceState(null, "", "#map");
    }
    if (!h) h = st.user ? "map" : "login";
    const need = { check: ["master", "exec"], buyers: ["master", "exec"], areas: ["master"], team: ["master"], mine: ["owner"] }[h];
    if ((h === "add" || h.startsWith("edit-") || need) && !st.user) { if (!ready) return; h = "login"; }
    else if (need && !need.includes(role())) h = "map";
    if (h === "login" && st.user) h = "map";
    if (!/^(login|map|add|check|buyers|areas|team|mine|p-[A-Z0-9]+|edit-[A-Z0-9]+)$/.test(h)) h = "map";
    const changed = h !== route || force; route = h; nav();
    const split = h === "login" || h === "map" || h.startsWith("p-");
    $("#split").hidden = !split; $("#page").hidden = split;
    $("#split").className = h === "login" ? "inlogin" : h.startsWith("p-") ? "indetail" : "";
    if (!(h === "add" || h.startsWith("edit-")) && form) { form.map?.destroy(); form = null; }
    if (split) {
      if (h === "login") { if (changed) panelLogin(); }
      else if (h === "map") panelList();
      else if (changed || shown !== h.slice(2)) { panelDetail(h.slice(2)); const r = rec(h.slice(2)); if (r && map) { map.resize(); map.view(r.loc, Math.max(map.zoom(), 14)); } }
      drawPins();
      if (map && !fitted && st.listings.length && !h.startsWith("p-")) { fitted = true; map.view(HLMap.PATNA, innerWidth < 860 ? 10 : 11); }
    } else if (h === "add" || h.startsWith("edit-")) { if (changed || !$("#pf")) pageForm(h === "add" ? null : h.slice(5)); }
    else { if (changed) $("#page").scrollTop = 0; $("#page").innerHTML = pages[h](); }
  }

  /* ---------- actions ---------- */
  const acts = {
    async logout() { clearDraft(); await store.logout(); loginStep = 1; loginPhone = ""; filter.status = ""; go("login"); },
    tologin() { go("login"); }, browse() { go("map"); },
    changephone() { loginStep = 1; panelLogin(); },
    as(b) { busy(b, async () => { await store.sendOtp(b.dataset.p); await store.confirmOtp("123456"); go("map"); }); },
    async reset() { if (await ask("Reset this preview?", "<p>Everything typed on this device will be removed. Property added by the office stays.</p>", "Reset", true)) { store.reset(); toast("Preview reset."); } },
    db(b) { filter.db = b.dataset.k; filter.type = ""; panelList(); drawPins(); },
    clear() { Object.keys(filter).forEach(k => { filter[k] = ""; }); panelList(); map?.view(HLMap.PATNA, 11); drawPins(); },
    csv: () => csv(),
    async copy(b) { try { await navigator.clipboard.writeText(shareText(rec(b.dataset.id))); toast("Copied. Paste it anywhere."); } catch (x) { toast("Copy is blocked here."); } },
    paper(b) { const d = $("#dlg"); d.innerHTML = `<img src="${b.src}" alt="Paper" style="width:100%"><button data-x>Close</button>`; d.querySelector("[data-x]").onclick = () => d.close(); d.onclose = null; d.showModal(); },
    async sendback(b) { const t = $("#reason").value.trim(); if (!t) return toast("Write the reason first, so they know what to correct."); await busy(b, async () => { await store.review(b.dataset.id, { status: "returned", reason: t, verifiedAt: null, papersOk: null, updatedAt: Date.now() }, reviewData()); toast("Sent back."); render(true); }); },
    async unmark(b) { if (await ask("Remove this verification?", "<p>Buyers will not see this property until it is verified again.</p>", "Remove", true)) await busy(b, async () => { await setMark(b.dataset.id, b.dataset.by, false); render(true); }); },
    lang() { HINDI.set(!HINDI.on); nav(); drawPins(); },
    async del(b) { const r = rec(b.dataset.id); if (await ask("Delete this property?", `<p>${e(r.title)} (${e(r.id)}) with its photos and papers will be deleted. This cannot be undone.</p>`, "Delete", true)) await busy(b, async () => { await store.remove(r.id); toast("Deleted."); go("map"); }); },
    formdb(b) { const v = Object.fromEntries(new FormData($("#pf"))); v._docs = []; delete v.type; delete v.unit; delete v.rateUnit; form.db = b.dataset.k; form.v = v; drawForm(); saveDraft(); },
    cleardraft() { clearDraft(); pageForm(null); },
    gps, rmpic(b) { form[b.dataset.k].splice(+b.dataset.i, 1); pics(); },
    async asklink() {
      const t = `Namaste, ${cfg.company} se. Apni property ki location bhejne ke liye: WhatsApp me attach, Location, "Send your current location" dabayein (property par khade hokar).` + (preview || store.demo ? "" : `\nYa khud detail bharein: ${location.origin}${location.pathname}#add`);
      const r = await ask("Ask owner to send location", `<label>Owner mobile<input name="p" id="askp" type="tel" inputmode="numeric" maxlength="14"></label><p>${e(t)}</p>`, "Open WhatsApp"); if (!r) return;
      const p = U.phone10(r.p); if (!p) return toast("Enter a correct 10-digit number."); if (!$("#f_ownerPhone").value) $("#f_ownerPhone").value = p; open(`https://wa.me/91${p}?text=${encodeURIComponent(t)}`, "_blank", "noopener");
    },
    async buyer(b) {
      const o = st.buyers.find(x => x.id === b.dataset.id) || { want: "land", stage: "New" }, list = role() === "exec" ? st.areas.filter(a => st.user.areas.includes(a.id)) : st.areas.filter(a => a.on);
      const r = await ask(o.id ? "Edit buyer" : "Add buyer", `<label>Name<input name="name" id="bname" required maxlength="80" value="${e(o.name)}"></label><label>Mobile<input name="phone" id="bphone" type="tel" inputmode="numeric" maxlength="14" value="${e(o.phone)}"></label><div class="f"><label>Wants<select name="want" id="bwant">${opts([["land", "Land"], ["homes", "Flat or bungalow"]], o.want)}</select></label><label>Area<select name="areaId" id="barea" required>${areaOptions(o.areaId, list)}</select></label><label>Budget (₹)<input name="budget" id="bbud" inputmode="numeric" value="${e(o.budget || "")}"></label><label>Smallest size (sq ft)<input name="minSqft" id="bmin" inputmode="numeric" value="${e(o.minSqft || "")}"></label><label>Stage<select name="stage" id="bstage">${opts(["New", "Called", "Site visit", "Negotiation", "Token paid", "Closed", "Not interested"], o.stage)}</select></label></div><label>Note<textarea name="note" id="bnote" maxlength="500" rows="2">${e(o.note)}</textarea></label>`, "Save");
      if (!r) return; const n = s => parseFloat(String(s).replace(/[^\d.]/g, "")) || 0;
      if (r.phone && !U.phone10(r.phone)) return toast("Not saved: the mobile number is not correct.");
      await busy(null, async () => { await store.saveBuyer({ ...o, id: o.id || newId("B"), name: r.name.trim(), phone: U.phone10(r.phone) || "", want: r.want, areaId: r.areaId, budget: n(r.budget), minSqft: n(r.minSqft), stage: r.stage, note: r.note.trim(), source: o.source || "staff", at: o.at || Date.now() }); toast("Buyer saved."); });
    },
    async staff(b) {
      const o = st.staff.find(x => x.phone === b.dataset.p) || { areas: [], active: true };
      const r = await ask(o.phone ? "Edit executive" : "Add executive", `<label>Name<input name="name" id="sname" required maxlength="60" value="${e(o.name)}"></label><label>Mobile for login<input name="phone" id="sphone" type="tel" inputmode="numeric" required maxlength="14" value="${e(o.phone)}" ${o.phone ? "readonly" : ""}></label><label class="tick"><input type="checkbox" name="active" ${o.active ? "checked" : ""}>Login allowed</label>${Object.entries(AREA_GROUPS).map(([g, n]) => { const l = st.areas.filter(a => a.group === g && a.on); return l.length ? `<div><b>${e(n)}</b><div class="ticks">${l.map(a => `<label class="tick"><input type="checkbox" name="area" value="${e(a.id)}" ${o.areas.includes(a.id) ? "checked" : ""}>${e(a.name)}</label>`).join("")}</div></div>` : ""; }).join("")}`, "Save");
      if (!r) return; const p = U.phone10(r.phone); if (!p) return toast("Not saved: the mobile number is not correct.");
      if (!o.phone && st.staff.some(s => s.phone === p)) return toast("This number is already in the team.");
      await busy(null, async () => { await store.saveStaff({ phone: p, name: r.name.trim(), active: !!r.active, areas: r._all("area") }); toast("Executive saved."); });
    },
    async rmstaff(b) { const s = st.staff.find(x => x.phone === b.dataset.p); if (await ask("Remove from team?", `<p>${e(s.name)} will no longer be able to enter or see office data. Property already entered stays.</p>`, "Remove", true)) await busy(b, () => store.removeStaff(s.phone)); },
    async area(b) {
      const o = st.areas.find(a => a.id === b.dataset.id) || { on: true, group: "dist" };
      const r = await ask(o.id ? "Edit area" : "Add town or area", `<label>Name<input name="name" id="aname" required maxlength="40" value="${e(o.name)}"></label><label>Under<select name="group" id="agroup">${opts(Object.entries(AREA_GROUPS), o.group)}</select></label><label>Centre of the area<input name="loc" id="aloc" required value="${o.id ? `${o.lat}, ${o.lng}` : ""}"><small>Google Maps link, or numbers like 25.6123, 85.1012</small></label><label class="tick"><input type="checkbox" name="on" ${o.on ? "checked" : ""}>Open for new entries</label>`, "Save");
      if (!r) return; const l = U.parseLocation(r.loc); if (!l?.lat) return toast("Not saved: the centre location could not be read.");
      const id = o.id || r.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + "-" + newId("").slice(0, 4).toLowerCase();
      const n = { id, name: r.name.trim(), group: r.group, lat: l.lat, lng: l.lng, note: o.note || "", on: !!r.on };
      await busy(null, async () => { await store.saveAreas(o.id ? st.areas.map(a => a.id === id ? n : a) : [...st.areas, n]); toast("Area saved."); });
    }
  };
  const reviewData = () => ({ checks: Object.fromEntries([...document.querySelectorAll('[data-form="review"] input')].map(c => [c.name, c.checked])), at: Date.now() });
  const forms = {
    async phone(f, b) { const p = U.phone10(f.phone.value), er = $("#lerr"); if (!p) { er.textContent = "Enter a correct 10-digit mobile number."; er.hidden = false; return; } loginPhone = p; b.disabled = true; try { await store.sendOtp(p); loginStep = 2; panelLogin(); $("#lotp").focus(); } catch (x) { er.textContent = x.message; er.hidden = false; b.disabled = false; } },
    async otp(f, b) { const er = $("#lerr"); b.disabled = true; try { await store.confirmOtp(f.otp.value.trim()); loginStep = 1; if (["", "#login"].includes(location.hash)) go("map"); } catch (x) { er.textContent = x.message; er.hidden = false; b.disabled = false; } },
    property: (f, b) => saveProperty(b),
    review: (f, b) => busy(b, async () => { if ([...f.querySelectorAll("[data-must]")].some(c => !c.checked)) return; const all = await setMark(f.dataset.id, f.dataset.by, true); toast(all ? "Fully verified. Buyers can see it now." : f.dataset.by === "loc" ? "Location verified. Papers are still to be verified." : "Papers verified. Location is still to be verified."); render(true); }),
    market: (f, b) => busy(b, async () => { const n = s => parseFloat(s.replace(/[^\d.]/g, "")) || 0; await store.market(f.dataset.id, f.market.value, { buyer: f.buyer.value.trim(), amount: n(f.amount.value), token: n(f.token.value), at: Date.now() }); toast("Sale status saved."); render(true); }),
    async enquiry(f, b) { const p = U.phone10(f.phone.value), r = rec(f.dataset.id); if (!p) return toast("Enter a correct 10-digit mobile number."); await busy(b, async () => { await store.saveBuyer({ id: newId("B"), name: f.name.value.trim() || f.elements.name.value.trim(), phone: p, want: r.db, areaId: r.areaId, budget: 0, minSqft: 0, note: f.note.value.trim(), stage: "New", source: "web", listingId: r.id, at: Date.now() }); f.innerHTML = "<h3>Enquiry sent</h3><p>Our executive for this area will call you.</p>"; }); }
  };
  function csv() {
    const keys = ["id", "db", "status", "market", "type", "title", "size", "unit", "rate", "rateUnit", "price", "locality", "mauza", "thana", "khata", "khesra", "project", "bhk"];
    const cell = x => { x = String(x ?? ""); if (/^[=+\-@\t]/.test(x)) x = "'" + x; return `"${x.replace(/"/g, '""')}"`; };
    const rows = [[...keys, "area", "latitude", "longitude", "map", "entered by", "entered on"], ...visible().map(r => [...keys.map(k => r[k]), area(r.areaId).name, r.loc.lat, r.loc.lng, U.gmap(r.loc), r.createdName, U.date(r.createdAt)])];
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + rows.map(r => r.map(cell).join(",")).join("\r\n")], { type: "text/csv" })); a.download = "homelayer-property.csv"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }

  document.addEventListener("click", ev => { const b = ev.target.closest("[data-act]"); if (b) { ev.preventDefault(); acts[b.dataset.act](b); } });
  document.addEventListener("submit", ev => { const f = ev.target.closest("[data-form]"); if (f) { ev.preventDefault(); forms[f.dataset.form](f, ev.submitter || f.querySelector("button.main, button")); } });
  let dt; document.addEventListener("input", ev => {
    const t = ev.target;
    if (t.id === "fq") { filter.q = t.value; clearTimeout(dt); dt = setTimeout(() => { panelList(); drawPins(); }, 200); }
    if (t.id === "paste") { clearTimeout(dt); dt = setTimeout(() => paste(t.value), 350); }
    if (t.closest("#pf") && t.id !== "paste") { if (t.type !== "file") { numbers(ev); clearTimeout(dt); dt = setTimeout(() => form && $("#pf") && saveDraft(), 400); } }
    if (t.closest('[data-form="review"]')) leftToTick();
  });
  document.addEventListener("change", ev => {
    const t = ev.target, k = { farea: "area", ftype: "type", fmax: "max", fstatus: "status" }[t.id];
    if (k) { filter[k] = t.value; panelList(); if (k === "area" && map) { const l = visible(); t.value && !t.value.startsWith("g:") ? (l.length ? map.fit(l.map(r => r.loc)) : map.view(area(t.value), 13)) : map.view(HLMap.PATNA, 11); } drawPins(); }
    if (t.id === "f_areaId") form.touchedArea = true;
    if (t.id === "f_type") { onlyType(); numbers(); }
    if (t.id === "phin" || t.id === "pain") { const p = t.id === "phin", key = p ? "photos" : "papers", max = p ? 8 : 6, fs = [...t.files]; t.value = ""; busy(null, async () => { for (const f of fs) { if (form[key].length >= max) { toast(`Only ${max} allowed.`); break; } form[key].push(await shrink(f, p ? 1280 : 1600, p ? 380000 : 700000)); pics(); } }); }
  });
  addEventListener("hashchange", () => render());
  addEventListener("hl-error", ev => toast(ev.detail));
  addEventListener("hl-map-key", () => toast("Google Maps key is not accepted. Check the key and billing."));

  (async function start() {
    /* Location shared to the installed app from WhatsApp or Google Maps */
    const q = new URLSearchParams(location.search), shared = [q.get("st"), q.get("sx"), q.get("su")].filter(Boolean).join(" ");
    if (shared) { try { sessionStorage.setItem("hl-shared", shared); } catch (x) { /* off */ } history.replaceState(null, "", location.pathname + "#add"); }
    try { store = await LiveStore(); }
    catch (x) { $("#panel").innerHTML = `<p class="pad err">${e(x.message)}. Check your internet and open again.</p>`; return; }
    if (store.demo) { const d = $("#demo"); d.hidden = false; d.innerHTML = 'Preview. Anything you type here stays on this device. <button data-act="reset">Reset</button>'; }
    let first = true;
    store.init(s => { const was = role(); st = s; ready = true; if (first || was !== role()) { first = false; shown = null; route = ""; } render(); if (st.user) takeShared(); });
    map = await HLMap.create($("#map"), { zoom: innerWidth < 860 ? 10 : 11, onZoom: () => { if (!$("#split").hidden) drawPins(); } });
    drawPins(); const r = route.startsWith("p-") && rec(route.slice(2)); if (r) map.view(r.loc, 15);
    if ("serviceWorker" in navigator && !preview && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
  })();
  function takeShared() {
    let s; try { s = sessionStorage.getItem("hl-shared"); } catch (x) { return; }
    if (!s || !$("#paste")) return; sessionStorage.removeItem("hl-shared"); $("#paste").value = s; paste(s);
  }
})();
