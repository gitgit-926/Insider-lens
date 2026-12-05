import { Activity, FileText, Globe, HardDrive, LogIn, Mail } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useWorkbench } from '@/context/WorkbenchContext';
import type { ActivityCategory, ActivityRecord } from '@/types';
import { cn, formatScore, formatUtcTimestamp, getCategoryLabel } from '@/utils/formatters';

export function CategoryIcon({ category }: { category: ActivityCategory }) {
  switch (category) {
    case 'logon':
      return <LogIn className="h-3.5 w-3.5 text-status-info" />;
    case 'file':
      return <FileText className="h-3.5 w-3.5 text-status-warning" />;
    case 'device':
      return <HardDrive className="h-3.5 w-3.5 text-status-critical" />;
    case 'email':
      return <Mail className="h-3.5 w-3.5 text-status-success" />;
    case 'http':
      return <Globe className="h-3.5 w-3.5 text-primary" />;
    default:
      return <Activity className="h-3.5 w-3.5 text-muted-foreground" />;
  }
}

export function EvidenceTable({
  records,
  showEmployee = false,
}: {
  records: ActivityRecord[];
  showEmployee?: boolean;
}) {
  const { settings } = useWorkbench();
  const rowPad = settings.compactTables ? 'py-2 px-3' : 'py-2.5 px-3.5';

  if (records.length === 0) {
    return (
      <div className="rounded border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
        No linked telemetry evidence records available.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-md border border-border">
      <table className="w-full border-collapse text-left text-xs">
        <thead className="border-b border-border bg-secondary text-[11px] font-semibold text-muted-foreground">
          <tr>
            <th className={rowPad}>Record ID</th>
            <th className={rowPad}>Timestamp</th>
            {showEmployee ? <th className={rowPad}>Employee</th> : null}
            <th className={rowPad}>Category</th>
            <th className={rowPad}>Activity &amp; Resource</th>
            <th className={rowPad}>Workstation</th>
            <th className={cn(rowPad, 'text-right')}>Score</th>
            <th className={rowPad}>Outcome</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border bg-card">
          {records.map((record) => (
            <tr key={record.id} className="align-top hover:bg-secondary/50">
              <td className={cn(rowPad, 'font-mono text-[11px] font-medium text-foreground whitespace-nowrap')}>
                {record.id}
              </td>
              <td className={cn(rowPad, 'font-mono text-[11px] text-muted-foreground whitespace-nowrap tabular-nums')}>
                {formatUtcTimestamp(record.timestamp, settings.timezoneDisplay)}
              </td>
              {showEmployee ? (
                <td className={cn(rowPad, 'font-mono text-[11px] text-foreground whitespace-nowrap')}>
                  {record.employeeId}
                </td>
              ) : null}
              <td className={cn(rowPad, 'whitespace-nowrap')}>
                <span className="inline-flex items-center gap-1.5 text-[11px] text-foreground">
                  <CategoryIcon category={record.category} />
                  {getCategoryLabel(record.category)}
                </span>
              </td>
              <td className={cn(rowPad, 'min-w-[230px]')}>
                <div className="font-mono text-[11px] font-medium text-foreground">{record.action}</div>
                <div className="mt-0.5 break-all font-mono text-[11px] text-muted-foreground">
                  {record.resource}
                </div>
                <div className="mt-1 text-[11px] text-muted-foreground">{record.deviationReason}</div>
              </td>
              <td className={cn(rowPad, 'font-mono text-[11px] text-muted-foreground whitespace-nowrap')}>
                {record.workstation}
              </td>
              <td className={cn(rowPad, 'text-right font-mono text-[11px] tabular-nums')}>
                <span
                  className={cn(
                    'font-medium',
                    record.individualScore >= 0.75
                      ? 'text-status-critical'
                      : record.individualScore >= 0.55
                        ? 'text-status-warning'
                        : 'text-foreground'
                  )}
                >
                  {formatScore(record.individualScore)}
                </span>
              </td>
              <td className={cn(rowPad, 'whitespace-nowrap')}>
                <Badge
                  variant="outline"
                  className={
                    record.outcome === 'Blocked'
                      ? 'border-status-critical/35 bg-status-critical/10 text-status-critical'
                      : record.outcome === 'Flagged'
                        ? 'border-status-warning/35 bg-status-warning/10 text-status-warning'
                        : 'border-border bg-secondary text-muted-foreground'
                  }
                >
                  {record.outcome}
                </Badge>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
