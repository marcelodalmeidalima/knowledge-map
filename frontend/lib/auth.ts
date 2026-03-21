import GoogleProvider from 'next-auth/providers/google';
import type { NextAuthOptions } from 'next-auth';
import type { Profile, Team, UserType } from '@/types/api';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    async signIn({ account }) {
      return !!account?.id_token;
    },
    async jwt({ token, account }) {
      if (account?.id_token) {
        // Exchange Google id_token for backend JWT
        const res = await fetch(`${API_URL}/api/auth/google/token`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ idToken: account.id_token }),
        });

        if (res.ok) {
          const { data } = (await res.json()) as {
            data: { accessToken: string; refreshToken: string; user: { id: string; profile: Profile; team: Team[]; type: UserType[] } };
          };
          token.accessToken = data.accessToken;
          token.backendRefreshToken = data.refreshToken;
          token.id = data.user.id;
          token.profile = data.user.profile;
          token.team = data.user.team;
          token.type = data.user.type;
        } else {
          console.error('[auth] backend token exchange failed:', await res.text());
        }
      }
      return token;
    },
    async session({ session, token }) {
      session.accessToken = token.accessToken as string;
      if (session.user) {
        session.user.id = token.id as string;
        session.user.profile = token.profile as Profile;
        session.user.team = (token.team ?? []) as Team[];
        session.user.type = (token.type ?? []) as UserType[];
      }
      return session;
    },
  },
  pages: {
    signIn: '/login',
  },
  session: {
    strategy: 'jwt',
    maxAge: 60 * 60, // 1 hour — matches backend JWT expiry
  },
};
