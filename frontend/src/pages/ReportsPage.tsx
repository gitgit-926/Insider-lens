import { useMemo, useState } from 'react';
import { Download, FileSpreadsheet, FileText, FlaskConical, Play, Printer } from 'lucide-react';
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
import { SeverityBadge } from '@/components/SeverityBadge';
import {
  DecisionSupportNotice,
  ErrorStatePanel,
  PageLoadingSkeleton,
} from '@/components/StateFeedback';
import { StatusBadge } from '@/components/StatusBadge';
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
import {
  generateReportDocument,
  triggerFileDownload,
  type ReportFormat,
  type ReportTemplateId,
} from '@/services/reportService';
import { formatScore } from '@/utils/formatters';

const REPORT_TEMPLATES: { id: ReportTemplateId; label: string; basis: string }[] = [
  {
    id: 'executive-soc-digest',
    label: 'Alert Summary Report',
    basis: 'Demonstration Data',
  },
  {
    id: 'employee-deviation-summary',
    label: 'Employee Activity Report',
    basis: 'Demonstration Data',
  },
  {
    id: 'investigation-case-dossier',
    label: 'Investigation Report',
    basis: 'Demonstration Data',
  },
  {
    id: 'ml-evaluation-template',
    label: 'Model Evaluation Report (Pending Pipeline)',
    basis: 'Unavailable',
  },
];

const TOOLTIP_STYLE = {
  backgroundColor: 'rgb(var(--popover))',
  borderColor: 'rgb(var(--border))',
  borderRadius: '4px',
  fontSize: '12px',
};

