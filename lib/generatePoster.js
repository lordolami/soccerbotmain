// lib/generatePoster.js
// Generates stunning soccer posters with deep reds, golds, and modern design
// Uses Node canvas — no paid AI image API needed (saves money, faster, always beautiful)

import { createCanvas } from "@napi-rs/canvas";

// ─── Color palette ────────────────────────────────────────────────────────────
const COLORS = {
  crimson:     "#8B0000",
  deepRed:     "#A00010",
  brightRed:   "#C8102E",
  scarlet:     "#FF2400",
  darkBg:      "#0A0A0A",
  nearBlack:   "#111111",
  charcoal:    "#1A1A1A",
  gold:        "#FFD700",
  lightGold:   "#FFE566",
  white:       "#FFFFFF",
  offWhite:    "#F5F0E8",
  silver:      "#C0C0C0",
  dimWhite:    "rgba(255,255,255,0.15)",
  redGlow:     "rgba(200,16,46,0.4)",
  redGlowFaint:"rgba(200,16,46,0.15)",
};

const W = 1080;
const H = 1080;

// ─── Helpers ──────────────────────────────────────────────────────────────────
function truncate(text, max) {
  if (!text) return "";
  return text.length > max ? text.slice(0, max - 1) + "…" : text;
}

function drawRoundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawSoccerBall(ctx, cx, cy, radius, alpha = 0.08) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 2;

  // Outer circle
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();

  // Pentagon pattern (simplified hexagonal soccer ball lines)
  const segments = 6;
  for (let i = 0; i < segments; i++) {
    const angle = (i / segments) * Math.PI * 2;
    const x = cx + Math.cos(angle) * radius * 0.5;
    const y = cy + Math.sin(angle) * radius * 0.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(x, y);
    ctx.stroke();
  }

  ctx.restore();
}

function drawBackground(ctx) {
  // Deep dark base
  ctx.fillStyle = COLORS.nearBlack;
  ctx.fillRect(0, 0, W, H);

  // Rich red radial gradient (top-left spotlight)
  const grad1 = ctx.createRadialGradient(0, 0, 0, 0, 0, W * 0.8);
  grad1.addColorStop(0, "rgba(139,0,0,0.7)");
  grad1.addColorStop(0.5, "rgba(100,0,10,0.3)");
  grad1.addColorStop(1, "transparent");
  ctx.fillStyle = grad1;
  ctx.fillRect(0, 0, W, H);

  // Secondary red glow (bottom-right)
  const grad2 = ctx.createRadialGradient(W, H, 0, W, H, W * 0.7);
  grad2.addColorStop(0, "rgba(200,16,46,0.4)");
  grad2.addColorStop(1, "transparent");
  ctx.fillStyle = grad2;
  ctx.fillRect(0, 0, W, H);

  // Subtle grid lines
  ctx.strokeStyle = "rgba(200,16,46,0.06)";
  ctx.lineWidth = 1;
  for (let x = 0; x < W; x += 60) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
  }
  for (let y = 0; y < H; y += 60) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }

  // Decorative soccer balls (watermark style)
  drawSoccerBall(ctx, 950, 120, 200, 0.05);
  drawSoccerBall(ctx, 100, 900, 160, 0.04);
  drawSoccerBall(ctx, 500, 500, 400, 0.025);
}

function drawHeader(ctx, competition) {
  // Top red accent bar
  const barGrad = ctx.createLinearGradient(0, 0, W, 0);
  barGrad.addColorStop(0, COLORS.crimson);
  barGrad.addColorStop(0.5, COLORS.brightRed);
  barGrad.addColorStop(1, COLORS.crimson);
  ctx.fillStyle = barGrad;
  ctx.fillRect(0, 0, W, 8);

  // Bottom accent bar
  ctx.fillStyle = barGrad;
  ctx.fillRect(0, H - 8, W, 8);

  // Competition badge area
  drawRoundRect(ctx, 40, 30, 300, 48, 8);
  ctx.fillStyle = "rgba(139,0,0,0.5)";
  ctx.fill();
  ctx.strokeStyle = COLORS.brightRed;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = COLORS.gold;
  ctx.font = "bold 18px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("⚽  " + truncate(competition.toUpperCase(), 28), 60, 62);

  // Date/time stamp
  const now = new Date();
  ctx.fillStyle = COLORS.silver;
  ctx.font = "14px sans-serif";
  ctx.textAlign = "right";
  ctx.fillText(now.toUTCString().slice(0, 25), W - 40, 60);
}

