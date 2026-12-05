import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Clock,
  FolderSearch,
  MessageSquarePlus,
  Save,
  Search,
  UserCheck,
} from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AlertDetailDrawer } from '@/components/AlertDetailDrawer';
import { EvidenceTable } from '@/components/EvidenceTable';
import { SeverityBadge } from '@/components/SeverityBadge';
import {
  DecisionSupportNotice,
  EmptyStatePanel,
  ErrorStatePanel,
  PageLoadingSkeleton,
} from '@/components/StateFeedback';
import { StatusBadge } from '@/components/StatusBadge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useWorkbench } from '@/context/WorkbenchContext';
import { useViewState } from '@/hooks/useViewState';
import type { ActivityRecord, InvestigationStatus, ThreatAlert } from '@/types';
import { cn, formatScore, formatUtcTimestamp } from '@/utils/formatters';

const STATUS_OPTIONS: InvestigationStatus[] = ['Open', 'Under Review', 'Resolved'];

export function InvestigationsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    investigations,
    settings,
    getEmployeeById,
    getAlertById,
    getActivityById,
    updateInvestigationStatus,
    updateInvestigationResolutionNotes,
    addInvestigationNote,
  } = useWorkbench();
  const { isLoading, error, retry } = useViewState();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [selectedId, setSelectedId] = useState<string>(investigations[0]?.id ?? '');
  const [noteInput, setNoteInput] = useState('');
  const [resolutionDraft, setResolutionDraft] = useState('');
  const [resolutionSaved, setResolutionSaved] = useState(false);
  const [inspectedAlert, setInspectedAlert] = useState<ThreatAlert | null>(null);

  useEffect(() => {
    const caseParam = searchParams.get('case');
    if (caseParam && investigations.some((i) => i.id === caseParam)) {
      setSelectedId(caseParam);
    }
  }, [searchParams, investigations]);

  const filteredCases = useMemo(() => {
    const q = query.trim().toLowerCase();
    return investigations.filter((inv) => {
      if (statusFilter !== 'ALL' && inv.status !== statusFilter) return false;
      if (!q) return true;
      const emp = getEmployeeById(inv.employeeId);
      return (
        inv.id.toLowerCase().includes(q) ||
        inv.title.toLowerCase().includes(q) ||
        inv.employeeId.toLowerCase().includes(q) ||
        inv.assignedAnalyst.toLowerCase().includes(q) ||
        inv.alertIds.some((a) => a.toLowerCase().includes(q)) ||
        (emp?.name.toLowerCase().includes(q) ?? false)
      );
    });
  }, [investigations, query, statusFilter, getEmployeeById]);

  const activeCase = useMemo(
    () => filteredCases.find((c) => c.id === selectedId) ?? filteredCases[0] ?? null,
    [filteredCases, selectedId]
  );

  useEffect(() => {
    if (activeCase) {
      setResolutionDraft(activeCase.resolutionNotes);
      setResolutionSaved(false);
    }
  }, [activeCase]);

  const activeEmployee = activeCase ? getEmployeeById(activeCase.employeeId) : undefined;
  const linkedAlerts = useMemo(
    () =>
      activeCase
        ? activeCase.alertIds
            .map((id) => getAlertById(id))
            .filter((a): a is ThreatAlert => Boolean(a))
        : [],
    [activeCase, getAlertById]
  );
  const supportingEvidence = useMemo(
    () =>
      activeCase
        ? activeCase.supportingEvidenceIds
            .map((id) => getActivityById(id))
            .filter((rec): rec is ActivityRecord => Boolean(rec))
        : [],
    [activeCase, getActivityById]
  );

  if (isLoading) return <PageLoadingSkeleton />;
  if (error) return <ErrorStatePanel message={error} onRetry={retry} />;

  return (
    <div className="space-y-4">
      <DecisionSupportNotice compact />

      {/* Search & Status Filters */}
      <Card>
        <CardContent className="flex flex-col gap-2.5 p-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Investigation ID, Alert ID, Employee ID, Analyst..."
              className="pl-8"
            />
          </div>
          <div className="w-full sm:w-52">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filter status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Statuses</SelectItem>
                {STATUS_OPTIONS.map((st) => (
                  <SelectItem key={st} value={st}>
                    {st}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Investigations Table */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Investigations ({filteredCases.length})</CardTitle>
            <CardDescription>
              Select an investigation record below to open case details and supporting evidence
            </CardDescription>
          </div>
        </CardHeader>

        {filteredCases.length === 0 ? (
          <CardContent>
            <EmptyStatePanel
              title="No matching investigations"
              description="Clear search or status filters to inspect active and resolved investigations."
              actionLabel="Reset Filters"
              onAction={() => {
                setQuery('');
                setStatusFilter('ALL');
              }}
            />
          </CardContent>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="border-b border-border bg-secondary text-[11px] font-semibold text-muted-foreground">
                <tr>
                  <th className="px-3.5 py-2">Investigation ID</th>
                  <th className="px-3.5 py-2">Related Alert</th>
                  <th className="px-3.5 py-2">Employee ID</th>
                  <th className="px-3.5 py-2">Assigned Analyst</th>
                  <th className="px-3.5 py-2">Priority</th>
                  <th className="px-3.5 py-2">Status</th>
                  <th className="px-3.5 py-2">Created Date</th>
                  <th className="px-3.5 py-2">Last Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredCases.map((inv) => {
                  const emp = getEmployeeById(inv.employeeId);
                  const isSelected = activeCase?.id === inv.id;
                  return (
                    <tr
                      key={inv.id}
                      onClick={() => {
                        setSelectedId(inv.id);
                        setSearchParams({ case: inv.id }, { replace: true });
                      }}
                      className={cn(
                        'cursor-pointer transition-colors',
                        isSelected ? 'bg-secondary' : 'hover:bg-secondary/55'
                      )}
                    >
                      <td className="px-3.5 py-2.5 font-mono text-[11px] font-semibold text-primary whitespace-nowrap">
                        {inv.id}
                      </td>
                      <td className="px-3.5 py-2.5 whitespace-nowrap">
                        <span className="font-mono text-[11px] text-foreground">
                          {inv.alertIds[0]}
                        </span>
                        {inv.alertIds.length > 1 ? (
                          <span className="ml-1.5 text-[11px] text-muted-foreground">
                            +{inv.alertIds.length - 1} more
                          </span>
                        ) : null}
                      </td>
                      <td className="px-3.5 py-2.5 whitespace-nowrap">
                        <div className="font-mono text-[11px] text-foreground">{inv.employeeId}</div>
                        <div className="text-[11px] text-muted-foreground">{emp?.name}</div>
                      </td>
                      <td className="px-3.5 py-2.5 text-foreground whitespace-nowrap">
                        {inv.assignedAnalyst}
                      </td>
                      <td className="px-3.5 py-2.5 whitespace-nowrap">
                        <SeverityBadge severity={inv.severity} />
                      </td>
                      <td className="px-3.5 py-2.5 whitespace-nowrap">
                        <StatusBadge status={inv.status} />
                      </td>
                      <td className="px-3.5 py-2.5 font-mono text-[11px] text-muted-foreground whitespace-nowrap tabular-nums">
                        {formatUtcTimestamp(inv.createdAt, settings.timezoneDisplay)}
                      </td>
                      <td className="px-3.5 py-2.5 font-mono text-[11px] text-muted-foreground whitespace-nowrap tabular-nums">
                        {formatUtcTimestamp(inv.updatedAt, settings.timezoneDisplay)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Investigation Detail View */}
      {activeCase ? (
        <div className="space-y-4">
          <Card>
            <CardContent className="space-y-4 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <FolderSearch className="h-4 w-4 text-primary" />
                    <span className="font-mono text-xs font-semibold text-primary">
                      {activeCase.id}
                    </span>
                    <SeverityBadge severity={activeCase.severity} />
                    <StatusBadge status={activeCase.status} />
                  </div>
                  <h2 className="mt-1.5 text-base font-semibold text-foreground">
                    {activeCase.title}
                  </h2>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Subject:{' '}
                    <button
                      type="button"
                      onClick={() =>
                        navigate(`/employee-behaviour?employee=${activeCase.employeeId}`)
                      }
                      className="font-mono font-medium text-primary hover:underline"
                    >
                      {activeCase.employeeId} ({activeEmployee?.name})
                    </button>{' '}
                    · {activeEmployee?.department} · Assigned: {activeCase.assignedAnalyst}
                  </p>
                </div>

                <div className="w-full sm:w-48">
                  <p className="mb-1 text-[11px] font-medium text-muted-foreground">
                    Investigation Status
                  </p>
                  <Select
                    value={activeCase.status}
                    onValueChange={(val) =>
                      updateInvestigationStatus(activeCase.id, val as InvestigationStatus)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUS_OPTIONS.map((st) => (
                        <SelectItem key={st} value={st}>
                          {st}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <div className="rounded-md border border-border bg-secondary/50 p-3">
                  <p className="text-[11px] font-semibold text-muted-foreground">
                    Investigation Summary &amp; Hypothesis
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-foreground">
                    {activeCase.hypothesis}
                  </p>
                </div>
                <div className="rounded-md border border-border bg-secondary/50 p-3">
                  <p className="text-[11px] font-semibold text-muted-foreground">
                    Contextual Assessment
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-foreground">
                    {activeCase.contextualAssessment}
                  </p>
                </div>
              </div>

              {/* Resolution Notes */}
              <div className="rounded-md border border-border bg-secondary/35 p-3">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="resolution-notes"
                    className="text-[11px] font-semibold text-muted-foreground"
                  >
                    Resolution Notes
                  </label>
                  {resolutionSaved ? (
                    <span className="text-[11px] font-medium text-status-success">
                      Saved to session
                    </span>
                  ) : null}
                </div>
                <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
                  <Input
                    id="resolution-notes"
                    value={resolutionDraft}
                    onChange={(e) => {
                      setResolutionDraft(e.target.value);
                      setResolutionSaved(false);
                    }}
                    placeholder="Record final determination, change-ticket verification, or follow-up steps..."
                    className="bg-card"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      updateInvestigationResolutionNotes(activeCase.id, resolutionDraft);
                      setResolutionSaved(true);
                    }}
                  >
                    <Save className="h-3.5 w-3.5" />
                    Save Resolution
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Tabs defaultValue="alerts">
            <TabsList>
              <TabsTrigger value="alerts">
                Related Alerts ({linkedAlerts.length})
              </TabsTrigger>
              <TabsTrigger value="evidence">
                Evidence Records ({supportingEvidence.length})
              </TabsTrigger>
              <TabsTrigger value="timeline">
                Event Timeline &amp; Analyst Notes ({activeCase.timeline.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="alerts">
              <Card>
                <CardHeader>
                  <div>
                    <CardTitle>Related Security Alerts</CardTitle>
                    <CardDescription>
                      Click any alert to examine evidence details in the inspector
                    </CardDescription>
                  </div>
                </CardHeader>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead className="border-b border-border bg-secondary text-[11px] font-semibold text-muted-foreground">
                      <tr>
                        <th className="px-4 py-2">Alert ID</th>
                        <th className="px-4 py-2">Category &amp; Summary</th>
                        <th className="px-4 py-2">Detected</th>
                        <th className="px-4 py-2 text-right">Risk Score</th>
                        <th className="px-4 py-2">Severity</th>
                        <th className="px-4 py-2">Status</th>
                        <th className="px-4 py-2 text-right">Inspect</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {linkedAlerts.map((alert) => (
                        <tr
                          key={alert.id}
                          onClick={() => setInspectedAlert(alert)}
                          className="cursor-pointer hover:bg-secondary/55"
                        >
                          <td className="px-4 py-2.5 font-mono text-[11px] font-semibold text-primary whitespace-nowrap">
                            {alert.id}
                          </td>
                          <td className="px-4 py-2.5">
                            <div className="font-medium text-foreground">{alert.title}</div>
                            <div className="text-[11px] text-muted-foreground">
                              {alert.category}
                            </div>
                          </td>
                          <td className="px-4 py-2.5 font-mono text-[11px] text-muted-foreground whitespace-nowrap">
                            {formatUtcTimestamp(alert.detectedAt, settings.timezoneDisplay)}
                          </td>
                          <td className="px-4 py-2.5 text-right font-mono text-[11px] font-semibold tabular-nums">
                            {formatScore(alert.anomalyScore)}
                          </td>
                          <td className="px-4 py-2.5 whitespace-nowrap">
                            <SeverityBadge severity={alert.severity} />
                          </td>
                          <td className="px-4 py-2.5 whitespace-nowrap">
                            <StatusBadge status={alert.status} />
                          </td>
                          <td className="px-4 py-2.5 text-right whitespace-nowrap">
                            <Button variant="ghost" size="sm">
                              Inspect
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </TabsContent>

            <TabsContent value="evidence">
              <Card>
                <CardHeader>
                  <div>
                    <CardTitle>Evidence Records</CardTitle>
                    <CardDescription>
                      Source telemetry events referenced across linked alerts
                    </CardDescription>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <EvidenceTable records={supportingEvidence} />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="timeline">
              <Card>
                <CardHeader>
                  <div>
                    <CardTitle className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-primary" />
                      Event Timeline &amp; Analyst Notes
                    </CardTitle>
                    <CardDescription>
                      Chronological audit trail for this investigation
                    </CardDescription>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!noteInput.trim()) return;
                      addInvestigationNote(activeCase.id, noteInput);
                      setNoteInput('');
                    }}
                    className="flex flex-col gap-2 sm:flex-row"
                  >
                    <Input
                      value={noteInput}
                      onChange={(e) => setNoteInput(e.target.value)}
                      placeholder="Add analyst verification note or change-ticket reference..."
                    />
                    <Button type="submit" disabled={!noteInput.trim()} className="shrink-0">
                      <MessageSquarePlus className="h-3.5 w-3.5" />
                      Add Note
                    </Button>
                  </form>

                  <ol className="relative space-y-3 border-l border-border pl-4">
                    {activeCase.timeline.map((entry) => (
                      <li
                        key={entry.id}
                        className="relative rounded border border-border bg-secondary/45 p-3"
                      >
                        <span className="absolute -left-[21px] top-3.5 h-2.5 w-2.5 rounded-full border border-card bg-primary" />
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                          <div className="flex items-center gap-2">
                            <span className="inline-flex items-center gap-1 font-medium text-foreground">
                              <UserCheck className="h-3 w-3 text-primary" />
                              {entry.actor}
                            </span>
                            <span className="rounded border border-border bg-card px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                              {entry.actionType}
                            </span>
                          </div>
                          <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
                            {formatUtcTimestamp(entry.timestamp, settings.timezoneDisplay)}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs text-foreground">{entry.summary}</p>
                      </li>
                    ))}
                  </ol>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      ) : null}

      <AlertDetailDrawer
        alert={inspectedAlert}
        open={Boolean(inspectedAlert)}
        onOpenChange={(open) => {
          if (!open) setInspectedAlert(null);
        }}
      />
    </div>
  );
}
