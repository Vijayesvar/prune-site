// Waitlist signup: saves each email as an issue in a private GitHub repository.
//
// Environment (set in the Vercel project, never in this repo):
//   WAITLIST_GITHUB_TOKEN  fine-grained token with Issues: read and write on WAITLIST_REPO only
//   WAITLIST_REPO          optional, defaults to Vijayesvar/prune-waitlist
//
// Stored per signup: the email, an optional note, and the time. No IP address or other data.

const DEFAULT_REPO = "Vijayesvar/prune-waitlist";
const EMAIL = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/;

function readBody(req) {
  let body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch { body = {}; }
  }
  return body && typeof body === "object" ? body : {};
}

async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Use POST." });
  }

  const body = readBody(req);
  // Honeypot: a hidden field people never fill in. Bots that do get a quiet success.
  if (body.company) return res.status(200).json({ ok: true });

  const email = String(body.email || "").trim().toLowerCase();
  if (email.length > 254 || !EMAIL.test(email)) {
    return res.status(400).json({ error: "Please enter a valid email address." });
  }
  const note = String(body.note || "").replace(/\s+/g, " ").trim().slice(0, 300);

  const token = process.env.WAITLIST_GITHUB_TOKEN;
  if (!token) {
    return res.status(503).json({ error: "The waitlist isn't open yet. Please try again later." });
  }
  const repo = process.env.WAITLIST_REPO || DEFAULT_REPO;

  const issueBody = [
    `Email: ${email}`,
    note ? `Note: ${note}` : null,
    `Signed up: ${new Date().toISOString()}`,
    "Source: prune-agents.vercel.app waitlist form",
  ].filter(Boolean).join("\n\n");

  try {
    const r = await fetch(`https://api.github.com/repos/${repo}/issues`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "prune-waitlist",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ title: `Waitlist: ${email}`, body: issueBody }),
    });
    if (!r.ok) {
      console.error("waitlist: GitHub returned", r.status);
      return res.status(502).json({ error: "Your signup couldn't be saved. Please try again later." });
    }
  } catch (err) {
    console.error("waitlist: request failed", err && err.message);
    return res.status(502).json({ error: "Your signup couldn't be saved. Please try again later." });
  }
  return res.status(200).json({ ok: true });
}

module.exports = handler;
module.exports.handler = handler;
