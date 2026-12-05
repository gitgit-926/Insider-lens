import { useMemo, useState } from 'react';
import {
  Activity,
  AlertOctagon,
  ArrowRight,
  FolderSearch,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertDetailDrawer } from '@/components/AlertDetailDrawer';
import { CategoryIcon } from '@/components/EvidenceTable';
import { MetricCard } from '@/components/MetricCard';
import { SeverityBadge } from '@/components/SeverityBadge';
import {
  DecisionSupportNotice,
  ErrorStatePanel,
  PageLoadingSkeleton,
} from '@/components/StateFeedback';
import { StatusBadge } from '@/components/StatusBadge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useWorkbench } from '@/context/WorkbenchContext';
import { useViewState } from '@/hooks/useViewState';
import type { ActivityCategory, SeverityLevel, ThreatAlert } from '@/types';
import {
  formatScore,
  formatUtcTimestamp,
  getCategoryLabel,
  getSeverityChartColor,
} from '@/utils/formatters';

const DOUGHNUT_SEVERITIES: SeverityLevel[] = ['Critical', 'High', 'Medium', 'Low'];
const CATEGORY_LIST: ActivityCategory[] = ['logon', 'file', 'device', 'email', 'http'];

const TOOLTIP_STYLE = {
  backgroundColor: 'rgb(var(--popover))',
  borderColor: 'rgb(var(--border))',
  borderRadius: '4px',
  fontSize: '12px',
  color: 'rgb(var(--popover-foreground))',
};

