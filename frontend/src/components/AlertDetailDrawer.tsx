import { ArrowUpRight, Clock, FileSearch, ShieldAlert, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { EvidenceTable } from '@/components/EvidenceTable';
import { SeverityBadge } from '@/components/SeverityBadge';
import { StatusBadge } from '@/components/StatusBadge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { useWorkbench } from '@/context/WorkbenchContext';
import type { ActivityRecord, AlertStatus, ThreatAlert } from '@/types';
import { formatScore, formatUtcTimestamp } from '@/utils/formatters';

const ALERT_STATUS_OPTIONS: AlertStatus[] = [
  'Open',
  'Under Review',
  'Escalated',
  'Resolved - Benign',
  'Closed',
];

export function AlertDetailDrawer({
  alert,
  open,
  onOpenChange,
}: {
  alert: ThreatAlert | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const navigate = useNavigate();
  const {
    settings,
    getEmployeeById,
    getActivityById,
    getSequenceById,
    getInvestigationByAlertId,
    updateAlertStatus,
  } = useWorkbench();

  if (!alert) return null;

  const employee = getEmployeeById(alert.employeeId);
  const sequence = alert.correlatedSequenceId ? getSequenceById(alert.correlatedSequenceId) : undefined;
  const linkedInvestigation = getInvestigationByAlertId(alert.id);
  const evidenceRecords = alert.evidenceActivityIds
    .map((id) => getActivityById(id))
    .filter((rec): rec is ActivityRecord => Boolean(rec));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent variant="drawer" className="overflow-y-auto p-0">
        <div className="border-b border-border bg-secondary px-5 py-4 pr-10">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-semibold text-primary">{alert.id}</span>
            <SeverityBadge severity={alert.severity} />
            <StatusBadge status={alert.status} />
            <span className="rounded border border-border bg-card px-1.5 py-0.5 text-[11px] text-muted-foreground">
              Demonstration record
            </span>
          </div>
          <DialogTitle className="mt-2 text-base">{alert.title}</DialogTitle>
          <DialogDescription className="mt-1 flex flex-wrap items-center gap-3 font-mono text-[11px]">
            <span>Detected: {formatUtcTimestamp(alert.detectedAt, settings.timezoneDisplay)}</span>
            <span>Category: {alert.category}</span>
          </DialogDescription>
        </div>

        <div className="flex-1 space-y-4 p-5">
          {/* Scores & Status */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-md border border-border bg-secondary/50 p-3">
              <p className="text-[11px] font-medium text-muted-foreground">Composite Risk Score</p>
              <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-foreground">
                {formatScore(alert.anomalyScore)}
              </p>
              <p className="text-[11px] text-muted-foreground">Simulated score</p>
            </div>
            <div className="rounded-md border border-border bg-secondary/50 p-3">
              <p className="text-[11px] font-medium text-muted-foreground">Baseline / Temporal</p>
              <p className="mt-1 font-mono text-sm font-semibold tabular-nums text-foreground">
                {formatScore(alert.baselineDeviationScore)} / {formatScore(alert.temporalCorrelationScore)}
              </p>
              <p className="text-[11px] text-muted-foreground">Individual vs sequence</p>
            </div>
            <div className="rounded-md border border-border bg-secondary/50 p-3">
              <p className="text-[11px] font-medium text-muted-foreground">Investigation Status</p>
              <div className="mt-1.5">
                <Select
                  value={alert.status}
                  onValueChange={(val) => updateAlertStatus(alert.id, val as AlertStatus)}
                >
                  <SelectTrigger className="h-7 bg-card text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ALERT_STATUS_OPTIONS.map((statusOption) => (
                      <SelectItem key={statusOption} value={statusOption}>
                        {statusOption}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Employee Information */}
          {employee ? (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border bg-card px-3.5 py-2.5">
              <div className="flex items-center gap-2.5">
                <div className="rounded border border-border bg-secondary p-1.5 text-muted-foreground">
                  <User className="h-4 w-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-foreground">
                      {employee.id}
                    </span>
                    <span className="text-xs font-medium text-foreground">{employee.name}</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    {employee.role} · {employee.department} · Host {employee.baselineProfile.primaryWorkstation}
                  </p>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  onOpenChange(false);
                  navigate(`/employee-behaviour?employee=${employee.id}`);
                }}
              >
                Employee Profile
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          ) : null}

          {/* Detection Reason & Evidence-Grounded Explanation */}
          <div className="space-y-2 rounded-md border border-border bg-secondary/45 p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
              <FileSearch className="h-3.5 w-3.5 text-primary" />
              Detection Reason &amp; Supporting Context
            </div>
            <p className="text-xs leading-relaxed text-foreground">{alert.explanationSummary}</p>
            <Separator className="my-2" />
            <p className="text-[11px] text-muted-foreground">
              <span className="font-medium text-foreground">Baseline Comparison: </span>
              {alert.baselineComparisonNote}
            </p>
            <p className="text-[11px] text-muted-foreground">
              <span className="font-medium text-foreground">Verification Guidance: </span>
              {alert.analystGuidance}
            </p>
            <p className="text-[11px] text-muted-foreground">
              <span className="font-medium text-foreground">Source Record References: </span>
              <span className="font-mono">{alert.evidenceActivityIds.join(', ')}</span>
            </p>
          </div>

          <div className="flex items-start gap-2 rounded border border-border bg-secondary/60 px-3 py-2 text-[11px] text-muted-foreground">
            <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
            <span>
              An unusual activity or elevated risk score does not prove malicious intent. Verify
              change requests and business context before taking action.
            </span>
          </div>

          {/* Related Timeline / Investigation Navigation */}
          <div className="flex flex-wrap gap-2">
            {sequence ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  onOpenChange(false);
                  navigate(`/temporal-analysis?sequence=${sequence.id}`);
                }}
              >
                <Clock className="h-3.5 w-3.5" />
                View Event Timeline {sequence.id} ({sequence.events.length} events)
              </Button>
            ) : null}
            {linkedInvestigation ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  onOpenChange(false);
                  navigate(`/investigations?case=${linkedInvestigation.id}`);
                }}
              >
                Open Investigation {linkedInvestigation.id}
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Button>
            ) : null}
          </div>

          {/* Supporting Evidence Records */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-semibold text-foreground">
                Supporting Evidence Records ({evidenceRecords.length})
              </h4>
              <span className="font-mono text-[11px] text-muted-foreground">
                Source telemetry references
              </span>
            </div>
            <EvidenceTable records={evidenceRecords} />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
