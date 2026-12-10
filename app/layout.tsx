export const metadata = { title: "Restore Hub Next.js quickstart" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui", maxWidth: 640, margin: "4rem auto", padding: "0 1rem" }}>{children}</body>
    </html>
  );
}
