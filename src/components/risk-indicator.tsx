import type { RiskLevel } from '@/lib/types';
import { cn } from '@/lib/utils';

type RiskIndicatorProps = {
  level: RiskLevel | null;
};

const riskConfig = {
  low: {
    label: 'Low',
    color: 'bg-[hsl(var(--risk-low))]',
  },
  medium: {
    label: 'Medium',
    color: 'bg-[hsl(var(--risk-medium))]',
  },
  high: {
    label: 'High',
    color: 'bg-[hsl(var(--risk-high))]',
  },
};

export function RiskIndicator({ level }: RiskIndicatorProps) {
  if (!level) {
    return (
      <div className="flex items-center gap-2">
        <div className="h-4 w-4 rounded-full bg-muted" />
        <span className="text-muted-foreground">Not yet analyzed</span>
      </div>
    );
  }

  const { label, color } = riskConfig[level];

  return (
    <div className="flex items-center gap-3">
      <div className={cn('h-4 w-4 rounded-full animate-pulse', color)} />
      <span className="font-semibold text-lg capitalize">{label}</span>
    </div>
  );
}
