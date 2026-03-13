export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const rawUrl = process.env.TURSO_URL;
  const token = process.env.TURSO_TOKEN;

  if (!rawUrl || !token) {
    console.error("Missing env vars: TURSO_URL=" + rawUrl + " TURSO_TOKEN=" + (token ? "set" : "missing"));
    return res.status(500).json({ error: "Missing database configuration" });
  }

  // Normalize libsql:// or wss:// to https://
  const baseUrl = rawUrl.replace(/^(libsql|wss):\/\//, "https://");

  try {
    const response = await fetch(baseUrl + "/v2/pipeline", {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + token,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(req.body)
    });
    const data = await response.json();
    res.status(response.status).json(data);
  } catch (err) {
    console.error("Turso proxy error:", err);
    res.status(500).json({ error: "Database request failed", detail: err.message });
  }
}
