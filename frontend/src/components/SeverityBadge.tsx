import type { SeverityLevel } from '@/types';
import { cn, getSeverityBadgeClasses, getSeverityDotClass } from '@/utils/formatters';

export function SeverityBadge({
  severity,
  className,
}: {
  severity: SeverityLevel;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded border px-1.5 py-0.5 text-[11px] font-medium leading-tight whitespace-nowrap',
        getSeverityBadgeClasses(severity),
        className
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', getSeverityDotClass(severity))} />
      {severity}
    </span>
  );
}
