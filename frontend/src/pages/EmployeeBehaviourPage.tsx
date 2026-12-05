import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Clock,
  FileText,
  HardDrive,
  LogIn,
  Search,
  ShieldAlert,
  User,
} from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { EvidenceTable } from '@/components/EvidenceTable';
import { SeverityBadge } from '@/components/SeverityBadge';
import {
  DecisionSupportNotice,
  EmptyStatePanel,
  ErrorStatePanel,
  PageLoadingSkeleton,
} from '@/components/StateFeedback';
import { StatusBadge } from '@/components/StatusBadge';
import { Badge } from '@/components/ui/badge';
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
import type { ActivityCategory } from '@/types';
import { cn, formatScore, formatUtcTimestamp, getCategoryLabel } from '@/utils/formatters';

const TOOLTIP_STYLE = {
  backgroundColor: 'rgb(var(--popover))',
  borderColor: 'rgb(var(--border))',
  borderRadius: '4px',
  fontSize: '12px',
};

const CATEGORIES: ActivityCategory[] = ['logon', 'file', 'device', 'email', 'http'];

export function EmployeeBehaviourPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { employees, activities, alerts, settings } = useWorkbench();
  const { isLoading, error, retry } = useViewState();

  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('ALL');
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>(employees[0]?.id ?? '');

  useEffect(() => {
    const paramEmp = searchParams.get('employee');
    if (paramEmp && employees.some((e) => e.id === paramEmp)) {
      setSelectedEmployeeId(paramEmp);
    }
  }, [searchParams, employees]);

  const departments = useMemo(
    () => Array.from(new Set(employees.map((e) => e.department))).sort(),
    [employees]
  );

  const filteredDirectory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return employees.filter((emp) => {
      if (departmentFilter !== 'ALL' && emp.department !== departmentFilter) return false;
      if (!q) return true;
      return (
        emp.id.toLowerCase().includes(q) ||
        emp.name.toLowerCase().includes(q) ||
        emp.role.toLowerCase().includes(q) ||
        emp.department.toLowerCase().includes(q)
      );
    });
  }, [employees, searchQuery, departmentFilter]);

  const activeEmployee = useMemo(
    () => employees.find((e) => e.id === selectedEmployeeId) ?? filteredDirectory[0] ?? employees[0],
    [employees, filteredDirectory, selectedEmployeeId]
  );

  const employeeActivities = useMemo(
    () =>
      activities
        .filter((a) => a.employeeId === activeEmployee?.id)
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()),
    [activities, activeEmployee]
  );

  const employeeAlerts = useMemo(
    () => alerts.filter((a) => a.employeeId === activeEmployee?.id),
    [alerts, activeEmployee]
  );

  const employeeCategoryDistribution = useMemo(() => {
    if (!activeEmployee) return [];
    const totals = activeEmployee.dailyTrends.reduce(
      (acc, d) => ({
        logon: acc.logon + d.logon,
        file: acc.file + d.file,
        device: acc.device + d.device,
        email: acc.email + d.email,
        http: acc.http + d.http,
      }),
      { logon: 0, file: 0, device: 0, email: 0, http: 0 }
    );
    return CATEGORIES.map((cat) => ({
      category: getCategoryLabel(cat).replace(' activity', ''),
      count: totals[cat],
    }));
  }, [activeEmployee]);

  if (isLoading) return <PageLoadingSkeleton />;
  if (error) return <ErrorStatePanel message={error} onRetry={retry} />;

  return (
    <div className="space-y-4">
      <DecisionSupportNotice compact />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Employee Directory */}
        <Card className="lg:col-span-4 xl:col-span-3">
          <CardHeader>
            <div>
              <CardTitle>Employee Directory ({filteredDirectory.length})</CardTitle>
              <CardDescription>Select an employee to open behavioural profile</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-2.5 p-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter ID, department, role..."
                className="pl-8"
              />
            </div>
            <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Department" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Departments</SelectItem>
                {departments.map((dept) => (
                  <SelectItem key={dept} value={dept}>
                    {dept}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {filteredDirectory.length === 0 ? (
              <EmptyStatePanel
                title="No matching employees"
                description="Reset filters to inspect monitored employee baselines."
                actionLabel="Reset"
                onAction={() => {
                  setSearchQuery('');
                  setDepartmentFilter('ALL');
                }}
              />
            ) : (
              <ul className="max-h-[680px] space-y-1.5 overflow-y-auto pr-0.5">
                {filteredDirectory.map((emp) => {
                  const isSelected = activeEmployee?.id === emp.id;
                  const empAlertCount = alerts.filter((a) => a.employeeId === emp.id).length;
                  return (
                    <li key={emp.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedEmployeeId(emp.id);
                          setSearchParams({ employee: emp.id }, { replace: true });
                        }}
                        className={cn(
                          'w-full rounded-md border p-2.5 text-left transition-colors',
                          isSelected
                            ? 'border-primary bg-secondary'
                            : 'border-border bg-card hover:bg-secondary/60'
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[11px] font-semibold text-primary">
                            {emp.id}
                          </span>
                          <SeverityBadge severity={emp.riskTier} />
                        </div>
                        <p className="mt-1 text-xs font-semibold text-foreground">{emp.name}</p>
                        <p className="truncate text-[11px] text-muted-foreground">
                          {emp.role} · {emp.department}
                        </p>
                        <div className="mt-1.5 flex items-center justify-between text-[11px] text-muted-foreground">
                          <span>Deviation: {formatScore(emp.baselineDeviationScore)}</span>
                          <span className="font-mono text-foreground">{empAlertCount} alerts</span>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>

        {/* Detailed Employee Behavioural Profile */}
        {activeEmployee ? (
          <div className="space-y-4 lg:col-span-8 xl:col-span-9">
            {/* Employee Overview (without extraneous personal details) */}
            <Card>
              <CardContent className="p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="rounded-md border border-border bg-secondary p-2.5 text-muted-foreground">
                      <User className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-primary">
                          {activeEmployee.id}
                        </span>
                        <h2 className="text-base font-semibold text-foreground">
                          {activeEmployee.name}
                        </h2>
                        <SeverityBadge severity={activeEmployee.riskTier} />
                        <Badge variant="muted">{activeEmployee.clearanceLevel} Access</Badge>
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {activeEmployee.role} · {activeEmployee.department}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                        Assigned Workstation: {activeEmployee.baselineProfile.primaryWorkstation}
                      </p>
                    </div>
                  </div>
                  <div className="rounded-md border border-border bg-secondary/70 px-3.5 py-2 text-right">
                    <p className="text-[11px] font-medium text-muted-foreground">
                      Deviation Indicator
                    </p>
                    <p className="font-mono text-xl font-semibold tabular-nums text-foreground">
                      {formatScore(activeEmployee.baselineDeviationScore)}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {employeeAlerts.length} related alerts
                    </p>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-2">
                  <div className="rounded border border-border bg-secondary/50 p-2.5 text-xs">
                    <p className="text-[11px] font-semibold text-muted-foreground">
                      Normal Behavioural Baseline
                    </p>
                    <p className="mt-1 text-foreground">{activeEmployee.baselineSummary}</p>
                  </div>
                  <div className="rounded border border-border bg-secondary/50 p-2.5 text-xs">
                    <p className="text-[11px] font-semibold text-muted-foreground">
                      Contextual Assessment (Does Not Establish Intent)
                    </p>
                    <p className="mt-1 text-foreground">{activeEmployee.contextualNotes}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Summary KPIs */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <Card>
                <CardContent className="p-3">
                  <div className="flex items-center justify-between text-muted-foreground">
                    <span className="text-xs font-medium">Login Window</span>
                    <LogIn className="h-3.5 w-3.5" />
                  </div>
                  <p className="mt-1.5 font-mono text-xs font-semibold text-foreground">
                    {activeEmployee.observedMetrics.observedLoginWindow}
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    Baseline: {activeEmployee.baselineProfile.normalLoginStartHour}–
                    {activeEmployee.baselineProfile.normalLoginEndHour}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-3">
                  <div className="flex items-center justify-between text-muted-foreground">
                    <span className="text-xs font-medium">File Activity</span>
                    <FileText className="h-3.5 w-3.5" />
                  </div>
                  <p className="mt-1.5 font-mono text-base font-semibold tabular-nums text-foreground">
                    {activeEmployee.observedMetrics.avgDailyFileOps}{' '}
                    <span className="text-[11px] font-normal text-muted-foreground">ops/day</span>
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    Baseline: {activeEmployee.baselineProfile.avgDailyFileOps} ops/day
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-3">
                  <div className="flex items-center justify-between text-muted-foreground">
                    <span className="text-xs font-medium">Device Activity</span>
                    <HardDrive className="h-3.5 w-3.5" />
                  </div>
                  <p className="mt-1.5 font-mono text-base font-semibold tabular-nums text-foreground">
                    {activeEmployee.observedMetrics.weeklyUsbEvents}{' '}
                    <span className="text-[11px] font-normal text-muted-foreground">events/wk</span>
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    Baseline: {activeEmployee.baselineProfile.avgWeeklyUsbEvents} /wk
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-3">
                  <div className="flex items-center justify-between text-muted-foreground">
                    <span className="text-xs font-medium">Behavioural Deviations</span>
                    <Activity className="h-3.5 w-3.5" />
                  </div>
                  <p className="mt-1.5 font-mono text-base font-semibold tabular-nums text-foreground">
                    {employeeActivities.filter((a) => a.baselineDeviationFlag).length}{' '}
                    <span className="text-[11px] font-normal text-muted-foreground">flagged</span>
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    After-hours share: {activeEmployee.observedMetrics.afterHoursRatioPct}%
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Charts: Hourly Pattern, Historical Trend, & Activity Distribution */}
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
              <Card>
                <CardHeader>
                  <div>
                    <CardTitle className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-primary" />
                      Hourly Activity Rhythm
                    </CardTitle>
                    <CardDescription>Normal baseline vs observed hours (UTC)</CardDescription>
                  </div>
                </CardHeader>
                <CardContent className="h-[220px] pt-3">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={activeEmployee.hourlyPattern}
                      margin={{ top: 6, right: 8, left: -18, bottom: 0 }}
                    >
                      <CartesianGrid stroke="rgb(var(--border))" strokeDasharray="3 3" vertical={false} />
                      <XAxis
                        dataKey="hour"
                        tick={{ fontSize: 10, fill: 'rgb(var(--muted-foreground))' }}
                        interval={5}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fontSize: 10, fill: 'rgb(var(--muted-foreground))' }}
                        tickLine={false}
                        axisLine={false}
                      />
                      <Tooltip contentStyle={TOOLTIP_STYLE} />
                      <Legend wrapperStyle={{ fontSize: '11px' }} />
                      <Bar
                        dataKey="baselineExpected"
                        name="Baseline"
                        fill="#788B78"
                        radius={[2, 2, 0, 0]}
                        isAnimationActive={false}
                      />
                      <Bar
                        dataKey="observedCount"
                        name="Observed"
                        fill="#587A9A"
                        radius={[2, 2, 0, 0]}
                        isAnimationActive={false}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div>
                    <CardTitle className="flex items-center gap-1.5">
                      <ShieldAlert className="h-3.5 w-3.5 text-primary" />
                      14-Day Activity Trend
                    </CardTitle>
                    <CardDescription>Daily volume vs personal baseline</CardDescription>
                  </div>
                </CardHeader>
                <CardContent className="h-[220px] pt-3">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={activeEmployee.dailyTrends}
                      margin={{ top: 6, right: 10, left: -18, bottom: 0 }}
                    >
                      <CartesianGrid stroke="rgb(var(--border))" strokeDasharray="3 3" vertical={false} />
                      <XAxis
                        dataKey="date"
                        tick={{ fontSize: 10, fill: 'rgb(var(--muted-foreground))' }}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fontSize: 10, fill: 'rgb(var(--muted-foreground))' }}
                        tickLine={false}
                        axisLine={false}
                      />
                      <Tooltip contentStyle={TOOLTIP_STYLE} />
                      <Legend wrapperStyle={{ fontSize: '11px' }} />
                      <Line
                        type="monotone"
                        dataKey="baselineAvg"
                        name="Baseline"
                        stroke="#43836A"
                        strokeDasharray="4 3"
                        strokeWidth={1.75}
                        dot={false}
                        isAnimationActive={false}
                      />
                      <Line
                        type="monotone"
                        dataKey="observedTotal"
                        name="Observed"
                        stroke="#B94A48"
                        strokeWidth={2}
                        dot={{ r: 2 }}
                        isAnimationActive={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div>
                    <CardTitle>Activity Distribution</CardTitle>
                    <CardDescription>14-day events by telemetry category</CardDescription>
                  </div>
                </CardHeader>
                <CardContent className="h-[220px] pt-3">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={employeeCategoryDistribution}
                      margin={{ top: 6, right: 8, left: -18, bottom: 0 }}
                    >
                      <CartesianGrid stroke="rgb(var(--border))" strokeDasharray="3 3" vertical={false} />
                      <XAxis
                        dataKey="category"
                        tick={{ fontSize: 10, fill: 'rgb(var(--muted-foreground))' }}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fontSize: 10, fill: 'rgb(var(--muted-foreground))' }}
                        tickLine={false}
                        axisLine={false}
                      />
                      <Tooltip contentStyle={TOOLTIP_STYLE} />
                      <Bar
                        dataKey="count"
                        name="Events"
                        fill="#526B62"
                        radius={[2, 2, 0, 0]}
                        isAnimationActive={false}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            {/* Related Alerts for Employee */}
            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Related Security Alerts ({employeeAlerts.length})</CardTitle>
                  <CardDescription>Click an alert to inspect detection details</CardDescription>
                </div>
              </CardHeader>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead className="border-b border-border bg-secondary text-[11px] font-semibold text-muted-foreground">
                    <tr>
                      <th className="px-4 py-2">Alert ID</th>
                      <th className="px-4 py-2">Category &amp; Summary</th>
                      <th className="px-4 py-2">Detected</th>
                      <th className="px-4 py-2">Severity</th>
                      <th className="px-4 py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {employeeAlerts.map((alert) => (
                      <tr
                        key={alert.id}
                        onClick={() => navigate(`/threat-detection?alert=${alert.id}`)}
                        className="cursor-pointer hover:bg-secondary/55"
                      >
                        <td className="px-4 py-2 font-mono text-[11px] font-semibold text-primary whitespace-nowrap">
                          {alert.id}
                        </td>
                        <td className="px-4 py-2">
                          <div className="font-medium text-foreground">{alert.title}</div>
                          <div className="text-[11px] text-muted-foreground">{alert.category}</div>
                        </td>
                        <td className="px-4 py-2 font-mono text-[11px] text-muted-foreground whitespace-nowrap">
                          {formatUtcTimestamp(alert.detectedAt, settings.timezoneDisplay)}
                        </td>
                        <td className="px-4 py-2 whitespace-nowrap">
                          <SeverityBadge severity={alert.severity} />
                        </td>
                        <td className="px-4 py-2 whitespace-nowrap">
                          <StatusBadge status={alert.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            {/* Recent Activities & Relevant Event Timeline */}
            <Card>
              <CardHeader>
                <div>
                  <CardTitle>
                    Recent Activities &amp; Event Timeline ({employeeActivities.length} records)
                  </CardTitle>
                  <CardDescription>
                    Observed telemetry compared against typical directories:{' '}
                    <span className="font-mono">
                      {activeEmployee.baselineProfile.typicalDirectories.join(', ')}
                    </span>
                  </CardDescription>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <EvidenceTable records={employeeActivities} />
              </CardContent>
            </Card>
          </div>
        ) : null}
      </div>
    </div>
  );
}
