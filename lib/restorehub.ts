// shortcut: plain fetch because @restorehub/sdk is not on npm yet; swap for the SDK once published.
export async function verifyWidgetToken(token: string) {
  const base = process.env.RESTOREHUB_API_URL ?? "https://api.restorehub.net/api/v1";
  const res = await fetch(`${base}/widget/verify-token`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ token }),
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data.valid ? data : null;
}
