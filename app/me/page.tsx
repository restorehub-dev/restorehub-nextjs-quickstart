import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { COOKIE, verify } from "@/lib/session";

export default async function Me() {
  const user = verify((await cookies()).get(COOKIE)?.value);
  if (!user) redirect("/");
  return (
    <main>
      <h1>Hi {user.globalName ?? user.username}</h1>
      <p>Discord ID: <code>{user.id}</code></p>
      <a href="/">Home</a>
    </main>
  );
}
