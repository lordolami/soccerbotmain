# ⚽ Soccer Twitter Bot — Complete Setup Guide
### From zero to live in ~30 minutes. Everything is FREE.

---

## WHAT YOU'RE BUILDING
An automated system that:
- Fetches **real soccer scores, standings & stats** every hour
- Generates **stunning red-themed posters** (1080×1080)
- **Auto-posts to Twitter/X** 24/7 without you doing anything
- Hosted on **Vercel** (free tier, no credit card needed)

---

## STEP 1 — Get Your Free Soccer API Key
> football-data.org covers: Premier League, La Liga, Bundesliga, Serie A, Ligue 1, Champions League

1. Go to → **https://www.football-data.org/client/register**
2. Fill in name + email → click **Register**
3. Check your email → copy the **API token** they send you
4. Save it — this is your `FOOTBALL_API_KEY`

---

## STEP 2 — Create a Twitter Developer Account
> Twitter's free tier = 1,500 posts/month. Bot posts ~48/day = ✅ well within limits.

1. Go to → **https://developer.twitter.com/en/portal/dashboard**
2. Click **Sign up for Free Account**
3. Fill in the use case form:
   - *"I'm building a soccer news bot that automatically posts match scores and standings to my Twitter account"*
4. Once approved, click **Create Project** → **Create App**
5. Give your app a name (e.g. `SoccerNewsBot2024`)
6. Under **Keys and Tokens**, click **Generate** to get all 4 credentials:
   - ✅ `API Key` → your `TWITTER_API_KEY`
   - ✅ `API Key Secret` → your `TWITTER_API_SECRET`
   - ✅ `Access Token` → your `TWITTER_ACCESS_TOKEN`
   - ✅ `Access Token Secret` → your `TWITTER_ACCESS_SECRET`
7. **IMPORTANT**: In your app's **Settings** → **App permissions** → change to **Read and Write**

---

## STEP 3 — Set Up GitHub Repository
> Vercel deploys from GitHub — this is how your code gets hosted.

1. Go to → **https://github.com** → sign up if needed
2. Click **New Repository** → name it `soccer-twitter-bot`
3. Set to **Private** (your API keys will be in environment variables, not code)
4. Click **Create repository**
5. Upload all the project files from this folder to that repo
   - Easiest: drag and drop all files into the GitHub web interface
   - Or use Git: `git init && git add . && git commit -m "init" && git remote add origin YOUR_REPO_URL && git push -u origin main`

---

## STEP 4 — Deploy to Vercel
> Vercel's free Hobby plan includes cron jobs and serverless functions.

1. Go to → **https://vercel.com** → sign up with your GitHub account
2. Click **Add New** → **Project**
3. Find your `soccer-twitter-bot` repo → click **Import**
4. Leave all settings as default → click **Deploy**
5. Wait ~2 minutes for the first deploy to complete ✅

---

## STEP 5 — Add Vercel KV Storage (for deduplication)
> This prevents the bot from tweeting the same match twice.

1. In your Vercel project → click **Storage** tab
2. Click **Connect Store** → **KV** → **Create New**
3. Name it `soccer-bot-kv` → click **Create**
4. Click **Connect to Project** → your project name
5. Vercel will auto-add the `KV_REST_API_URL` and `KV_REST_API_TOKEN` to your environment variables ✅

---

## STEP 6 — Add All Environment Variables
> This is where you securely add all your API keys.

1. In Vercel → your project → **Settings** → **Environment Variables**
2. Add each of these (click "Add" for each one):

| Variable Name | Value |
|---|---|
| `FOOTBALL_API_KEY` | Your football-data.org token |
| `TWITTER_API_KEY` | Your Twitter API Key |
| `TWITTER_API_SECRET` | Your Twitter API Key Secret |
| `TWITTER_ACCESS_TOKEN` | Your Twitter Access Token |
| `TWITTER_ACCESS_SECRET` | Your Twitter Access Token Secret |
| `CRON_SECRET` | Any random long string (e.g. `abc123xyz789...`) |

3. Make sure **all environments** are checked (Production, Preview, Development)
4. Click **Save**

