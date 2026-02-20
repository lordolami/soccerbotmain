// lib/kvStore.js
// Uses Vercel KV (free tier: 30MB, 3,000 req/day) to track which items were posted
// Prevents duplicate tweets

const KV_BASE_URL = process.env.KV_REST_API_URL;
const KV_TOKEN    = process.env.KV_REST_API_TOKEN;

async function kvRequest(method, path, body = null) {
  if (!KV_BASE_URL || !KV_TOKEN) {
    // Gracefully degrade if KV not configured (won't deduplicate but won't crash)
    console.warn("KV store not configured — skipping deduplication");
    return null;
  }

  const opts = {
    method,
    headers: {
      Authorization: `Bearer ${KV_TOKEN}`,
      "Content-Type": "application/json",
    },
  };
  if (body) opts.body = JSON.stringify(body);

  const res = await fetch(`${KV_BASE_URL}${path}`, opts);
  return res.json();
}

// Check if a news item was already posted
export async function wasPosted(id) {
  const key = `posted:${id}`;
  const res = await kvRequest("GET", `/get/${key}`);
  return res?.result === "1";
}

// Mark news item as posted (expires in 7 days)
export async function markPosted(id) {
  const key = `posted:${id}`;
  // SET key 1 EX 604800 (7 days in seconds)
  await kvRequest("GET", `/set/${key}/1/ex/604800`);
}
