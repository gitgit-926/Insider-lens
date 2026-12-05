import type { LucideIcon } from 'lucide-react';
import { cn } from '@/utils/formatters';

interface MetricCardProps {
  label: string;
  value: string | number;
  sublabel?: string;
  icon: LucideIcon;
  tone?: 'neutral' | 'critical' | 'warning' | 'info' | 'success';
  onClick?: () => void;
}

const ICON_TONE: Record<NonNullable<MetricCardProps['tone']>, string> = {
  neutral: 'text-primary',
  critical: 'text-status-critical',
  warning: 'text-status-warning',
  info: 'text-status-info',
  success: 'text-status-success',
};

export function MetricCard({
  label,
  value,
  sublabel,
  icon: Icon,
  tone = 'neutral',
  onClick,
}: MetricCardProps) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={cn(
        'flex w-full items-start justify-between rounded-md border border-border bg-card px-4 py-3 text-left transition-colors',
        onClick &&
          'cursor-pointer hover:bg-secondary/60 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring'
      )}
    >
      <div className="min-w-0">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        <p className="mt-1 font-mono text-xl font-semibold tabular-nums tracking-tight text-foreground">
          {value}
        </p>
        {sublabel ? (
          <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{sublabel}</p>
        ) : null}
      </div>
      <div className={cn('rounded border border-border bg-secondary p-1.5', ICON_TONE[tone])}>
        <Icon className="h-4 w-4" strokeWidth={1.75} />
      </div>
    </Tag>
  );
}
