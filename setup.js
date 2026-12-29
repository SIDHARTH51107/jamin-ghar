/* Run: node setup.js   (asks 3 things, then writes the live settings) */
const fs = require("fs"), path = require("path"), rl = require("readline").createInterface({ input: process.stdin });
const lines = rl[Symbol.asyncIterator](), say = s => process.stdout.write(s);
const ask = async q => { say("\n" + q + "\n> "); const r = await lines.next(); return r.done ? "" : r.value.trim(); };
const phone = s => { const d = s.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, ""); return /^[6-9]\d{9}$/.test(d) ? d : ""; };
(async () => {
  let master = ""; while (!master) { master = phone(await ask("1. Master mobile number (10 digits). Only this number gets the master login:")); if (!master) say("   That is not a 10-digit mobile number.\n"); if (lines.done) return; }
  const sales = phone(await ask("2. Number buyers should call (10 digits, or Enter to skip):"));
  say("\n3. Paste the firebaseConfig from Firebase > Project settings > Your apps > Web.\n   Paste everything from { to } and press Enter:\n> ");
  let t = ""; while (!/\}/.test(t)) { const r = await lines.next(); if (r.done) break; t += r.value + "\n"; }
  const fb = {}; for (const m of t.matchAll(/["']?(\w+)["']?\s*:\s*["']([^"']+)["']/g)) fb[m[1]] = m[2];
  if (!fb.apiKey || !fb.projectId || !fb.authDomain) { console.error("\nThat did not look like a firebaseConfig (apiKey, authDomain and projectId are needed). Nothing was changed."); process.exit(1); }
  const p = f => path.join(__dirname, f), conf = { company: "Homelayer Infra Pvt. Ltd.", site: "homelayerinfra.com", masterPhone: master, salesPhone: sales, googleMapsKey: "", lang: "hi", publicNeeds: ["loc", "pap"], functionsRegion: "asia-south1", firebase: fb };
  fs.writeFileSync(p("public/js/config.js"), "/* Written by setup.js. These web keys are meant to be public; access is controlled by firestore.rules. */\nwindow.HL_CONFIG = " + JSON.stringify(conf, null, 2) + ";\n");
  fs.writeFileSync(p("firestore.rules"), fs.readFileSync(p("firestore.rules.template"), "utf8").replace("__MASTER__", master));
  fs.writeFileSync(p(".firebaserc"), JSON.stringify({ projects: { default: fb.projectId } }, null, 2) + "\n");
  console.log(`\nDone. Project ${fb.projectId}, master +91 ${master}.\nNow run:  npx firebase-tools login\nThen:     npx firebase-tools deploy`);
  process.exit(0);
})();
