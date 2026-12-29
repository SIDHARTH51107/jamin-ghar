/* Follows a Google Maps short link and returns the full address, which holds the coordinates.
   Only Google Maps hosts are ever contacted. */
const HOSTS = /^(maps\.app\.goo\.gl|goo\.gl|maps\.google\.(com|co\.in)|(www\.)?google\.(com|co\.in))$/;
const allowed = u => { try { const x = new URL(u); return x.protocol === "https:" && !x.port && !x.username && HOSTS.test(x.hostname) && (x.hostname !== "goo.gl" || x.pathname.startsWith("/maps/")) ? x : null; } catch (e) { return null; } };
exports.expand = async function (url, get = fetch) {
  let u = allowed(url);
  for (let i = 0; u && i < 5; i++) {
    if (!/goo\.gl$/.test(u.hostname)) return u.href;
    const r = await get(u.href, { redirect: "manual", signal: AbortSignal.timeout(6000) }), to = r.headers.get("location");
    if (!to) return null;
    u = allowed(new URL(to, u).href);
  }
  return null;
};