function drawFooter(ctx) {
  // Divider line
  ctx.strokeStyle = "rgba(200,16,46,0.5)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(40, H - 80);
  ctx.lineTo(W - 40, H - 80);
  ctx.stroke();

  // Branding
  ctx.fillStyle = "rgba(255,255,255,0.4)";
  ctx.font = "13px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("⚡ LIVE SOCCER UPDATES", 40, H - 48);

  ctx.textAlign = "right";
  ctx.fillText("#Soccer #Football #Goals", W - 40, H - 48);
}

// ─── POSTER TYPE: Match Result ─────────────────────────────────────────────────
export async function generateMatchResultPoster(data) {
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext("2d");

  drawBackground(ctx);
  drawHeader(ctx, data.competition);

  // "FULL TIME" label
  const ftGrad = ctx.createLinearGradient(0, 0, 400, 0);
  ftGrad.addColorStop(0, COLORS.brightRed);
  ftGrad.addColorStop(1, COLORS.crimson);

  drawRoundRect(ctx, W / 2 - 100, 110, 200, 44, 22);
  ctx.fillStyle = ftGrad;
  ctx.fill();

  ctx.fillStyle = COLORS.white;
  ctx.font = "bold 20px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("FULL TIME", W / 2, 139);

  // Matchday badge
  if (data.matchday) {
    ctx.fillStyle = "rgba(255,215,0,0.15)";
    drawRoundRect(ctx, W / 2 - 80, 165, 160, 32, 16);
    ctx.fill();
    ctx.fillStyle = COLORS.lightGold;
    ctx.font = "14px sans-serif";
    ctx.fillText(`MATCHDAY ${data.matchday}`, W / 2, 186);
  }

  // Score display
  const scoreY = 420;
  const colL = 220;
  const colR = W - 220;
  const colC = W / 2;

  // Home team
  ctx.fillStyle = COLORS.white;
  ctx.font = "bold 48px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(truncate(data.homeTeam, 12), colL, scoreY - 80);

  // Away team
  ctx.fillText(truncate(data.awayTeam, 12), colR, scoreY - 80);

  // Score box (home)
  const scoreBoxW = 130;
  const scoreBoxH = 130;
  drawRoundRect(ctx, colC - 180, scoreY - 90, scoreBoxW, scoreBoxH, 16);
  const sgHome = ctx.createLinearGradient(0, scoreY - 90, 0, scoreY + 40);
  sgHome.addColorStop(0, "rgba(139,0,0,0.8)");
  sgHome.addColorStop(1, "rgba(80,0,0,0.6)");
  ctx.fillStyle = sgHome;
  ctx.fill();
  ctx.strokeStyle = COLORS.brightRed;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = COLORS.gold;
  ctx.font = "bold 80px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(data.homeScore ?? "-", colC - 180 + scoreBoxW / 2, scoreY + 40);

  // VS divider
  ctx.fillStyle = "rgba(255,255,255,0.3)";
  ctx.font = "bold 28px sans-serif";
  ctx.fillText("VS", colC, scoreY - 15);

  // Score box (away)
  drawRoundRect(ctx, colC + 50, scoreY - 90, scoreBoxW, scoreBoxH, 16);
  const sgAway = ctx.createLinearGradient(0, scoreY - 90, 0, scoreY + 40);
  sgAway.addColorStop(0, "rgba(139,0,0,0.8)");
  sgAway.addColorStop(1, "rgba(80,0,0,0.6)");
  ctx.fillStyle = sgAway;
  ctx.fill();
  ctx.strokeStyle = COLORS.brightRed;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = COLORS.gold;
  ctx.font = "bold 80px sans-serif";
  ctx.fillText(data.awayScore ?? "-", colC + 50 + scoreBoxW / 2, scoreY + 40);

  // Horizontal divider line
  const divY = 560;
  const divGrad = ctx.createLinearGradient(80, 0, W - 80, 0);
  divGrad.addColorStop(0, "transparent");
  divGrad.addColorStop(0.3, COLORS.brightRed);
  divGrad.addColorStop(0.7, COLORS.brightRed);
  divGrad.addColorStop(1, "transparent");
  ctx.strokeStyle = divGrad;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(80, divY);
  ctx.lineTo(W - 80, divY);
  ctx.stroke();

  // Winner label
  const homeS = data.homeScore ?? 0;
  const awayS = data.awayScore ?? 0;
  let resultText = "IT'S A DRAW! 🤝";
  if (homeS > awayS) resultText = `${truncate(data.homeTeam, 14)} WIN! 🏆`;
  if (awayS > homeS) resultText = `${truncate(data.awayTeam, 14)} WIN! 🏆`;

  ctx.fillStyle = COLORS.gold;
  ctx.font = "bold 36px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(resultText, W / 2, 640);

  // Date of match
  const matchDate = new Date(data.utcDate);
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  ctx.font = "18px sans-serif";
  ctx.fillText(matchDate.toDateString(), W / 2, 690);

  drawFooter(ctx);
  return canvas.encode("png");
}

