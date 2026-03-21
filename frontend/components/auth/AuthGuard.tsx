'use client';

import { useCurrentUser } from '@/hooks/useCurrentUser';
import type { Profile, Team } from '@/types/api';

interface AuthGuardProps {
  children: React.ReactNode;
  allowedProfiles?: Profile[];
  requireTeam?: Team;
  fallback?: React.ReactNode;
}

export function AuthGuard({ children, allowedProfiles, requireTeam, fallback = null }: AuthGuardProps) {
  const user = useCurrentUser();

  if (!user) return <>{fallback}</>;

  if (allowedProfiles && !allowedProfiles.includes(user.profile)) {
    return <>{fallback}</>;
  }

  if (requireTeam && !user.team.includes(requireTeam)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
