import { PageHeader } from '@/components/common';

export interface PlaceholderPageProps {
  eyebrow: string;
  title: string;
  description: string;
  phase: string;
}

export function PlaceholderPage({ eyebrow, title, description, phase }: PlaceholderPageProps) {
  return (
    <div className="space-y-6">
      <PageHeader eyebrow={eyebrow} title={title} description={description} />
      <div className="rounded-xl border border-[#E4E7EC] bg-white p-6 shadow-2xs">
        <p className="text-sm text-[#475569]">
          This route shell is configured and ready. Full feature implementation is scheduled for{' '}
          <span className="font-semibold text-[#0F172A]">{phase}</span>.
        </p>
      </div>
    </div>
  );
}
