const { q, okCode, crypto } = require("./_db");
module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).end();
  try {
    const { code, token, n, mode } = req.body || {};
    if (!okCode(code) || typeof token !== "string") return res.status(400).json({ error: "bad" });
    const [saved] = await q([["GET", "tok:" + code]]);
    if (!saved || saved !== token) return res.status(403).json({ error: "token" });
    const c = Math.min(6, Math.max(1, parseInt(n) || 1));
    // the server rolls, so the history can't be faked from the page
    const r = Array.from({ length: c }, () => crypto.randomInt(6));
    const entry = JSON.stringify({ t: Date.now(), r, m: mode === "boom" ? "b" : "r" });
    await q([["INCR", "cnt:" + code], ["LPUSH", "h:" + code, entry], ["LTRIM", "h:" + code, 0, 499]]);
    res.setHeader("Cache-Control", "no-store");
    res.json({ r });
  } catch (e) { res.status(500).json({ error: "server" }); }
};
