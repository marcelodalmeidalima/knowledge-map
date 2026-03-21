import { AuthGuard } from '@/components/auth/AuthGuard';
import { UserTable } from '@/components/users/UserTable';

export default function UsersPage() {
  return (
    <AuthGuard
      allowedProfiles={['Admin']}
      fallback={
        <div className="flex items-center justify-center h-full">
          <p style={{ color: 'var(--color-text-secondary)' }}>
            You do not have permission to access this page.
          </p>
        </div>
      }
    >
      <div className="space-y-4">
        <h1 className="text-xl font-semibold" style={{ color: 'var(--color-text-primary)' }}>
          Users
        </h1>
        <UserTable />
      </div>
    </AuthGuard>
  );
}
