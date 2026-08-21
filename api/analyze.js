// Vercel serverless function. Holds your ANTHROPIC_API_KEY server-side.
// If no key is set, returns empty text and the app falls back to its
// built-in, rules-based recommendation — so it deploys and runs either way.
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return res.status(200).json({ text: "" });
  try {
    const { prompt } = req.body || {};
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": key,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: process.env.ANTHROPIC_MODEL || "claude-sonnet-4-6",
        max_tokens: 400,
        messages: [{ role: "user", content: String(prompt || "") }],
      }),
    });
    const data = await r.json();
    const text = (data.content || []).map((b) => (b.type === "text" ? b.text : "")).join("").trim();
    return res.status(200).json({ text });
  } catch (e) {
    return res.status(200).json({ text: "" });
  }
}