export function DashboardPage() {
  const navigate = useNavigate();
  const { employees, activities, alerts, investigations, settings, getEmployeeById } = useWorkbench();
  const { isLoading, error, retry } = useViewState();
  const [selectedAlert, setSelectedAlert] = useState<ThreatAlert | null>(null);

  const metrics = useMemo(() => {
    const suspiciousActivities = activities.filter((a) => a.baselineDeviationFlag).length;
    const criticalAlerts = alerts.filter((a) => a.severity === 'Critical').length;
    const activeInvestigations = investigations.filter(
      (i) => i.status === 'Open' || i.status === 'Under Review'
    ).length;
    return {
      employeesMonitored: employees.length,
      suspiciousActivities,
      criticalAlerts,
      activeInvestigations,
    };
  }, [employees, activities, alerts, investigations]);

  // B. Employee Activity Trends (Normal vs Suspicious over 14 days)
  const employeeActivityTrends = useMemo(() => {
    if (employees.length === 0) return [];
    const days = employees[0].dailyTrends.length;
    return Array.from({ length: days }, (_, idx) => {
      let observedTotal = 0;
      let flaggedDeviations = 0;
      for (const emp of employees) {
        const pt = emp.dailyTrends[idx];
        if (pt) {
          observedTotal += pt.observedTotal;
          flaggedDeviations += pt.flaggedDeviations;
        }
      }
      return {
        date: employees[0].dailyTrends[idx].date,
        normalActivity: Math.max(0, observedTotal - flaggedDeviations),
        suspiciousActivity: flaggedDeviations,
      };
    });
  }, [employees]);

  // A. Threat Severity Distribution (Critical, High, Medium, Low)
  const severityDistribution = useMemo(() => {
    const total = alerts.length || 1;
    return DOUGHNUT_SEVERITIES.map((sev) => {
      const count = alerts.filter((a) => a.severity === sev).length;
      return {
        name: sev,
        count,
        pct: Math.round((count / total) * 100),
        color: getSeverityChartColor(sev),
      };
    });
  }, [alerts]);

  // C. Alert Trends over time
  const alertTrends = useMemo(() => {
    const dates = [
      '11-06',
      '11-07',
      '11-08',
      '11-09',
      '11-10',
      '11-11',
      '11-12',
      '11-13',
      '11-14',
    ];
    return dates.map((d) => {
      const dayAlerts = alerts.filter((a) => a.detectedAt.slice(5, 10) === d);
      return {
        date: d,
        totalAlerts: dayAlerts.length,
        criticalHigh: dayAlerts.filter((a) => a.severity === 'Critical' || a.severity === 'High')
          .length,
      };
    });
  }, [alerts]);

  // D. Activity Category Distribution
  const categoryDistribution = useMemo(() => {
    return CATEGORY_LIST.map((cat) => ({
      category: getCategoryLabel(cat).replace(' activity', ''),
      total: activities.filter((a) => a.category === cat).length,
      flagged: activities.filter((a) => a.category === cat && a.baselineDeviationFlag).length,
    }));
  }, [activities]);

  // E. Investigation Status (Open, Under Review, Resolved)
  const investigationStatusData = useMemo(() => {
    return [
      {
        status: 'Open',
        count: investigations.filter((i) => i.status === 'Open').length,
        fill: '#587A9A',
      },
      {
        status: 'Under Review',
        count: investigations.filter((i) => i.status === 'Under Review').length,
        fill: '#C18B3C',
      },
      {
        status: 'Resolved',
        count: investigations.filter((i) => i.status === 'Resolved').length,
        fill: '#43836A',
      },
    ];
  }, [investigations]);

  const recentAlerts = useMemo(
    () =>
      [...alerts]
        .sort((a, b) => new Date(b.detectedAt).getTime() - new Date(a.detectedAt).getTime())
        .slice(0, 6),
    [alerts]
  );

  const recentTimelineEvents = useMemo(
    () =>
      [...activities]
        .filter((a) => a.baselineDeviationFlag)
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
        .slice(0, 6),
    [activities]
  );

  if (isLoading) return <PageLoadingSkeleton />;
  if (error) return <ErrorStatePanel message={error} onRetry={retry} />;

  return (
    <div className="space-y-4">
      <DecisionSupportNotice compact />

      {/* Four Summary Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Employees Monitored"
          value={metrics.employeesMonitored}
          sublabel="Individual baselines tracked (demonstration)"
          icon={Users}
          tone="neutral"
          onClick={() => navigate('/employee-behaviour')}
        />
        <MetricCard
          label="Suspicious Activities"
          value={metrics.suspiciousActivities}
          sublabel={`Flagged out of ${activities.length} recorded events`}
          icon={Activity}
          tone="warning"
          onClick={() => navigate('/temporal-analysis')}
        />
        <MetricCard
          label="Critical Alerts"
          value={metrics.criticalAlerts}
          sublabel={`${alerts.filter((a) => a.severity === 'High').length} high-severity alerts queued`}
          icon={AlertOctagon}
          tone="critical"
          onClick={() => navigate('/threat-detection')}
        />
        <MetricCard
          label="Active Investigations"
          value={metrics.activeInvestigations}
          sublabel={`${investigations.filter((i) => i.status === 'Resolved').length} resolved · ${investigations.length} total`}
          icon={FolderSearch}
          tone="info"
          onClick={() => navigate('/investigations')}
        />
      </div>

      {/* Primary Charts Row: Threat Severity Doughnut + Employee Activity Trends Line */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* A. Threat Severity Distribution Doughnut */}
        <Card className="lg:col-span-4">
          <CardHeader>
            <div>
              <CardTitle>Threat Severity Distribution</CardTitle>
              <CardDescription>Proportion of alerts across severity levels</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col justify-between pt-3">
            <div className="relative h-[200px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={severityDistribution}
                    dataKey="count"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={78}
                    paddingAngle={2}
                    stroke="rgb(var(--card))"
                    strokeWidth={2}
                    isAnimationActive={false}
                  >
                    {severityDistribution.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-mono text-xl font-semibold tabular-nums text-foreground">
                  {alerts.length}
                </span>
                <span className="text-[11px] text-muted-foreground">Total Alerts</span>
              </div>
            </div>

            <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1.5 border-t border-border pt-3 text-xs">
              {severityDistribution.map((item) => (
                <div key={item.name} className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-muted-foreground">
                    <span
                      className="h-2.5 w-2.5 rounded-sm"
                      style={{ backgroundColor: item.color }}
                    />
                    {item.name}
                  </span>
                  <span className="font-mono text-[11px] font-medium tabular-nums text-foreground">
                    {item.count} ({item.pct}%)
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* B. Employee Activity Trends Line Chart */}
        <Card className="lg:col-span-8">
          <CardHeader>
            <div>
              <CardTitle>Employee Activity Trends</CardTitle>
              <CardDescription>
                Daily normal baseline-aligned events vs suspicious behavioural deviations
              </CardDescription>
            </div>
            <span className="font-mono text-[11px] text-muted-foreground">Nov 01 – Nov 14</span>
          </CardHeader>
          <CardContent className="h-[268px] pt-3">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={employeeActivityTrends}
                margin={{ top: 8, right: 16, left: 0, bottom: 8 }}
              >
                <CartesianGrid stroke="rgb(var(--border))" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: 'rgb(var(--muted-foreground))' }}
                  tickLine={false}
                  axisLine={{ stroke: 'rgb(var(--border))' }}
                />
                <YAxis
                  yAxisId="normal"
                  tick={{ fontSize: 11, fill: 'rgb(var(--muted-foreground))' }}
                  tickLine={false}
                  axisLine={false}
                  label={{
                    value: 'Normal Events',
                    angle: -90,
                    position: 'insideLeft',
                    style: { fontSize: 10, fill: 'rgb(var(--muted-foreground))' },
                  }}
                />
                <YAxis
                  yAxisId="suspicious"
                  orientation="right"
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: 'rgb(var(--muted-foreground))' }}
                  tickLine={false}
                  axisLine={false}
                  label={{
                    value: 'Suspicious',
                    angle: 90,
                    position: 'insideRight',
                    style: { fontSize: 10, fill: 'rgb(var(--muted-foreground))' },
                  }}
                />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '6px' }} />
                <Line
                  yAxisId="normal"
                  type="monotone"
                  dataKey="normalActivity"
                  name="Normal activity"
                  stroke="#43836A"
                  strokeWidth={2}
                  dot={{ r: 2.5 }}
                  isAnimationActive={false}
                />
                <Line
                  yAxisId="suspicious"
                  type="monotone"
                  dataKey="suspiciousActivity"
                  name="Suspicious activity"
                  stroke="#B94A48"
                  strokeWidth={2}
                  dot={{ r: 2.5 }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Secondary Charts Row: Alert Trends + Activity Category Distribution + Investigation Status */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* C. Alert Trends */}
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Alert Trends</CardTitle>
              <CardDescription>Daily alerts generated over the observation window</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="h-[235px] pt-3">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={alertTrends} margin={{ top: 8, right: 12, left: -12, bottom: 4 }}>
                <CartesianGrid stroke="rgb(var(--border))" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: 'rgb(var(--muted-foreground))' }}
                  tickLine={false}
                  axisLine={{ stroke: 'rgb(var(--border))' }}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: 'rgb(var(--muted-foreground))' }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Line
                  type="monotone"
                  dataKey="totalAlerts"
                  name="Total Alerts"
                  stroke="#526B62"
                  strokeWidth={2}
                  dot={{ r: 2.5 }}
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="criticalHigh"
                  name="Critical / High"
                  stroke="#B94A48"
                  strokeWidth={2}
                  dot={{ r: 2.5 }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* D. Activity Category Distribution */}
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Activity Category Distribution</CardTitle>
              <CardDescription>Monitored telemetry channels (total vs flagged)</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="h-[235px] pt-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={categoryDistribution}
                margin={{ top: 8, right: 10, left: -16, bottom: 4 }}
              >
                <CartesianGrid stroke="rgb(var(--border))" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="category"
                  tick={{ fontSize: 11, fill: 'rgb(var(--muted-foreground))' }}
                  tickLine={false}
                  axisLine={{ stroke: 'rgb(var(--border))' }}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: 'rgb(var(--muted-foreground))' }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar
                  dataKey="total"
                  name="All Activities"
                  fill="#788B78"
                  radius={[2, 2, 0, 0]}
                  isAnimationActive={false}
                />
                <Bar
                  dataKey="flagged"
                  name="Flagged"
                  fill="#C18B3C"
                  radius={[2, 2, 0, 0]}
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* E. Investigation Status Visualisation */}
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Investigation Status</CardTitle>
              <CardDescription>Open, under review, and resolved case counts</CardDescription>
            </div>
            <Link to="/investigations" className="text-xs font-medium text-primary hover:underline">
              View cases
            </Link>
          </CardHeader>
          <CardContent className="h-[235px] pt-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={investigationStatusData}
                layout="vertical"
                margin={{ top: 8, right: 20, left: 16, bottom: 4 }}
              >
                <CartesianGrid stroke="rgb(var(--border))" strokeDasharray="3 3" horizontal={false} />
                <XAxis
                  type="number"
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: 'rgb(var(--muted-foreground))' }}
                  tickLine={false}
                  axisLine={{ stroke: 'rgb(var(--border))' }}
                />
                <YAxis
                  type="category"
                  dataKey="status"
                  width={90}
                  tick={{ fontSize: 11, fill: 'rgb(var(--foreground))' }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Bar
                  dataKey="count"
                  name="Investigations"
                  barSize={22}
                  radius={[0, 2, 2, 0]}
                  isAnimationActive={false}
                >
                  {investigationStatusData.map((entry) => (
                    <Cell key={entry.status} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row: Recent Security Alerts Table + Recent Activity Timeline */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-8">
          <CardHeader>
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-primary" />
              <div>
                <CardTitle>Recent Security Alerts</CardTitle>
                <CardDescription>
                  Click an alert row to review evidence records and detection rationale
                </CardDescription>
              </div>
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link to="/threat-detection">
                All {alerts.length} alerts
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="border-b border-border bg-secondary text-[11px] font-semibold text-muted-foreground">
                <tr>
                  <th className="px-4 py-2">Alert ID</th>
                  <th className="px-4 py-2">Employee</th>
                  <th className="px-4 py-2">Category &amp; Summary</th>
                  <th className="px-4 py-2 text-right">Risk Score</th>
                  <th className="px-4 py-2">Severity</th>
                  <th className="px-4 py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {recentAlerts.map((alert) => {
                  const emp = getEmployeeById(alert.employeeId);
                  return (
                    <tr
                      key={alert.id}
                      onClick={() => setSelectedAlert(alert)}
                      className="cursor-pointer transition-colors hover:bg-secondary/60"
                    >
                      <td className="px-4 py-2.5 font-mono text-[11px] font-semibold text-primary whitespace-nowrap">
                        {alert.id}
                      </td>
                      <td className="px-4 py-2.5 whitespace-nowrap">
                        <div className="font-mono text-[11px] text-foreground">
                          {alert.employeeId}
                        </div>
                        <div className="text-[11px] text-muted-foreground">{emp?.name}</div>
                      </td>
                      <td className="px-4 py-2.5 max-w-xs">
                        <div className="truncate font-medium text-foreground">{alert.title}</div>
                        <div className="text-[11px] text-muted-foreground">{alert.category}</div>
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
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="lg:col-span-4">
          <CardHeader>
            <div>
              <CardTitle>Recent Activity Timeline</CardTitle>
              <CardDescription>Latest flagged events across monitored channels</CardDescription>
            </div>
            <Link to="/temporal-analysis" className="text-xs font-medium text-primary hover:underline">
              Correlate
            </Link>
          </CardHeader>
          <CardContent className="px-4 py-3">
            <ol className="relative space-y-3 border-l border-border pl-4">
              {recentTimelineEvents.map((evt) => {
                const emp = getEmployeeById(evt.employeeId);
                return (
                  <li key={evt.id} className="relative">
                    <span className="absolute -left-[21px] top-1.5 h-2 w-2 rounded-full border border-card bg-primary" />
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-foreground">
                        <CategoryIcon category={evt.category} />
                        {evt.id}
                      </span>
                      <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
                        {formatUtcTimestamp(evt.timestamp, settings.timezoneDisplay)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-foreground">
                      <span className="font-mono text-primary">{evt.employeeId}</span>{' '}
                      {emp ? `(${emp.name})` : ''} · {evt.action}
                    </p>
                    <p className="truncate text-[11px] text-muted-foreground">
                      {evt.deviationReason}
                    </p>
                  </li>
                );
              })}
            </ol>
          </CardContent>
        </Card>
      </div>

      <AlertDetailDrawer
        alert={selectedAlert}
        open={Boolean(selectedAlert)}
        onOpenChange={(open) => {
          if (!open) setSelectedAlert(null);
        }}
      />
    </div>
  );
}