export function ReportsPage() {
  const { alerts, employees, investigations } = useWorkbench();
  const { isLoading, error, retry } = useViewState();

  const [templateId, setTemplateId] = useState<ReportTemplateId>('executive-soc-digest');
  const [format, setFormat] = useState<ReportFormat>('csv');
  const [dateFrom, setDateFrom] = useState('2025-11-01');
  const [dateTo, setDateTo] = useState('2025-11-15');
  const [generatedPreview, setGeneratedPreview] = useState<{
    filename: string;
    mimeType: string;
    content: string;
  } | null>(null);

  const scopedAlerts = useMemo(
    () =>
      alerts.filter((a) => {
        const d = a.detectedAt.slice(0, 10);
        return (!dateFrom || d >= dateFrom) && (!dateTo || d <= dateTo);
      }),
    [alerts, dateFrom, dateTo]
  );

  const scopedInvestigations = useMemo(
    () =>
      investigations.filter((i) => {
        const d = i.updatedAt.slice(0, 10);
        return (!dateFrom || d >= dateFrom) && (!dateTo || d <= dateTo);
      }),
    [investigations, dateFrom, dateTo]
  );

  const alertSummary = useMemo(
    () => ({
      Critical: scopedAlerts.filter((a) => a.severity === 'Critical').length,
      High: scopedAlerts.filter((a) => a.severity === 'High').length,
      Medium: scopedAlerts.filter((a) => a.severity === 'Medium').length,
      Low: scopedAlerts.filter((a) => a.severity === 'Low').length,
    }),
    [scopedAlerts]
  );

  const detectionTrendsByDay = useMemo(() => {
    const grouped = new Map<string, { date: string; criticalHigh: number; mediumLow: number }>();
    const sorted = [...scopedAlerts].sort(
      (a, b) => new Date(a.detectedAt).getTime() - new Date(b.detectedAt).getTime()
    );
    for (const alert of sorted) {
      const day = alert.detectedAt.slice(5, 10);
      const entry = grouped.get(day) ?? { date: day, criticalHigh: 0, mediumLow: 0 };
      if (alert.severity === 'Critical' || alert.severity === 'High') {
        entry.criticalHigh += 1;
      } else {
        entry.mediumLow += 1;
      }
      grouped.set(day, entry);
    }
    return Array.from(grouped.values());
  }, [scopedAlerts]);

  const handleGenerate = () => {
    const doc = generateReportDocument({
      templateId,
      format,
      alerts: scopedAlerts,
      employees,
      investigations: scopedInvestigations,
      generatedAtIso: new Date().toISOString(),
    });
    setGeneratedPreview(doc);
  };

  if (isLoading) return <PageLoadingSkeleton />;
  if (error) return <ErrorStatePanel message={error} onRetry={retry} />;

  return (
    <div className="space-y-4">
      <DecisionSupportNotice compact />

      {/* Report Generation Interface */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="h-4 w-4 text-primary" />
            <div>
              <CardTitle>Report Generation Interface</CardTitle>
              <CardDescription>
                Generate demonstration telemetry summaries by date range; ready for future PDF and CSV backend exports
              </CardDescription>
            </div>
          </div>
          <Badge variant="muted">Demonstration Records Only</Badge>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="md:col-span-4">
              <p className="mb-1 text-xs font-medium text-muted-foreground">Report Type</p>
              <Select
                value={templateId}
                onValueChange={(val) => setTemplateId(val as ReportTemplateId)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {REPORT_TEMPLATES.map((tpl) => (
                    <SelectItem key={tpl.id} value={tpl.id}>
                      {tpl.label} ({tpl.basis})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="md:col-span-3">
              <p className="mb-1 text-xs font-medium text-muted-foreground">Date Range</p>
              <div className="flex items-center gap-1.5">
                <Input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  aria-label="Report start date"
                  className="font-mono text-[11px]"
                />
                <span className="text-xs text-muted-foreground">to</span>
                <Input
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  aria-label="Report end date"
                  className="font-mono text-[11px]"
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <p className="mb-1 text-xs font-medium text-muted-foreground">Export Format</p>
              <Select value={format} onValueChange={(val) => setFormat(val as ReportFormat)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="csv">CSV (.csv)</SelectItem>
                  <SelectItem value="markdown">Report Summary (.md)</SelectItem>
                  <SelectItem value="json">Structured JSON (.json)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-wrap items-end gap-2 md:col-span-3">
              <Button onClick={handleGenerate} className="flex-1">
                <Play className="h-3.5 w-3.5" />
                Generate
              </Button>
              <Button
                variant="outline"
                disabled={!generatedPreview}
                onClick={() => {
                  if (generatedPreview) {
                    triggerFileDownload(
                      generatedPreview.filename,
                      generatedPreview.mimeType,
                      generatedPreview.content
                    );
                  }
                }}
                title="Download CSV / Report file"
              >
                <Download className="h-3.5 w-3.5" />
                CSV / File
              </Button>
              <Button
                variant="outline"
                onClick={() => window.print()}
                title="Print or save view as PDF"
              >
                <Printer className="h-3.5 w-3.5" />
                PDF
              </Button>
            </div>
          </div>

          {generatedPreview ? (
            <div className="rounded-md border border-border bg-secondary/45">
              <div className="flex items-center justify-between border-b border-border px-3 py-2 text-[11px]">
                <span className="font-mono font-medium text-foreground">
                  Preview: {generatedPreview.filename}
                </span>
                <span className="font-mono text-muted-foreground">
                  {generatedPreview.content.length} bytes
                </span>
              </div>
              <pre className="max-h-60 overflow-auto p-3 font-mono text-[11px] leading-relaxed text-foreground">
                {generatedPreview.content}
              </pre>
            </div>
          ) : null}
        </CardContent>
      </Card>

      {/* Alert Summary Reports, Investigation Reports, & Detection Trends */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Alert Summary Report</CardTitle>
              <CardDescription>
                {scopedAlerts.length} demonstration alerts in selected range
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {(['Critical', 'High', 'Medium', 'Low'] as const).map((sev) => (
              <div
                key={sev}
                className="flex items-center justify-between rounded border border-border bg-secondary/45 px-3 py-2"
              >
                <SeverityBadge severity={sev} />
                <span className="font-mono text-xs font-semibold tabular-nums text-foreground">
                  {alertSummary[sev]} alerts
                </span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Investigation Report</CardTitle>
              <CardDescription>
                {scopedInvestigations.length} demonstration cases in selected range
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {scopedInvestigations.map((inv) => (
              <div
                key={inv.id}
                className="flex items-center justify-between gap-2 rounded border border-border bg-secondary/45 px-3 py-2 text-xs"
              >
                <div className="min-w-0">
                  <div className="font-mono text-[11px] font-semibold text-primary">{inv.id}</div>
                  <div className="truncate text-[11px] text-muted-foreground">{inv.title}</div>
                </div>
                <StatusBadge status={inv.status} />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Alert Volume by Day</CardTitle>
              <CardDescription>Demonstration distribution across date window</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="h-[240px] pt-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={detectionTrendsByDay}
                margin={{ top: 6, right: 8, left: -18, bottom: 0 }}
              >
                <CartesianGrid stroke="rgb(var(--border))" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 10, fill: 'rgb(var(--muted-foreground))' }}
                  tickLine={false}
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
                  dataKey="criticalHigh"
                  name="Critical / High"
                  stackId="alerts"
                  fill="#B94A48"
                  isAnimationActive={false}
                />
                <Bar
                  dataKey="mediumLow"
                  name="Medium / Low"
                  stackId="alerts"
                  fill="#587A9A"
                  radius={[2, 2, 0, 0]}
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Employee Activity Report + Model Evaluation Report */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-8">
          <CardHeader>
            <div>
              <CardTitle>Employee Activity Report (Demonstration Cohort)</CardTitle>
              <CardDescription>
                Baseline vs observed daily file volume, after-hours share, and deviation score
              </CardDescription>
            </div>
          </CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="border-b border-border bg-secondary text-[11px] font-semibold text-muted-foreground">
                <tr>
                  <th className="px-4 py-2">Employee</th>
                  <th className="px-4 py-2">Department</th>
                  <th className="px-4 py-2 text-right">Baseline File/Day</th>
                  <th className="px-4 py-2 text-right">Observed File/Day</th>
                  <th className="px-4 py-2 text-right">After-Hours</th>
                  <th className="px-4 py-2 text-right">Deviation</th>
                  <th className="px-4 py-2">Risk Tier</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {employees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-secondary/50">
                    <td className="px-4 py-2 whitespace-nowrap">
                      <span className="font-mono text-[11px] font-semibold text-primary">
                        {emp.id}
                      </span>{' '}
                      <span className="text-foreground">{emp.name}</span>
                    </td>
                    <td className="px-4 py-2 text-[11px] text-muted-foreground whitespace-nowrap">
                      {emp.department}
                    </td>
                    <td className="px-4 py-2 text-right font-mono text-[11px] tabular-nums text-muted-foreground">
                      {emp.baselineProfile.avgDailyFileOps}
                    </td>
                    <td className="px-4 py-2 text-right font-mono text-[11px] tabular-nums text-foreground">
                      {emp.observedMetrics.avgDailyFileOps}
                    </td>
                    <td className="px-4 py-2 text-right font-mono text-[11px] tabular-nums">
                      {emp.observedMetrics.afterHoursRatioPct}%
                    </td>
                    <td className="px-4 py-2 text-right font-mono text-[11px] font-semibold tabular-nums">
                      {formatScore(emp.baselineDeviationScore)}
                    </td>
                    <td className="px-4 py-2 whitespace-nowrap">
                      <SeverityBadge severity={emp.riskTier} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="lg:col-span-4">
          <CardHeader>
            <div className="flex items-center gap-2">
              <FlaskConical className="h-4 w-4 text-primary" />
              <CardTitle>Model Evaluation Reports</CardTitle>
            </div>
            <Badge variant="muted">Unavailable</Badge>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="rounded-md border border-dashed border-border bg-secondary/45 p-3.5">
              <div className="flex items-center gap-2 font-semibold text-foreground">
                <FileText className="h-4 w-4 text-muted-foreground" />
                Training Pipeline Not Yet Executed
              </div>
              <p className="mt-1.5 leading-relaxed text-muted-foreground">
                Model evaluation results will be available after the training pipeline is completed
                in Google Colab. No production evaluation findings are included here.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="w-full"
              onClick={() => {
                setTemplateId('ml-evaluation-template');
                const doc = generateReportDocument({
                  templateId: 'ml-evaluation-template',
                  format: 'markdown',
                  alerts: scopedAlerts,
                  employees,
                  investigations: scopedInvestigations,
                  generatedAtIso: new Date().toISOString(),
                });
                setGeneratedPreview(doc);
              }}
            >
              Preview Evaluation Report Template
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
