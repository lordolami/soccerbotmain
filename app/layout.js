// app/layout.js
export const metadata = {
  title: "Soccer Twitter Bot",
  description: "Automated soccer news posting bot",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, padding: 0 }}>{children}</body>
    </html>
  );
}
