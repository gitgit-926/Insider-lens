import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Clock, FilterX, GitCommitHorizontal, Layers } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CategoryIcon, EvidenceTable } from '@/components/EvidenceTable';
import { SeverityBadge } from '@/components/SeverityBadge';
import {
  DecisionSupportNotice,
  EmptyStatePanel,
  ErrorStatePanel,
  PageLoadingSkeleton,
} from '@/components/StateFeedback';
import { Badge } from '@/components/ui/badge';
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
import { useWorkbench } from '@/context/WorkbenchContext';
import { useViewState } from '@/hooks/useViewState';
import type { ActivityCategory, ActivityRecord, TimeWindowOption } from '@/types';
import { cn, formatScore, formatUtcTimestamp, getCategoryLabel } from '@/utils/formatters';

const WINDOW_OPTIONS: { value: TimeWindowOption | 'ALL'; label: string }[] = [
  { value: 'ALL', label: 'All Time Windows' },
  { value: '1h', label: '1-Hour Window' },
  { value: '6h', label: '6-Hour Window' },
  { value: '24h', label: '24-Hour Window' },
  { value: '72h', label: '72-Hour Window' },
];

const CATEGORY_OPTIONS: { value: ActivityCategory | 'ALL'; label: string }[] = [
  { value: 'ALL', label: 'All Event Categories' },
  { value: 'logon', label: 'Logon activity' },
  { value: 'file', label: 'File activity' },
  { value: 'device', label: 'Device activity' },
  { value: 'email', label: 'Email activity' },
  { value: 'http', label: 'Web activity' },
];

const TOOLTIP_STYLE = {
  backgroundColor: 'rgb(var(--popover))',
  borderColor: 'rgb(var(--border))',
  borderRadius: '4px',
  fontSize: '12px',
};

