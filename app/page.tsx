import { auth, signIn, signOut } from "@/auth";

export default async function Home() {
  const session = await auth();
  return (
    <main>
      <h1>Restore Hub quickstart</h1>
      {session ? (
        <>
          <p>Signed in as {session.user?.name}. <a href="/me">See your claims</a></p>
          <form action={async () => { "use server"; await signOut(); }}>
            <button>Sign out</button>
          </form>
        </>
      ) : (
        <form action={async () => { "use server"; await signIn("restorehub", { redirectTo: "/me" }); }}>
          <button>Login with Restore Hub</button>
        </form>
      )}
    </main>
  );
}
