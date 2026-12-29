const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { expand } = require("./expand");
exports.expandLink = onCall({ region: "asia-south1", maxInstances: 3 }, async req => {
  if (!req.auth) throw new HttpsError("unauthenticated", "Log in first");
  const url = String(req.data?.url || "").slice(0, 500);
  try { return { url: await expand(url) }; } catch (e) { return { url: null }; }
});