---

## STEP 7 — Redeploy to Apply Environment Variables
> Environment variables only take effect after a redeploy.

1. Go to **Deployments** tab
2. Click the three dots `...` on your latest deployment
3. Click **Redeploy** → **Redeploy** again to confirm ✅

---

## STEP 9 — Set Up Free External Cron (cron-job.org)
> Vercel's free plan only allows 1 cron/day. We use cron-job.org (FREE, no credit card) to call your endpoint every 30 minutes instead.

1. Go to → **https://cron-job.org** → click **Sign Up** (free)
2. Verify your email → log in
3. Click **CREATE CRONJOB**
4. Fill in the form:
   - **Title**: `Soccer Bot - Every 30 mins`
   - **URL**: `https://YOUR-PROJECT-NAME.vercel.app/api/cron`
   - **Schedule**: Click **Custom** → set to `*/30 * * * *`
   - **Request method**: `GET`
   - **Request headers** → click **Add Header**:
     - Header name: `Authorization`
     - Header value: `Bearer YOUR_CRON_SECRET` ← same value you set in Vercel env vars
5. Click **CREATE** ✅

That's it — cron-job.org will now ping your Vercel function every 30 minutes, 24/7, for free.

**To verify it's working:**
- In cron-job.org dashboard → click your job → **History**
- You should see green ✅ hits every 30 minutes
- Each hit triggers a fresh fetch → poster → tweet cycle

---

## STEP 8 — Test the Bot Manually
> Before waiting for the cron, test it works right now.

1. In your browser, go to:
   ```
   https://YOUR-PROJECT-NAME.vercel.app/api/cron
   ```
   Add the auth header — use a tool like **Hoppscotch** (free) or **Postman**:
   - URL: `https://your-project.vercel.app/api/cron`
   - Method: `GET`
   - Header: `Authorization: Bearer your_CRON_SECRET_value`

2. You should see a response like:
   ```json
   {
     "success": true,
     "summary": { "posted": 2, "skipped": 0, "errors": 0 }
   }
   ```

3. Check your Twitter profile — you should see new posts! 🎉

---

## 🎉 YOU'RE DONE!
The bot now runs completely automatically every 30 minutes:
- **cron-job.org** pings your Vercel endpoint every 30 mins (free, no limits)
- Fetches latest Premier League, La Liga, Champions League & more
- Generates a beautiful deep-red poster (1080×1080)
- Posts to your Twitter automatically
- Skips duplicates it already posted
- Recovers from errors on its own

---

## TROUBLESHOOTING

**"Unauthorized" response from /api/cron**
→ Make sure you're sending `Authorization: Bearer YOUR_CRON_SECRET` header

**"No news items found"**
→ Check your `FOOTBALL_API_KEY` is correct in Vercel env vars
→ football-data.org free tier limits: 10 requests/minute. Bot respects this.

**Twitter posts failing**
→ Ensure Twitter app has **Read and Write** permissions (not just Read)
→ Double-check all 4 Twitter credentials are correct

**Duplicate posts**
→ Ensure Vercel KV is connected to your project (Step 5)

**Build fails on Vercel**
→ Make sure `canvas` package installs correctly — Vercel supports it natively

---

## FREE TIER LIMITS (You'll never hit these)
| Service | Free Limit | Bot Uses |
|---|---|---|
| football-data.org | 10 req/min | ~6 req/hour |
| Twitter API | 1,500 tweets/month | ~48/day = 1,440/month ✅ |
| Vercel Hobby | Unlimited deploys | N/A |
| Vercel Cron | 2 cron jobs | 1 used |
| Vercel KV | 30MB / 3,000 req/day | ~50 req/day |

---

## CUSTOMIZE (Optional)
- **Post more/less often**: Change the schedule in cron-job.org dashboard (no code change needed)
- **Change leagues**: Edit `COMPETITIONS` object in `lib/fetchSoccerData.js`
- **Add hashtags**: Edit the `buildTweetText()` function in `lib/twitterClient.js`
- **Change colors**: Edit the `COLORS` object in `lib/generatePoster.js`
