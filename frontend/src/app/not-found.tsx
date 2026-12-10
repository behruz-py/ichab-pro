// Fallback for paths outside any locale. The root layout renders no <html>
// (each locale layout does), so this page must supply its own document.
export default function RootNotFound() {
  return (
    <html lang="uz">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif", background: "#FAF6EE", color: "#241C0F" }}>
        <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24, textAlign: "center" }}>
          <div>
            <p style={{ fontSize: 64, fontWeight: 700, color: "#D97706", margin: 0 }}>404</p>
            <p style={{ fontSize: 20, margin: "12px 0 24px" }}>Sahifa topilmadi · Страница не найдена · Page not found</p>
            <a href="/uz" style={{ color: "#B45309", fontWeight: 600 }}>ICHAB →</a>
          </div>
        </main>
      </body>
    </html>
  );
}
