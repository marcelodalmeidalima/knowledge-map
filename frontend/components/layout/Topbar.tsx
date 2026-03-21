// Topbar shell — avatar/user info will be populated in Phase 1
export function Topbar() {
  return (
    <header
      className="h-14 flex-shrink-0 flex items-center px-6"
      style={{
        backgroundColor: 'var(--color-bg-card)',
        borderBottom: '1px solid var(--color-border)',
      }}
    />
  );
}
