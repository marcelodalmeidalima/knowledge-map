'use client';

import { useSession } from 'next-auth/react';
import type { Profile, Team, UserType } from '@/types/api';

export interface CurrentUser {
  id: string;
  name: string;
  email: string;
  image: string;
  profile: Profile;
  team: Team[];
  type: UserType[];
  accessToken: string;
}

export function useCurrentUser(): CurrentUser | null {
  const { data: session } = useSession();
  if (!session?.user) return null;

  return {
    id: session.user.id,
    name: session.user.name ?? '',
    email: session.user.email ?? '',
    image: session.user.image ?? '',
    profile: session.user.profile,
    team: session.user.team ?? [],
    type: session.user.type ?? [],
    accessToken: session.accessToken,
  };
}
