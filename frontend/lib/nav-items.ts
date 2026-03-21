import type { Profile, Team } from '@/types/api';

export interface NavItem {
  label: string;
  href: string;
  requiredProfile: Profile;
  requiredTeam?: Team;
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'Pre-Sales Dashboard', href: '/dashboard/presales', requiredProfile: 'Frontline', requiredTeam: 'Pre-Sales' },
  { label: 'Post-Sales Dashboard', href: '/dashboard/postsales', requiredProfile: 'Frontline', requiredTeam: 'Post-Sales' },
  { label: 'Self-Assessment', href: '/assessment', requiredProfile: 'Frontline' },
  { label: 'Mapping Configuration', href: '/mapping', requiredProfile: 'Leadership' },
  { label: 'User Configuration', href: '/users', requiredProfile: 'Admin' },
  { label: 'Rules Configuration', href: '/rules', requiredProfile: 'Admin' },
];

const PROFILE_RANK: Record<Profile, number> = {
  Frontline: 0,
  Leadership: 1,
  Admin: 2,
};

export function filterNavItems(userProfile: Profile, userTeam: Team[]): NavItem[] {
  return NAV_ITEMS.filter((item) => {
    const hasProfile = PROFILE_RANK[userProfile] >= PROFILE_RANK[item.requiredProfile];
    const hasTeam = item.requiredTeam ? userTeam.includes(item.requiredTeam) : true;
    return hasProfile && hasTeam;
  });
}