export function TemporalAnalysisPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { temporalSequences, employees, activities, settings, getEmployeeById, getActivityById } =
    useWorkbench();
  const { isLoading, error, retry } = useViewState();

  const [windowFilter, setWindowFilter] = useState<string>('ALL');
  const [employeeFilter, setEmployeeFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [dateFrom, setDateFrom] = useState<string>('2025-11-01');
  const [dateTo, setDateTo] = useState<string>('2025-11-15');
  const [selectedSequenceId, setSelectedSequenceId] = useState<string>(
    temporalSequences[0]?.id ?? ''
  );

  useEffect(() => {
    const seqParam = searchParams.get('sequence');
    if (seqParam && temporalSequences.some((s) => s.id === seqParam)) {
      setSelectedSequenceId(seqParam);
    }
  }, [searchParams, temporalSequences]);

  const filteredSequences = useMemo(() => {
    return temporalSequences.filter((seq) => {
      if (windowFilter !== 'ALL' && seq.windowLabel !== windowFilter) return false;
      if (employeeFilter !== 'ALL' && seq.employeeId !== employeeFilter) return false;

      const seqDate = seq.startTime.slice(0, 10);
      if (dateFrom && seqDate < dateFrom) return false;
      if (dateTo && seqDate > dateTo) return false;

      if (categoryFilter !== 'ALL') {
        const hasCat = seq.events.some(
          (ev) => getActivityById(ev.activityId)?.category === categoryFilter
        );
        if (!hasCat) return false;
      }
      return true;
    });
  }, [temporalSequences, windowFilter, employeeFilter, dateFrom, dateTo, categoryFilter, getActivityById]);

  const activeSequence = useMemo(
    () =>
      filteredSequences.find((s) => s.id === selectedSequenceId) ??
      filteredSequences[0] ??
      null,
    [filteredSequences, selectedSequenceId]
  );

  const sequenceEmployee = activeSequence ? getEmployeeById(activeSequence.employeeId) : undefined;

  const sequenceComparisonChartData = useMemo(() => {
    return filteredSequences.map((seq) => ({
      id: seq.id,
      maxIndividual: Number(seq.maxIndividualScore.toFixed(2)),
      combinedCorrelation: Number(seq.combinedCorrelationScore.toFixed(2)),
    }));
  }, [filteredSequences]);

  const chronologicalHistory = useMemo(() => {
    return activities
      .filter((a) => {
        if (activeSequence && employeeFilter === 'ALL' && a.employeeId !== activeSequence.employeeId) {
          return false;
        }
        if (employeeFilter !== 'ALL' && a.employeeId !== employeeFilter) return false;
        if (categoryFilter !== 'ALL' && a.category !== categoryFilter) return false;
        const d = a.timestamp.slice(0, 10);
        if (dateFrom && d < dateFrom) return false;
        if (dateTo && d > dateTo) return false;
        return true;
      })
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
  }, [activities, activeSequence, employeeFilter, categoryFilter, dateFrom, dateTo]);

  const sequenceActivities = useMemo(() => {
    if (!activeSequence) return [];
    return activeSequence.events
      .map((ev) => ({
        step: ev,
        activity: getActivityById(ev.activityId),
      }))
      .filter((item): item is { step: typeof item.step; activity: ActivityRecord } =>
        Boolean(item.activity)
      );
  }, [activeSequence, getActivityById]);

  const resetFilters = () => {
    setWindowFilter('ALL');
    setEmployeeFilter('ALL');
    setCategoryFilter('ALL');
    setDateFrom('2025-11-01');
    setDateTo('2025-11-15');
  };

  if (isLoading) return <PageLoadingSkeleton />;
  if (error) return <ErrorStatePanel message={error} onRetry={retry} />;

  return (
    <div className="space-y-4">
      <DecisionSupportNotice compact />

      {/* Filter Bar */}
      <Card>
        <CardContent className="grid grid-cols-1 gap-2.5 p-3.5 md:grid-cols-12">
          <div className="md:col-span-2">
            <Select value={windowFilter} onValueChange={setWindowFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Time window" />
              </SelectTrigger>
              <SelectContent>
                {WINDOW_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="md:col-span-3">
            <Select value={employeeFilter} onValueChange={setEmployeeFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Employee" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Employees</SelectItem>
                {employees.map((emp) => (
                  <SelectItem key={emp.id} value={emp.id}>
                    {emp.id} · {emp.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="md:col-span-3">
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Event category" />
              </SelectTrigger>
              <SelectContent>
                {CATEGORY_OPTIONS.map((cat) => (
                  <SelectItem key={cat.value} value={cat.value}>
                    {cat.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-1.5 md:col-span-3">
            <Input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              aria-label="Date range start"
              className="font-mono text-[11px]"
            />
            <span className="text-xs text-muted-foreground">to</span>
            <Input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              aria-label="Date range end"
              className="font-mono text-[11px]"
            />
          </div>

          <div className="flex justify-end md:col-span-1">
            <Button variant="outline" size="sm" onClick={resetFilters} className="w-full md:w-auto">
              <FilterX className="h-3.5 w-3.5" />
              Reset
            </Button>
          </div>
        </CardContent>
      </Card>

      {filteredSequences.length === 0 ? (
        <EmptyStatePanel
          title="No correlated sequences match the active filters"
          description="Adjust employee, category, or date range filters to inspect related event groupings."
          actionLabel="Reset Filters"
          onAction={resetFilters}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Related Event Groupings */}
            <Card className="lg:col-span-5">
              <CardHeader>
                <div>
                  <CardTitle>Related Event Groupings ({filteredSequences.length})</CardTitle>
                  <CardDescription>
                    Sequences where individually ordinary events cluster within a bounded window
                  </CardDescription>
                </div>
              </CardHeader>
              <CardContent className="space-y-2 p-3">
                {filteredSequences.map((seq) => {
                  const emp = getEmployeeById(seq.employeeId);
                  const isActive = activeSequence?.id === seq.id;
                  return (
                    <button
                      key={seq.id}
                      type="button"
                      onClick={() => {
                        setSelectedSequenceId(seq.id);
                        setSearchParams({ sequence: seq.id }, { replace: true });
                      }}
                      className={cn(
                        'w-full rounded-md border p-3 text-left transition-colors',
                        isActive
                          ? 'border-primary bg-secondary'
                          : 'border-border bg-card hover:bg-secondary/50'
                      )}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[11px] font-semibold text-primary">
                            {seq.id}
                          </span>
                          <SeverityBadge severity={seq.severity} />
                          {seq.isBenignVerified ? (
                            <Badge className="border-status-success/35 bg-status-success/10 text-status-success">
                              <CheckCircle2 className="h-3 w-3" />
                              Benign Control
                            </Badge>
                          ) : null}
                        </div>
                        <span className="font-mono text-[11px] text-muted-foreground">
                          {seq.windowDurationMinutes}m ({seq.events.length} events)
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs font-semibold text-foreground">{seq.title}</p>
                      <div className="mt-1.5 flex items-center justify-between text-[11px] text-muted-foreground">
                        <span>
                          <span className="font-mono text-foreground">{seq.employeeId}</span> ·{' '}
                          {emp?.name}
                        </span>
                        <span className="font-mono tabular-nums">
                          Max single: {formatScore(seq.maxIndividualScore)} → Combined:{' '}
                          <strong className="text-foreground">
                            {formatScore(seq.combinedCorrelationScore)}
                          </strong>
                        </span>
                      </div>
                    </button>
                  );
                })}
              </CardContent>
            </Card>

            {/* Single vs Correlated Score Comparison Chart */}
            <Card className="lg:col-span-7">
              <CardHeader>
                <div>
                  <CardTitle className="flex items-center gap-1.5">
                    <Layers className="h-4 w-4 text-primary" />
                    Single-Event vs Temporal Sequence Score
                  </CardTitle>
                  <CardDescription>
                    Comparing highest standalone event score against combined temporal correlation
                  </CardDescription>
                </div>
              </CardHeader>
              <CardContent className="h-[300px] pt-3">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={sequenceComparisonChartData}
                    margin={{ top: 8, right: 12, left: -14, bottom: 0 }}
                  >
                    <CartesianGrid stroke="rgb(var(--border))" strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      dataKey="id"
                      tick={{ fontSize: 11, fill: 'rgb(var(--muted-foreground))' }}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[0, 1]}
                      tick={{ fontSize: 11, fill: 'rgb(var(--muted-foreground))' }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                    <Bar
                      dataKey="maxIndividual"
                      name="Max Standalone Event"
                      fill="#788B78"
                      radius={[2, 2, 0, 0]}
                      isAnimationActive={false}
                    />
                    <Bar
                      dataKey="combinedCorrelation"
                      name="Combined Sequence Score"
                      fill="#526B62"
                      radius={[2, 2, 0, 0]}
                      isAnimationActive={false}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Interactive Timeline & Suspicious Event Highlighting */}
          {activeSequence ? (
            <Card>
              <CardHeader>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Clock className="h-4 w-4 text-primary" />
                    <span className="font-mono text-xs font-semibold text-primary">
                      {activeSequence.id}
                    </span>
                    <CardTitle>{activeSequence.title}</CardTitle>
                    <SeverityBadge severity={activeSequence.severity} />
                  </div>
                  <CardDescription className="mt-1">
                    Subject: {activeSequence.employeeId} ({sequenceEmployee?.name}) · Window:{' '}
                    {formatUtcTimestamp(activeSequence.startTime, settings.timezoneDisplay)} →{' '}
                    {formatUtcTimestamp(activeSequence.endTime, settings.timezoneDisplay)} (
                    {activeSequence.windowDurationMinutes} minutes)
                  </CardDescription>
                </div>
                {activeSequence.associatedAlertId ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      navigate(`/threat-detection?alert=${activeSequence.associatedAlertId}`)
                    }
                  >
                    Inspect {activeSequence.associatedAlertId}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                ) : null}
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-md border border-border bg-secondary/60 p-3 text-xs leading-relaxed text-foreground">
                  <span className="font-semibold">Sequence Interpretation: </span>
                  {activeSequence.sequenceInterpretation}
                </div>

                <div className="space-y-2.5">
                  <h4 className="text-xs font-semibold text-muted-foreground">
                    Interactive Chronological Sequence ({sequenceActivities.length} linked events)
                  </h4>
                  <ol className="relative space-y-3 border-l-2 border-primary/50 pl-5">
                    {sequenceActivities.map(({ step, activity }) => {
                      const isElevated = activity.individualScore >= 0.65;
                      return (
                        <li
                          key={activity.id}
                          className={cn(
                            'relative rounded-md border p-3',
                            isElevated
                              ? 'border-status-warning/45 bg-status-warning/5'
                              : 'border-border bg-card'
                          )}
                        >
                          <span className="absolute -left-[27px] top-3.5 flex h-5 w-5 items-center justify-center rounded-full border border-primary bg-card font-mono text-[10px] font-semibold text-primary">
                            {step.stepOrder}
                          </span>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <CategoryIcon category={activity.category} />
                              <span className="font-mono text-xs font-semibold text-foreground">
                                {activity.id}
                              </span>
                              <Badge variant="secondary">
                                {getCategoryLabel(activity.category)}
                              </Badge>
                              <span className="rounded border border-border bg-secondary px-1.5 py-0.5 font-mono text-[10px] font-medium text-primary">
                                {step.deltaFromPrevious}
                              </span>
                              {isElevated ? (
                                <Badge className="border-status-warning/35 bg-status-warning/10 text-status-warning">
                                  Elevated Deviation
                                </Badge>
                              ) : null}
                            </div>
                            <div className="flex items-center gap-3 font-mono text-[11px] text-muted-foreground">
                              <span>{step.individualRiskContribution}</span>
                              <span>
                                {formatUtcTimestamp(activity.timestamp, settings.timezoneDisplay)}
                              </span>
                            </div>
                          </div>
                          <div className="mt-1.5 grid grid-cols-1 gap-2 text-xs md:grid-cols-2">
                            <div>
                              <p className="font-mono text-[11px] font-medium text-foreground">
                                {activity.action} · {activity.workstation}
                              </p>
                              <p className="break-all font-mono text-[11px] text-muted-foreground">
                                {activity.resource}
                              </p>
                            </div>
                            <div className="rounded border border-border/80 bg-secondary/50 px-2.5 py-1.5 text-[11px] text-muted-foreground">
                              <span className="inline-flex items-center gap-1 font-medium text-foreground">
                                <GitCommitHorizontal className="h-3 w-3 text-primary" />
                                Correlation Role:
                              </span>{' '}
                              {step.correlationRole}
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              </CardContent>
            </Card>
          ) : null}

          {/* Chronological Activity Table */}
          <Card>
            <CardHeader>
              <div>
                <CardTitle>
                  Chronological Activity Table ({chronologicalHistory.length} records)
                </CardTitle>
                <CardDescription>
                  {employeeFilter === 'ALL' && activeSequence
                    ? `Source telemetry records for ${activeSequence.employeeId} (${sequenceEmployee?.name}) ordered chronologically`
                    : 'Filtered source telemetry records ordered chronologically'}
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <EvidenceTable records={chronologicalHistory} showEmployee={employeeFilter === 'ALL' && !activeSequence} />
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
