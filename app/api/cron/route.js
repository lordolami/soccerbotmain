// app/api/cron/route.js
// This runs every hour via Vercel Cron
// It: fetches news → generates poster → posts to Twitter → marks as done

import { NextResponse } from "next/server";
import { fetchAllNews } from "@/lib/fetchSoccerData";
import { generatePoster } from "@/lib/generatePoster";
import { postTweet, isRateLimitSafe } from "@/lib/twitterClient";
import { wasPosted, markPosted } from "@/lib/kvStore";

// Vercel Cron secret check — protects endpoint from public abuse
function isAuthorized(request) {
  const authHeader = request.headers.get("authorization");
  return authHeader === `Bearer ${process.env.CRON_SECRET}`;
}

// Build a stable unique ID for each news item
function getItemId(item) {
  switch (item.type) {
    case "MATCH_RESULT":
    case "TODAY_MATCH":
      return `match-${item.id}-${item.type}`;
    case "TOP_SCORERS":
      return `scorers-${item.competition}-${new Date().toISOString().slice(0, 13)}`;
    case "STANDINGS":
      return `standings-${item.competition}-${new Date().toISOString().slice(0, 13)}`;
    default:
      return `item-${JSON.stringify(item).slice(0, 40)}-${Date.now()}`;
  }
}

export async function GET(request) {
  // ── Auth check ───────────────────────────────────────────────────────────────
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const results = { posted: [], skipped: [], errors: [] };

  try {
    console.log("🔄 Cron started:", new Date().toISOString());

    // ── 1. Fetch all soccer news ─────────────────────────────────────────────
    const newsItems = await fetchAllNews();
    console.log(`📰 Fetched ${newsItems.length} news items`);

    if (newsItems.length === 0) {
      return NextResponse.json({
        message: "No news items found",
        timestamp: new Date().toISOString(),
      });
    }

    // ── 2. Process items (max 2 posts per cron run to respect rate limits) ───
    let postsThisRun = 0;

    for (const item of newsItems) {
      if (!isRateLimitSafe(postsThisRun, 3)) {
        console.log("⚡ Rate limit reached for this run — stopping");
        break;
      }

      const itemId = getItemId(item);

      try {
        // Check deduplication
        const alreadyPosted = await wasPosted(itemId);
        if (alreadyPosted) {
          results.skipped.push(itemId);
          continue;
        }

        // Generate beautiful poster
        console.log(`🎨 Generating poster for: ${itemId}`);
        const imageBuffer = generatePoster(item);

        // Post to Twitter
        console.log(`🐦 Posting to Twitter: ${itemId}`);
        const twitterResult = await postTweet(item, imageBuffer);

        if (twitterResult.success) {
          // Mark as posted
          await markPosted(itemId);
          results.posted.push({ id: itemId, tweetId: twitterResult.tweetId });
          postsThisRun++;
        } else {
          results.errors.push({ id: itemId, error: twitterResult.error });
        }

        // Small delay between posts
        await new Promise((r) => setTimeout(r, 2000));
      } catch (itemError) {
        console.error(`❌ Error processing ${itemId}:`, itemError.message);
        results.errors.push({ id: itemId, error: itemError.message });
      }
    }

    console.log("✅ Cron complete:", results);

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      summary: {
        posted:  results.posted.length,
        skipped: results.skipped.length,
        errors:  results.errors.length,
      },
      details: results,
    });
  } catch (fatalError) {
    console.error("💥 Fatal cron error:", fatalError.message);
    return NextResponse.json(
      { success: false, error: fatalError.message, timestamp: new Date().toISOString() },
      { status: 500 }
    );
  }
}

// Also support POST (Vercel sometimes uses POST for crons)
export const POST = GET;
