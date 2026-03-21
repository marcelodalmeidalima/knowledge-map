'use client';

export default function GlobalError({ reset }: { reset: () => void }) {
  return (
    <div className="flex h-screen items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-semibold" style={{ color: 'var(--color-text-primary)' }}>
          Something went wrong
        </h1>
        <button
          onClick={reset}
          className="mt-4 px-4 py-2 rounded"
          style={{ backgroundColor: 'var(--color-primary)', color: 'var(--color-primary-fg)' }}
        >
          Try again
        </button>
      </div>
    </div>
  );
}