// ─── POSTER TYPE: Today's Fixtures ────────────────────────────────────────────
export async function generateFixturePoster(matches) {
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext("2d");

  drawBackground(ctx);
  drawHeader(ctx, "TODAY'S FIXTURES");

  // Title
  ctx.fillStyle = COLORS.gold;
  ctx.font = "bold 52px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("TODAY'S MATCHES", W / 2, 200);

  const dateStr = new Date().toLocaleDateString("en-US", {
    weekday: "long", year: "numeric", month: "long", day: "numeric",
  });
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  ctx.font = "20px sans-serif";
  ctx.fillText(dateStr, W / 2, 240);

  // Divider
  const divGrad = ctx.createLinearGradient(80, 0, W - 80, 0);
  divGrad.addColorStop(0, "transparent");
  divGrad.addColorStop(0.3, COLORS.brightRed);
  divGrad.addColorStop(0.7, COLORS.brightRed);
  divGrad.addColorStop(1, "transparent");
  ctx.strokeStyle = divGrad;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(80, 265);
  ctx.lineTo(W - 80, 265);
  ctx.stroke();

  const startY = 320;
  const rowH   = 100;

  matches.slice(0, 6).forEach((m, i) => {
    const y = startY + i * rowH;
    const rowAlpha = i % 2 === 0 ? 0.08 : 0.04;

    drawRoundRect(ctx, 60, y - 20, W - 120, rowH - 12, 10);
    ctx.fillStyle = `rgba(139,0,0,${rowAlpha})`;
    ctx.fill();

    // Competition name
    ctx.fillStyle = COLORS.brightRed;
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(truncate(m.competition, 20), 80, y + 10);

    // Home vs Away
    ctx.fillStyle = COLORS.white;
    ctx.font = "bold 24px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(truncate(m.homeTeam, 14), 80, y + 48);
    ctx.textAlign = "right";
    ctx.fillText(truncate(m.awayTeam, 14), W - 80, y + 48);

    // Time in center
    const kickoff = new Date(m.utcDate);
    const timeStr = m.status === "FINISHED" ? "FT"
      : m.status === "IN_PLAY" ? "🔴 LIVE"
      : kickoff.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    ctx.fillStyle = COLORS.gold;
    ctx.font = "bold 22px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(timeStr, W / 2, y + 48);
  });

  drawFooter(ctx);
  return canvas.encode("png");
}

