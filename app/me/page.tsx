import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { userinfo } from "@/lib/restorehub";

export default async function Me() {
  const session = await auth();
  if (!session?.accessToken) redirect("/");
  const info = await userinfo(session.accessToken).catch(() => null); // access tokens last 1h
  return (
    <main>
      <h1>Hi {session.user?.name}</h1>
      <p>sub (Discord ID): <code>{session.sub}</code></p>
      <p>Email: <code>{session.user?.email ?? "(email scope not granted)"}</code></p>
      <h2>Guilds</h2>
      {info?.guilds ? (
        <ul>{info.guilds.map((g) => <li key={g.id}>{g.name}</li>)}</ul>
      ) : (
        <p>Not available (no guilds scope, or the access token expired: sign in again).</p>
      )}
      <a href="/">Home</a>
    </main>
  );
}
