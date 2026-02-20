// app/page.js — Simple status dashboard
export default function Home() {
  return (
    <main style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #0A0A0A 0%, #1a0005 50%, #0A0A0A 100%)",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "system-ui, -apple-system, sans-serif",
      color: "#fff",
      padding: "40px 20px",
    }}>
      <div style={{ textAlign: "center", maxWidth: 600 }}>
        {/* Logo area */}
        <div style={{ fontSize: 72, marginBottom: 16 }}>⚽</div>

        <h1 style={{
          fontSize: 40,
          fontWeight: 900,
          background: "linear-gradient(90deg, #C8102E, #FFD700, #C8102E)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          marginBottom: 8,
        }}>
          Soccer Bot
        </h1>

        <p style={{ color: "rgba(255,255,255,0.5)", fontSize: 18, marginBottom: 40 }}>
          Automated soccer news → Twitter, 24/7
        </p>

        {/* Status cards */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, marginBottom: 40 }}>
          {[
            { label: "Status", value: "🟢 Live", sub: "Running 24/7" },
            { label: "Posts/day", value: "~96", sub: "Every 30 mins" },
            { label: "Sources", value: "6+", sub: "Competitions" },
          ].map((card) => (
            <div key={card.label} style={{
              background: "rgba(139,0,0,0.2)",
              border: "1px solid rgba(200,16,46,0.3)",
              borderRadius: 12,
              padding: "20px 16px",
            }}>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>
                {card.label}
              </div>
              <div style={{ fontSize: 28, fontWeight: 700, color: "#FFD700" }}>{card.value}</div>
              <div style={{ fontSize: 12, color: "rgba(255,255,255,0.4)", marginTop: 4 }}>{card.sub}</div>
            </div>
          ))}
        </div>

        {/* Covered leagues */}
        <div style={{
          background: "rgba(0,0,0,0.4)",
          border: "1px solid rgba(200,16,46,0.2)",
          borderRadius: 16,
          padding: "24px 32px",
          marginBottom: 32,
        }}>
          <h2 style={{ fontSize: 14, color: "rgba(255,255,255,0.4)", textTransform: "uppercase", letterSpacing: 2, marginBottom: 16 }}>
            Covered Competitions
          </h2>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center" }}>
            {["🏴󠁧󠁢󠁥󠁮󠁧󠁿 Premier League", "🇪🇸 La Liga", "🇩🇪 Bundesliga", "🇮🇹 Serie A", "🇫🇷 Ligue 1", "🏆 Champions League"].map((l) => (
              <span key={l} style={{
                background: "rgba(200,16,46,0.2)",
                border: "1px solid rgba(200,16,46,0.3)",
                borderRadius: 20,
                padding: "6px 16px",
                fontSize: 13,
                color: "#fff",
              }}>
                {l}
              </span>
            ))}
          </div>
        </div>

        <p style={{ color: "rgba(255,255,255,0.2)", fontSize: 12 }}>
          Powered by football-data.org • Twitter API v2 • Vercel Cron
        </p>
      </div>
    </main>
  );
}