// ─── POSTER TYPE: Top Scorers ─────────────────────────────────────────────────
export async function generateScorersPoster(data) {
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext("2d");

  drawBackground(ctx);
  drawHeader(ctx, data.competition);

  // Trophy icon area
  const trophyGrad = ctx.createRadialGradient(W / 2, 220, 0, W / 2, 220, 120);
  trophyGrad.addColorStop(0, "rgba(255,215,0,0.15)");
  trophyGrad.addColorStop(1, "transparent");
  ctx.fillStyle = trophyGrad;
  ctx.fillRect(0, 120, W, 200);

  ctx.fillStyle = COLORS.gold;
  ctx.font = "80px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("🏆", W / 2, 200);

  ctx.fillStyle = COLORS.white;
  ctx.font = "bold 44px sans-serif";
  ctx.fillText("TOP SCORERS", W / 2, 260);

  ctx.fillStyle = "rgba(255,255,255,0.4)";
  ctx.font = "20px sans-serif";
  ctx.fillText(data.competition.toUpperCase() + " — 2024/25", W / 2, 300);

  // Divider
  ctx.strokeStyle = COLORS.brightRed;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(100, 325);
  ctx.lineTo(W - 100, 325);
  ctx.stroke();

  // Scorers rows
  const medals = ["🥇", "🥈", "🥉", "  4", "  5"];
  const startY = 380;
  const rowH   = 110;

  data.scorers.slice(0, 5).forEach((s, i) => {
    const y = startY + i * rowH;

    // Row background
    drawRoundRect(ctx, 60, y - 30, W - 120, rowH - 10, 12);
    const rowG = ctx.createLinearGradient(60, y, W - 60, y);
    rowG.addColorStop(0, `rgba(139,0,0,${0.15 - i * 0.02})`);
    rowG.addColorStop(1, `rgba(80,0,0,${0.08 - i * 0.01})`);
    ctx.fillStyle = rowG;
    ctx.fill();

    if (i === 0) {
      ctx.strokeStyle = "rgba(255,215,0,0.4)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Medal / rank
    ctx.font = i < 3 ? "32px sans-serif" : "bold 28px sans-serif";
    ctx.fillStyle = i === 0 ? COLORS.gold : i === 1 ? COLORS.silver : COLORS.offWhite;
    ctx.textAlign = "left";
    ctx.fillText(medals[i], 90, y + 16);

    // Player name
    ctx.fillStyle = COLORS.white;
    ctx.font = `bold ${i === 0 ? 30 : 26}px sans-serif`;
    ctx.textAlign = "left";
    ctx.fillText(truncate(s.name, 20), 160, y + 8);

    // Team name
    ctx.fillStyle = "rgba(255,255,255,0.5)";
    ctx.font = "16px sans-serif";
    ctx.fillText(s.team, 160, y + 34);

    // Goals badge
    drawRoundRect(ctx, W - 200, y - 20, 130, 56, 8);
    const gBadge = ctx.createLinearGradient(W - 200, 0, W - 70, 0);
    gBadge.addColorStop(0, COLORS.crimson);
    gBadge.addColorStop(1, COLORS.brightRed);
    ctx.fillStyle = gBadge;
    ctx.fill();

    ctx.fillStyle = COLORS.white;
    ctx.font = "bold 28px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`⚽ ${s.goals}`, W - 135, y + 18);
  });

  drawFooter(ctx);
  return canvas.encode("png");
}

// ─── POSTER TYPE: Standings ───────────────────────────────────────────────────
export async function generateStandingsPoster(data) {
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext("2d");

  drawBackground(ctx);
  drawHeader(ctx, data.competition);

  // Title
  ctx.fillStyle = COLORS.gold;
  ctx.font = "bold 48px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("LEAGUE TABLE", W / 2, 185);

  ctx.fillStyle = "rgba(255,255,255,0.4)";
  ctx.font = "20px sans-serif";
  ctx.fillText("TOP 5 STANDINGS — 2024/25 SEASON", W / 2, 225);

  // Column headers
  const hY = 275;
  ctx.fillStyle = COLORS.brightRed;
  ctx.font = "bold 15px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("#  CLUB", 80, hY);
  ctx.textAlign = "center";
  ctx.fillText("P",  680, hY);
  ctx.fillText("W",  740, hY);
  ctx.fillText("D",  800, hY);
  ctx.fillText("L",  860, hY);
  ctx.fillText("GD", 920, hY);
  ctx.fillText("PTS", 980, hY);

  ctx.strokeStyle = COLORS.brightRed;
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(60, 285); ctx.lineTo(W - 60, 285); ctx.stroke();

  const startY = 320;
  const rowH   = 110;

  data.table.slice(0, 5).forEach((t, i) => {
    const y = startY + i * rowH;

    drawRoundRect(ctx, 60, y - 22, W - 120, rowH - 14, 10);
    const rowG = ctx.createLinearGradient(60, 0, W - 60, 0);

    if (i === 0) {
      rowG.addColorStop(0, "rgba(255,215,0,0.12)");
      rowG.addColorStop(1, "rgba(255,215,0,0.04)");
    } else {
      rowG.addColorStop(0, "rgba(139,0,0,0.1)");
      rowG.addColorStop(1, "rgba(80,0,0,0.05)");
    }
    ctx.fillStyle = rowG;
    ctx.fill();

    // Position circle
    drawRoundRect(ctx, 80, y - 12, 44, 44, 22);
    ctx.fillStyle = i === 0 ? COLORS.gold : "rgba(200,16,46,0.6)";
    ctx.fill();
    ctx.fillStyle = COLORS.nearBlack;
    ctx.font = "bold 22px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(t.position, 102, y + 20);

    // Team name
    ctx.fillStyle = COLORS.white;
    ctx.font = `bold ${i === 0 ? 28 : 24}px sans-serif`;
    ctx.textAlign = "left";
    ctx.fillText(truncate(t.team, 18), 142, y + 18);

    // Stats
    const stats = [t.played, t.won, t.draw, t.lost, t.gd, t.points];
    const cols  = [680, 740, 800, 860, 920, 980];
    stats.forEach((val, j) => {
      ctx.fillStyle = j === 5 ? COLORS.gold : COLORS.offWhite;
      ctx.font = `${j === 5 ? "bold 24" : "20"}px sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText(val >= 0 ? val : `+${Math.abs(val)}`, cols[j], y + 18);
    });
  });

  drawFooter(ctx);
  return canvas.encode("png");
}

// ─── POSTER TYPE: Live Match ──────────────────────────────────────────────────
export async function generateLiveMatchPoster(data) {
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext("2d");

  drawBackground(ctx);

  // Pulsing red glow for LIVE feel
  const liveGlow = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W * 0.6);
  liveGlow.addColorStop(0, "rgba(200,16,46,0.2)");
  liveGlow.addColorStop(1, "transparent");
  ctx.fillStyle = liveGlow;
  ctx.fillRect(0, 0, W, H);

  drawHeader(ctx, data.competition);

  // 🔴 LIVE badge — prominent
  drawRoundRect(ctx, W / 2 - 110, 110, 220, 56, 28);
  const liveBadgeG = ctx.createLinearGradient(W / 2 - 110, 0, W / 2 + 110, 0);
  liveBadgeG.addColorStop(0, "#CC0000");
  liveBadgeG.addColorStop(1, "#FF2400");
  ctx.fillStyle = liveBadgeG;
  ctx.fill();

  ctx.fillStyle = COLORS.white;
  ctx.font = "bold 26px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("🔴  L I V E", W / 2, 148);

  // Minute indicator
  ctx.fillStyle = COLORS.gold;
  ctx.font = "bold 18px sans-serif";
  ctx.fillText(`${data.minute}'`, W / 2, 192);

  // Score row (bigger than result — it's LIVE!)
  const scoreY = 450;
  const colL   = 210;
  const colR   = W - 210;

  ctx.fillStyle = COLORS.white;
  ctx.font = "bold 44px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(truncate(data.homeTeam, 12), colL, scoreY - 90);
  ctx.fillText(truncate(data.awayTeam, 12), colR, scoreY - 90);

  // Score boxes with brighter glow
  const makeScoreBox = (x, score) => {
    const bW = 140, bH = 140;
    drawRoundRect(ctx, x - bW / 2, scoreY - bH / 2, bW, bH, 18);
    const sg = ctx.createLinearGradient(0, scoreY - bH / 2, 0, scoreY + bH / 2);
    sg.addColorStop(0, "rgba(160,0,16,0.9)");
    sg.addColorStop(1, "rgba(70,0,8,0.7)");
    ctx.fillStyle = sg;
    ctx.fill();
    ctx.strokeStyle = COLORS.scarlet;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Glow effect
    ctx.shadowColor = COLORS.brightRed;
    ctx.shadowBlur = 20;
    ctx.fillStyle = COLORS.gold;
    ctx.font = "bold 90px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(score ?? "0", x, scoreY + 34);
    ctx.shadowBlur = 0;
  };

  makeScoreBox(colL, data.homeScore);
  makeScoreBox(colR, data.awayScore);

  // Centre VS
  ctx.fillStyle = "rgba(255,255,255,0.25)";
  ctx.font = "bold 24px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("VS", W / 2, scoreY + 10);

  // Divider
  const divGrad = ctx.createLinearGradient(80, 0, W - 80, 0);
  divGrad.addColorStop(0, "transparent");
  divGrad.addColorStop(0.3, COLORS.scarlet);
  divGrad.addColorStop(0.7, COLORS.scarlet);
  divGrad.addColorStop(1, "transparent");
  ctx.strokeStyle = divGrad;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(80, 590);
  ctx.lineTo(W - 80, 590);
  ctx.stroke();

  // "Don't miss the action" cta
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  ctx.font = "22px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("⚡ MATCH IN PROGRESS — STAY TUNED ⚡", W / 2, 640);

  const kickoff = new Date(data.utcDate);
  ctx.fillStyle = "rgba(255,255,255,0.3)";
  ctx.font = "16px sans-serif";
  ctx.fillText("KO: " + kickoff.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) + " UTC", W / 2, 675);

  drawFooter(ctx);
  return canvas.encode("png");
}

// ─── POSTER TYPE: Player Signing / Transfer ───────────────────────────────────
export async function generateSigningPoster(data) {
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext("2d");

  drawBackground(ctx);

  // Extra gold accent for big-news signing
  const signingGlow = ctx.createRadialGradient(W / 2, 400, 0, W / 2, 400, 500);
  signingGlow.addColorStop(0, "rgba(255,215,0,0.08)");
  signingGlow.addColorStop(1, "transparent");
  ctx.fillStyle = signingGlow;
  ctx.fillRect(0, 0, W, H);

  drawHeader(ctx, data.competition || "TRANSFER NEWS");

  // "OFFICIAL" header badge
  drawRoundRect(ctx, W / 2 - 100, 110, 200, 48, 24);
  const officialG = ctx.createLinearGradient(W / 2 - 100, 0, W / 2 + 100, 0);
  officialG.addColorStop(0, COLORS.gold);
  officialG.addColorStop(1, COLORS.lightGold);
  ctx.fillStyle = officialG;
  ctx.fill();

  ctx.fillStyle = COLORS.nearBlack;
  ctx.font = "bold 22px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("✅  OFFICIAL", W / 2, 144);

  // Transfer arrow graphic
  ctx.fillStyle = "rgba(255,255,255,0.07)";
  ctx.font = "160px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("🏃", W / 2, 430);

  // Player name (big)
  ctx.fillStyle = COLORS.white;
  ctx.font = "bold 68px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(truncate(data.playerName || "New Signing", 16), W / 2, 520);

  // Transfer arrow: FROM → TO
  const fromName = truncate(data.fromClub || "Unknown", 14);
  const toName   = truncate(data.toClub   || "Unknown", 14);

  // From club pill
  drawRoundRect(ctx, 80, 560, 340, 60, 10);
  ctx.fillStyle = "rgba(60,60,60,0.6)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.15)";
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  ctx.font = "12px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("FROM", 250, 580);
  ctx.fillStyle = COLORS.white;
  ctx.font = "bold 26px sans-serif";
  ctx.fillText(fromName, 250, 608);

  // Arrow
  ctx.fillStyle = COLORS.brightRed;
  ctx.font = "bold 40px sans-serif";
  ctx.fillText("→", W / 2, 598);

  // To club pill
  drawRoundRect(ctx, W - 420, 560, 340, 60, 10);
  const toG = ctx.createLinearGradient(W - 420, 0, W - 80, 0);
  toG.addColorStop(0, COLORS.crimson);
  toG.addColorStop(1, COLORS.brightRed);
  ctx.fillStyle = toG;
  ctx.fill();
  ctx.strokeStyle = COLORS.brightRed;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,0.7)";
  ctx.font = "12px sans-serif";
  ctx.fillText("TO", W - 250, 580);
  ctx.fillStyle = COLORS.white;
  ctx.font = "bold 26px sans-serif";
  ctx.fillText(toName, W - 250, 608);

  // Fee badge
  if (data.fee) {
    drawRoundRect(ctx, W / 2 - 100, 650, 200, 50, 8);
    ctx.fillStyle = "rgba(255,215,0,0.12)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255,215,0,0.35)";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = COLORS.gold;
    ctx.font = "bold 24px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`💰 ${data.fee}`, W / 2, 682);
  }

  drawFooter(ctx);
  return canvas.encode("png");
}


export async function generatePoster(newsItem) {
  switch (newsItem.type) {
    case "LIVE_MATCH":
      return await generateLiveMatchPoster(newsItem);
    case "MATCH_RESULT":
      return await generateMatchResultPoster(newsItem);
    case "TODAY_MATCH":
    case "TODAY_MATCHES":
      return await generateFixturePoster([newsItem]);
    case "TOP_SCORERS":
      return await generateScorersPoster(newsItem);
    case "STANDINGS":
      return await generateStandingsPoster(newsItem);
    case "SIGNING":
    case "TRANSFER":
      return await generateSigningPoster(newsItem);
    default:
      return await generateMatchResultPoster(newsItem);
  }
}
