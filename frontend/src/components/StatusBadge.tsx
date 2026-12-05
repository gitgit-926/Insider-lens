import type { AlertStatus, InvestigationStatus } from '@/types';
import { cn, getStatusBadgeClasses } from '@/utils/formatters';

export function StatusBadge({
  status,
  className,
}: {
  status: AlertStatus | InvestigationStatus;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded border px-1.5 py-0.5 text-[11px] font-medium leading-tight whitespace-nowrap',
        getStatusBadgeClasses(status),
        className
      )}
    >
      {status}
    </span>
  );
}
