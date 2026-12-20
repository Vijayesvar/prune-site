// Waitlist signup: saves each email as a private file in the project's Vercel Blob store.
//
// The store (prune-waitlist, private access) is connected to this project in Vercel, which
// provides BLOB_READ_WRITE_TOKEN to this function. Private blobs cannot be read by URL; view
// them in the Vercel dashboard under Storage, or with `vercel blob list`.
//
// Stored per signup: the email, an optional note, and the time. No IP address or other data.
// One file per email address, so signing up twice keeps a single entry.

const { put } = require("@vercel/blob");

const EMAIL = /^[^\s@<>()[\]\\,;:"/]+@[^\s@<>()[\]\\,;:"/]+\.[^\s@<>()[\]\\,;:"/]{2,}$/;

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

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return res.status(503).json({ error: "The waitlist isn't open yet. Please try again later." });
  }

  const record = { email, note: note || undefined, signed_up_at: new Date().toISOString(),
                   source: "prune-agents.vercel.app waitlist form" };
  try {
    await put(`signups/${encodeURIComponent(email)}.json`, JSON.stringify(record, null, 2), {
      access: "private",
      contentType: "application/json",
      addRandomSuffix: false,
      allowOverwrite: true,
    });
  } catch (err) {
    console.error("waitlist: save failed", err && err.name);
    return res.status(502).json({ error: "Your signup couldn't be saved. Please try again later." });
  }
  return res.status(200).json({ ok: true });
}

module.exports = handler;
module.exports.handler = handler;
