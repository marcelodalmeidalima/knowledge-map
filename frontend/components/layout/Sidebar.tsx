'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { filterNavItems } from '@/lib/nav-items';
import { Button } from '@/components/ui/button';
import type { Team } from '@/types/api';

export function Sidebar() {
  const user = useCurrentUser();
  const pathname = usePathname();

  const navItems = user ? filterNavItems(user.profile, user.team as Team[]) : [];

  return (
    <aside
      className="w-[200px] h-full flex-shrink-0 flex flex-col"
      style={{ backgroundColor: 'var(--color-bg-sidebar)', borderRight: '1px solid var(--color-border)' }}
    >
      <div className="p-4">
        <span style={{ color: 'var(--color-text-primary)', fontWeight: 600 }}>Knowledge Map</span>
      </div>

      <nav className="flex-1 flex flex-col gap-1 px-2">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="px-3 py-2 rounded-md text-sm transition-colors"
            style={{
              color: pathname === item.href ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
              backgroundColor: pathname === item.href ? 'var(--color-bg-active)' : 'transparent',
            }}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      {user && (
        <div className="p-3 border-t" style={{ borderColor: 'var(--color-border)' }}>
          <p className="text-xs truncate mb-2" style={{ color: 'var(--color-text-secondary)' }}>
            {user.email}
          </p>
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start text-xs"
            onClick={() => signOut({ callbackUrl: '/login' })}
          >
            Sign out
          </Button>
        </div>
      )}
    </aside>
  );
}
