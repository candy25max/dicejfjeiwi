const { q, rid } = require("./_db");
module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).end();
  try {
    const code = rid(11), token = rid(32);
    await q([["SET", "tok:" + code, token, "NX"]]);
    res.setHeader("Cache-Control", "no-store");
    res.json({ code, token });
  } catch (e) { res.status(500).json({ error: "server" }); }
};
