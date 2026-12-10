import { LoginButton } from "./login-button";

export default function Home() {
  return (
    <main>
      <h1>Restore Hub quickstart</h1>
      <p>Sign in with Discord through the Restore Hub widget.</p>
      <LoginButton serverSlug={process.env.NEXT_PUBLIC_RESTOREHUB_SERVER_SLUG ?? ""} />
    </main>
  );
}
