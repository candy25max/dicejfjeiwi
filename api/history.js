const { q, okCode } = require("./_db");
module.exports = async (req, res) => {
  const code = String(req.query.code || "").trim();
  if (!okCode(code)) return res.status(400).json({ error: "bad" });
  try {
    const [exists, total, list] = await q([["EXISTS", "tok:" + code], ["GET", "cnt:" + code], ["LRANGE", "h:" + code, 0, 99]]);
    if (!exists) return res.status(404).json({ error: "notfound" });
    const t = parseInt(total) || 0;
    res.setHeader("Cache-Control", "no-store");
    res.json({ total: t, items: list.map((s, i) => Object.assign({ id: t - i }, JSON.parse(s))) });
  } catch (e) { res.status(500).json({ error: "server" }); }
};
