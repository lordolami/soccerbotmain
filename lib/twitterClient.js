// lib/twitterClient.js
// Uses twitter-api-v2 — Free tier supports 1,500 posts/month (plenty for hourly posts)

import { TwitterApi } from "twitter-api-v2";

let _client = null;

function getClient() {
  if (_client) return _client;

  _client = new TwitterApi({
    appKey:       process.env.TWITTER_API_KEY,
    appSecret:    process.env.TWITTER_API_SECRET,
    accessToken:  process.env.TWITTER_ACCESS_TOKEN,
    accessSecret: process.env.TWITTER_ACCESS_SECRET,
  });

  return _client;
}

// ─── Build tweet text for each news type ──────────────────────────────────────
function buildTweetText(newsItem) {
  const tags = "#Soccer #Football #Goals";

  switch (newsItem.type) {
    case "LIVE_MATCH": {
      return [
        `🔴 LIVE NOW | ${newsItem.competition}`,
        ``,
        `⚽ ${newsItem.homeTeam} ${newsItem.homeScore ?? 0} - ${newsItem.awayScore ?? 0} ${newsItem.awayTeam}`,
        `⏱ ${newsItem.minute}' minutes`,
        ``,
        `#LIVE ${tags}`,
      ].join("\n");
    }

    case "SIGNING":
    case "TRANSFER": {
      return [
        `🚨 TRANSFER NEWS | ${newsItem.competition || "Football"}`,
        ``,
        `📝 ${newsItem.playerName} joins ${newsItem.toClub}`,
        `🏃 Arriving from ${newsItem.fromClub}`,
        newsItem.fee ? `💰 Fee: ${newsItem.fee}` : "",
        ``,
        `#Transfer #Signing ${tags}`,
      ].filter(Boolean).join("\n");
    }

    case "MATCH_RESULT": {
      const home = newsItem.homeScore ?? 0;
      const away = newsItem.awayScore ?? 0;
      const winner = home > away
        ? `${newsItem.homeTeam} win!`
        : away > home
        ? `${newsItem.awayTeam} win!`
        : "A draw!";

      return [
        `⚽ FULL TIME | ${newsItem.competition}`,
        ``,
        `🏟️ ${newsItem.homeTeam} ${home} - ${away} ${newsItem.awayTeam}`,
        ``,
        `${home > away ? "🔴" : away > home ? "🔵" : "⚪"} ${winner}`,
        ``,
        tags,
      ].join("\n");
    }

    case "TODAY_MATCH": {
      const kickoff = new Date(newsItem.utcDate);
      const timeStr = newsItem.status === "FINISHED"
        ? "Full Time"
        : newsItem.status === "IN_PLAY"
        ? "🔴 LIVE NOW"
        : kickoff.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) + " UTC";

      return [
        `📅 TODAY | ${newsItem.competition}`,
        ``,
        `⚽ ${newsItem.homeTeam} vs ${newsItem.awayTeam}`,
        `🕐 ${timeStr}`,
        ``,
        tags,
      ].join("\n");
    }

    case "TOP_SCORERS": {
      const list = newsItem.scorers
        .slice(0, 5)
        .map((s, i) => `${["🥇","🥈","🥉","4️⃣","5️⃣"][i]} ${s.name} (${s.team}) — ${s.goals} goals`)
        .join("\n");

      return [
        `🏆 TOP SCORERS | ${newsItem.competition}`,
        ``,
        list,
        ``,
        tags,
      ].join("\n");
    }

    case "STANDINGS": {
      const table = newsItem.table
        .slice(0, 5)
        .map((t) => `${t.position}. ${t.team} — ${t.points} pts`)
        .join("\n");

      return [
        `📊 LEAGUE TABLE | ${newsItem.competition}`,
        ``,
        table,
        ``,
        tags,
      ].join("\n");
    }

    default:
      return `⚽ Soccer Update\n\n${tags}`;
  }
}

// ─── Post tweet with image ────────────────────────────────────────────────────
export async function postTweet(newsItem, imageBuffer) {
  const client = getClient();
  const rwClient = client.readWrite;

  try {
    // 1. Upload image as media
    const mediaId = await rwClient.v1.uploadMedia(imageBuffer, {
      mimeType: "image/png",
      type:     "png",
    });

    // 2. Build tweet text
    const text = buildTweetText(newsItem);

    // 3. Post tweet with media
    const tweet = await rwClient.v2.tweet({
      text,
      media: { media_ids: [mediaId] },
    });

    console.log("✅ Tweet posted:", tweet.data.id);
    return { success: true, tweetId: tweet.data.id };
  } catch (err) {
    console.error("❌ Twitter error:", err?.data || err.message);
    return { success: false, error: err?.data?.detail || err.message };
  }
}

// ─── Rate limit tracker (stored in memory; resets per Vercel invocation) ───────
// Since Vercel cron runs once/hour and free tier = 1500/month (~2/hr), we're safe.
export function isRateLimitSafe(postsThisRun = 0, maxPerRun = 3) {
  return postsThisRun < maxPerRun;
}
