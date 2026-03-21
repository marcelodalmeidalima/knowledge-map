export default function NotFound() {
  return (
    <div className="flex h-screen items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-semibold" style={{ color: 'var(--color-text-primary)' }}>404</h1>
        <p className="mt-2" style={{ color: 'var(--color-text-secondary)' }}>Page not found</p>
      </div>
    </div>
  );
}
