import type { DefaultSession } from 'next-auth';
import type { Profile, Team, UserType } from './api';

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      profile: Profile;
      team: Team[];
      type: UserType[];
    } & DefaultSession['user'];
    accessToken: string;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string;
    profile: Profile;
    team: Team[];
    type: UserType[];
    accessToken: string;
    backendRefreshToken: string;
  }
}
