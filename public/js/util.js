/* Pure helpers: units, money, location parsing. */
(function (root) {
  const U = {};
  U.esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* Land units in square feet, Patna practice: 1 katha = 1361.25 sq ft */
  U.UNITS = { katha: 1361.25, dhur: 68.0625, decimal: 435.6, bigha: 27225, acre: 43560, sqft: 1 };
  U.UNIT_LABEL = { katha: "katha", dhur: "dhur", decimal: "decimal", bigha: "bigha", acre: "acre", sqft: "sq ft" };
  U.toSqft = (n, unit) => (Number(n) || 0) * (U.UNITS[unit] || 1);

  U.num = (n, d = 0) => Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: d });
  U.money = n => {
    n = Number(n) || 0;
    const t = (v, s) => "₹" + v.toLocaleString("en-IN", { maximumFractionDigits: 2 }) + " " + s;
    if (n >= 99.995e5) return t(n / 1e7, "crore");
    if (n >= 1e5) return t(n / 1e5, "lakh");
    return "₹" + U.num(n);
  };
  U.phone10 = s => {
    let d = String(s || "").replace(/\D/g, "");
    if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
    if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
    return /^[6-9]\d{9}$/.test(d) ? d : null;
  };
  U.km = (a, b) => {
    const r = Math.PI / 180, x = Math.sin((b.lat - a.lat) * r / 2), y = Math.sin((b.lng - a.lng) * r / 2);
    return 12742 * Math.asin(Math.sqrt(x * x + Math.cos(a.lat * r) * Math.cos(b.lat * r) * y * y));
  };

  /* Reads a location out of anything people paste: WhatsApp / Google Maps links,
     "25.61, 85.10", geo: links, or 25°36'12.3"N 85°08'01"E.
     Returns {lat,lng}, {short:url} for links that must be opened first, or null. */
  U.parseLocation = text => {
    let s = String(text || "").trim();
    if (!s) return null;
    try { s = decodeURIComponent(s.replace(/%(?![0-9a-f]{2})/gi, "%25")); } catch (e) { /* keep as typed */ }
    const ok = (a, b) => {
      a = Number(a); b = Number(b);
      return isFinite(a) && isFinite(b) && Math.abs(a) <= 90 && Math.abs(b) <= 180 && (a || b) ? { lat: +a.toFixed(6), lng: +b.toFixed(6) } : null;
    };
    const dms = s.match(/(\d{1,2})\s*°\s*(\d{1,2})\s*['′’]\s*([\d.]+)\s*(?:["″”]|'')\s*([NS])[\s,+]*(\d{1,3})\s*°\s*(\d{1,2})\s*['′’]\s*([\d.]+)\s*(?:["″”]|'')\s*([EW])/i);
    if (dms) {
      const v = (d, m, c, h) => (+d + m / 60 + c / 3600) * (/[SW]/i.test(h) ? -1 : 1);
      return ok(v(dms[1], dms[2], dms[3], dms[4]), v(dms[5], dms[6], dms[7], dms[8]));
    }
    const N = "(-?\\d{1,3}\\.\\d+)", SEP = "[\\s+]*,[\\s+]*";
    const tries = [
      new RegExp("!3d" + N + "!4d" + N),                                   // the pin itself, before the map centre
      new RegExp("[?&](?:q|query|ll|destination|daddr|center|sll)=(?:loc:)?[\\s+]*" + N + SEP + N),
      new RegExp("/(?:place|search|dir)/(?:[^/@]*/)*[\\s+]*" + N + SEP + N),
      new RegExp("geo:" + N + SEP + N),
      new RegExp("@" + N + SEP + N)
    ];
    for (const re of tries) { const m = s.match(re); if (m) { const r = ok(m[1], m[2]); if (r) return r; } }
    const short = s.match(/https?:\/\/(?:maps\.app\.goo\.gl|goo\.gl\/maps|share\.google)\/[\w?=&\-\/.]+/i);
    if (short) return { short: short[0] };
    if (!/https?:/i.test(s)) {
      const m = s.match(new RegExp("(?:^|[^\\d.])" + N + "[°\\sNn]*[,\\s]\\s*" + N));
      if (m) return ok(m[1], m[2]);
    }
    return null;
  };
  U.nearestArea = (loc, areas) => {
    let best = null;
    for (const a of areas) { const d = U.km(loc, a); if (!best || d < best.d) best = { area: a, d }; }
    return best;
  };
  U.gmap = l => `https://www.google.com/maps/search/?api=1&query=${l.lat},${l.lng}`;
  U.gdir = l => `https://www.google.com/maps/dir/?api=1&destination=${l.lat},${l.lng}`;
  U.date = t => t ? new Date(t).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "";
  U.imgOk = d => /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(d || "") ? d : "";
  root.U = U;
  if (typeof module !== "undefined") module.exports = U;
})(typeof window !== "undefined" ? window : globalThis);
