import NextAuth from "next-auth";
import { RestoreHub } from "@/lib/restorehub";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [RestoreHub({ clientId: process.env.RESTOREHUB_CLIENT_ID!, clientSecret: process.env.RESTOREHUB_CLIENT_SECRET })],
  callbacks: {
    // Keep the access token in the (encrypted) session JWT so /me can call userinfo for guilds.
    jwt({ token, account }) {
      if (account) {
        token.accessToken = account.access_token;
        token.sub = account.providerAccountId; // Discord user id
      }
      return token;
    },
    session({ session, token }) {
      return { ...session, sub: token.sub, accessToken: token.accessToken as string | undefined };
    },
  },
});

declare module "next-auth" {
  interface Session {
    sub?: string;
    accessToken?: string;
  }
}
