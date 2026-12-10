"use client";
import Script from "next/script";
import { useState } from "react";

declare global {
  interface Window {
    RestoreHub?: { init(o: object): void; open(): void; destroy(): void };
  }
}

export function LoginButton({ serverSlug }: { serverSlug: string }) {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function onLoad() {
    window.RestoreHub!.init({
      serverSlug,
      onSuccess: async ({ token }: { token: string }) => {
        const res = await fetch("/api/auth/restorehub", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ token }),
        });
        if (res.ok) window.location.href = "/me";
        else setError((await res.json()).error);
      },
      onError: (e: Error) => setError(e.message),
    });
    setReady(true);
  }

  return (
    <>
      <Script src="https://restorehub.net/widget.js" data-mode="manual" onLoad={onLoad} />
      <button disabled={!ready} onClick={() => window.RestoreHub!.open()}>Login with Discord</button>
      {error && <p role="alert">{error}</p>}
    </>
  );
}
