import { AuthGuard } from '@/components/auth/AuthGuard';
import { WeightLabelsForm } from '@/components/rules/WeightLabelsForm';
import { KnowledgeLevelsForm } from '@/components/rules/KnowledgeLevelsForm';
import { CoverageThresholdForm } from '@/components/rules/CoverageThresholdForm';
import { HealthRangesForm } from '@/components/rules/HealthRangesForm';

export default function RulesPage() {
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
      <div className="space-y-8 max-w-2xl">
        <h1 className="text-xl font-semibold" style={{ color: 'var(--color-text-primary)' }}>
          Rules Configuration
        </h1>

        <section className="space-y-4 border-b pb-6" style={{ borderColor: 'var(--color-border)' }}>
          <WeightLabelsForm />
        </section>

        <section className="space-y-4 border-b pb-6" style={{ borderColor: 'var(--color-border)' }}>
          <KnowledgeLevelsForm type="tech" />
        </section>

        <section className="space-y-4 border-b pb-6" style={{ borderColor: 'var(--color-border)' }}>
          <KnowledgeLevelsForm type="business" />
        </section>

        <section className="space-y-4 border-b pb-6" style={{ borderColor: 'var(--color-border)' }}>
          <CoverageThresholdForm />
        </section>

        <section className="space-y-4">
          <HealthRangesForm />
        </section>
      </div>
    </AuthGuard>
  );
}
