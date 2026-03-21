'use client';

import { useUsers, useUpdateUser } from '@/hooks/useUsers';
import { UserRow } from './UserRow';

export function UserTable() {
  const { data: users, isLoading } = useUsers();
  const { mutate: update, isPending } = useUpdateUser();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <span className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
          Loading...
        </span>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-md border" style={{ borderColor: 'var(--color-border)' }}>
      <table className="w-full text-sm">
        <thead>
          <tr
            className="border-b text-left"
            style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-bg-sidebar)' }}
          >
            <th className="py-3 px-4 font-medium" style={{ color: 'var(--color-text-secondary)' }}>User</th>
            <th className="py-3 px-4 font-medium" style={{ color: 'var(--color-text-secondary)' }}>Email</th>
            <th className="py-3 px-4 font-medium" style={{ color: 'var(--color-text-secondary)' }}>Profile</th>
            <th className="py-3 px-4 font-medium" style={{ color: 'var(--color-text-secondary)' }}>Team</th>
            <th className="py-3 px-4 font-medium" style={{ color: 'var(--color-text-secondary)' }}>Type</th>
          </tr>
        </thead>
        <tbody>
          {users?.map(user => (
            <UserRow
              key={user.id}
              user={user}
              onUpdate={(payload) => update({ id: user.id, payload })}
              isPending={isPending}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
