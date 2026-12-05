import { useEffect, useMemo, useState } from 'react';
import { ArrowDownUp, ChevronLeft, ChevronRight, Eye, FilterX, Search } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { AlertDetailDrawer } from '@/components/AlertDetailDrawer';
import { MetricCard } from '@/components/MetricCard';
import { SeverityBadge } from '@/components/SeverityBadge';
import {
  DecisionSupportNotice,
  EmptyStatePanel,
  ErrorStatePanel,
  PageLoadingSkeleton,
} from '@/components/StateFeedback';
import { StatusBadge } from '@/components/StatusBadge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import type { AlertStatus, SeverityLevel, ThreatAlert } from '@/types';
import { cn, formatScore, formatUtcTimestamp, SEVERITY_ORDER } from '@/utils/formatters';
import { AlertOctagon, AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';

type SortField = 'detectedAt' | 'anomalyScore' | 'severity' | 'id';
type SortOrder = 'asc' | 'desc';

const SEVERITIES: SeverityLevel[] = ['Critical', 'High', 'Medium', 'Low'];
const STATUSES: AlertStatus[] = ['Open', 'Under Review', 'Escalated', 'Resolved - Benign', 'Closed'];

export function ThreatDetectionPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { alerts, settings, getEmployeeById } = useWorkbench();
  const { isLoading, error, retry } = useViewState();

  const [query, setQuery] = useState(() => searchParams.get('q') ?? '');
  const [severityFilter, setSeverityFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [dateFrom, setDateFrom] = useState<string>('2025-11-01');
  const [dateTo, setDateTo] = useState<string>('2025-11-15');
  const [sortField, setSortField] = useState<SortField>('detectedAt');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);
  const [selectedAlert, setSelectedAlert] = useState<ThreatAlert | null>(null);

  useEffect(() => {
    const paramId = searchParams.get('alert');
    const paramQ = searchParams.get('q');
    if (paramQ !== null) {
      setQuery(paramQ);
    }
    if (paramId) {
      const found = alerts.find((a) => a.id === paramId);
      if (found) setSelectedAlert(found);
    }
  }, [searchParams, alerts]);

  const alertSummary = useMemo(
    () => ({
      total: alerts.length,
      critical: alerts.filter((a) => a.severity === 'Critical').length,
      high: alerts.filter((a) => a.severity === 'High').length,
      resolved: alerts.filter((a) => a.status === 'Resolved - Benign' || a.status === 'Closed').length,
    }),
    [alerts]
  );

  const filteredAndSorted = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = alerts.filter((alert) => {
      if (severityFilter !== 'ALL' && alert.severity !== severityFilter) return false;
      if (statusFilter !== 'ALL' && alert.status !== statusFilter) return false;

      const alertDate = alert.detectedAt.slice(0, 10);
      if (dateFrom && alertDate < dateFrom) return false;
      if (dateTo && alertDate > dateTo) return false;

      if (!q) return true;
      const emp = getEmployeeById(alert.employeeId);
      return (
        alert.id.toLowerCase().includes(q) ||
        alert.employeeId.toLowerCase().includes(q) ||
        alert.title.toLowerCase().includes(q) ||
        alert.category.toLowerCase().includes(q) ||
        (emp?.name.toLowerCase().includes(q) ?? false) ||
        (emp?.department.toLowerCase().includes(q) ?? false)
      );
    });

    return [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortField === 'detectedAt') {
        cmp = new Date(a.detectedAt).getTime() - new Date(b.detectedAt).getTime();
      } else if (sortField === 'anomalyScore') {
        cmp = a.anomalyScore - b.anomalyScore;
      } else if (sortField === 'severity') {
        cmp = SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity];
      } else {
        cmp = a.id.localeCompare(b.id);
      }
      return sortOrder === 'asc' ? cmp : -cmp;
    });
  }, [alerts, query, severityFilter, statusFilter, dateFrom, dateTo, sortField, sortOrder, getEmployeeById]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedAlerts = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredAndSorted.slice(start, start + pageSize);
  }, [filteredAndSorted, safePage, pageSize]);

  const hasActiveFilters =
    Boolean(query) ||
    severityFilter !== 'ALL' ||
    statusFilter !== 'ALL' ||
    dateFrom !== '2025-11-01' ||
    dateTo !== '2025-11-15';

  const resetFilters = () => {
    setQuery('');
    setSeverityFilter('ALL');
    setStatusFilter('ALL');
    setDateFrom('2025-11-01');
    setDateTo('2025-11-15');
    setPage(1);
    if (searchParams.has('q')) {
      searchParams.delete('q');
      setSearchParams(searchParams, { replace: true });
    }
  };

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  if (isLoading) return <PageLoadingSkeleton />;
  if (error) return <ErrorStatePanel message={error} onRetry={retry} />;

  const rowPad = settings.compactTables ? 'px-3 py-2' : 'px-4 py-3';

  return (
    <div className="space-y-4">
      <DecisionSupportNotice compact />

      {/* Alert Summary Strip */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label="Total Alerts"
          value={alertSummary.total}
          sublabel="Demonstration queue"
          icon={ShieldAlert}
          tone="neutral"
        />
        <MetricCard
          label="Critical Alerts"
          value={alertSummary.critical}
          sublabel="Immediate analyst review"
          icon={AlertOctagon}
          tone="critical"
        />
        <MetricCard
          label="High Severity"
          value={alertSummary.high}
          sublabel="Elevated deviation sequences"
          icon={AlertTriangle}
          tone="warning"
        />
        <MetricCard
          label="Resolved / Closed"
          value={alertSummary.resolved}
          sublabel="Verified benign or closed"
          icon={CheckCircle2}
          tone="success"
        />
      </div>

      {/* Search, Severity, Status, & Date Range Filters */}
      <Card>
        <CardContent className="p-3.5">
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-12">
            <div className="relative md:col-span-4">
              <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search Alert ID, Employee ID, category..."
                className="pl-8"
              />
            </div>

            <div className="md:col-span-2">
              <Select
                value={severityFilter}
                onValueChange={(val) => {
                  setSeverityFilter(val);
                  setPage(1);
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Severity" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Severities</SelectItem>
                  {SEVERITIES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="md:col-span-2">
              <Select
                value={statusFilter}
                onValueChange={(val) => {
                  setStatusFilter(val);
                  setPage(1);
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Statuses</SelectItem>
                  {STATUSES.map((st) => (
                    <SelectItem key={st} value={st}>
                      {st}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-1.5 md:col-span-3">
              <Input
                type="date"
                value={dateFrom}
                onChange={(e) => {
                  setDateFrom(e.target.value);
                  setPage(1);
                }}
                aria-label="Filter start date"
                className="font-mono text-[11px]"
              />
              <span className="text-xs text-muted-foreground">to</span>
              <Input
                type="date"
                value={dateTo}
                onChange={(e) => {
                  setDateTo(e.target.value);
                  setPage(1);
                }}
                aria-label="Filter end date"
                className="font-mono text-[11px]"
              />
            </div>

            <div className="flex items-center justify-end md:col-span-1">
              <Button
                variant="outline"
                size="sm"
                disabled={!hasActiveFilters}
                onClick={resetFilters}
                className="w-full md:w-auto"
              >
                <FilterX className="h-3.5 w-3.5" />
                Reset
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Alerts Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <CardTitle>Alert Table ({filteredAndSorted.length})</CardTitle>
            <span className="font-mono text-[11px] text-muted-foreground">
              Sorted by {sortField} ({sortOrder})
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="text-[11px] text-muted-foreground">Rows per page:</span>
            <Select
              value={String(pageSize)}
              onValueChange={(val) => {
                setPageSize(Number(val));
                setPage(1);
              }}
            >
              <SelectTrigger className="h-7 w-16 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="5">5</SelectItem>
                <SelectItem value="8">8</SelectItem>
                <SelectItem value="15">15</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>

        {paginatedAlerts.length === 0 ? (
          <CardContent>
            <EmptyStatePanel
              title="No matching detection alerts"
              description="Adjust search terms, date bounds, or severity/status filters to inspect alerts."
              actionLabel="Reset Filters"
              onAction={resetFilters}
            />
          </CardContent>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="border-b border-border bg-secondary text-[11px] font-semibold text-muted-foreground">
                  <tr>
                    <th className={rowPad}>
                      <button
                        type="button"
                        onClick={() => toggleSort('id')}
                        className="inline-flex items-center gap-1 hover:text-foreground"
                      >
                        Alert ID
                        <ArrowDownUp className="h-3 w-3" />
                      </button>
                    </th>
                    <th className={rowPad}>Employee ID</th>
                    <th className={rowPad}>Activity Category</th>
                    <th className={rowPad}>
                      <button
                        type="button"
                        onClick={() => toggleSort('severity')}
                        className="inline-flex items-center gap-1 hover:text-foreground"
                      >
                        Severity
                        <ArrowDownUp className="h-3 w-3" />
                      </button>
                    </th>
                    <th className={rowPad}>
                      <button
                        type="button"
                        onClick={() => toggleSort('detectedAt')}
                        className="inline-flex items-center gap-1 hover:text-foreground"
                      >
                        Detection Time
                        <ArrowDownUp className="h-3 w-3" />
                      </button>
                    </th>
                    <th className={cn(rowPad, 'text-right')}>
                      <button
                        type="button"
                        onClick={() => toggleSort('anomalyScore')}
                        className="inline-flex items-center gap-1 hover:text-foreground"
                      >
                        Risk Score
                        <ArrowDownUp className="h-3 w-3" />
                      </button>
                    </th>
                    <th className={rowPad}>Investigation Status</th>
                    <th className={cn(rowPad, 'text-right')}>View Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {paginatedAlerts.map((alert) => {
                    const emp = getEmployeeById(alert.employeeId);
                    return (
                      <tr
                        key={alert.id}
                        onClick={() => setSelectedAlert(alert)}
                        className="cursor-pointer transition-colors hover:bg-secondary/55"
                      >
                        <td className={cn(rowPad, 'font-mono text-[11px] font-semibold text-primary whitespace-nowrap')}>
                          {alert.id}
                        </td>
                        <td className={cn(rowPad, 'whitespace-nowrap')}>
                          <div className="font-mono text-[11px] font-medium text-foreground">
                            {alert.employeeId}
                          </div>
                          <div className="text-[11px] text-muted-foreground">{emp?.name}</div>
                        </td>
                        <td className={cn(rowPad, 'min-w-[230px]')}>
                          <div className="font-medium text-foreground">{alert.category}</div>
                          <div className="truncate text-[11px] text-muted-foreground">
                            {alert.title}
                          </div>
                        </td>
                        <td className={cn(rowPad, 'whitespace-nowrap')}>
                          <SeverityBadge severity={alert.severity} />
                        </td>
                        <td className={cn(rowPad, 'font-mono text-[11px] text-muted-foreground whitespace-nowrap tabular-nums')}>
                          {formatUtcTimestamp(alert.detectedAt, settings.timezoneDisplay)}
                        </td>
                        <td className={cn(rowPad, 'text-right font-mono text-[11px] font-semibold tabular-nums whitespace-nowrap')}>
                          {formatScore(alert.anomalyScore)}
                        </td>
                        <td className={cn(rowPad, 'whitespace-nowrap')}>
                          <StatusBadge status={alert.status} />
                        </td>
                        <td className={cn(rowPad, 'text-right whitespace-nowrap')}>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedAlert(alert);
                            }}
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Details
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-4 py-2.5 text-xs text-muted-foreground">
              <span className="font-mono text-[11px]">
                Showing {(safePage - 1) * pageSize + 1}–
                {Math.min(safePage * pageSize, filteredAndSorted.length)} of{' '}
                {filteredAndSorted.length} alerts
              </span>
              <div className="flex items-center gap-1.5">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Prev
                </Button>
                <span className="px-2 font-mono text-[11px] text-foreground">
                  Page {safePage} / {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </>
        )}
      </Card>

      <AlertDetailDrawer
        alert={selectedAlert}
        open={Boolean(selectedAlert)}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedAlert(null);
            if (searchParams.has('alert')) {
              searchParams.delete('alert');
              setSearchParams(searchParams, { replace: true });
            }
          }
        }}
      />
    </div>
  );
}
