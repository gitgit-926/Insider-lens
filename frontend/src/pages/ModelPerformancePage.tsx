import { BarChart3, Clock, Cpu, FlaskConical, Info } from 'lucide-react';
import {
  CartesianGrid,
  LineChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from 'recharts';
import { ErrorStatePanel, PageLoadingSkeleton } from '@/components/StateFeedback';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useViewState } from '@/hooks/useViewState';
import { telemetryService } from '@/services/telemetryService';

const EMPTY_PR_AXES = [
  { recall: 0, precision: null },
  { recall: 0.25, precision: null },
  { recall: 0.5, precision: null },
  { recall: 0.75, precision: null },
  { recall: 1, precision: null },
];

export function ModelPerformancePage() {
  const { isLoading, error, retry } = useViewState();
  const evaluation = telemetryService.getModelEvaluationOverview();

  if (isLoading) return <PageLoadingSkeleton />;
  if (error) return <ErrorStatePanel message={error} onRetry={retry} />;

  return (
    <div className="space-y-4">
      {/* Status Banner */}
      <Card className="border-primary/40 bg-secondary/70">
        <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 rounded-md border border-border bg-card p-2 text-primary">
              <FlaskConical className="h-4 w-4" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-semibold text-foreground">
                  Model evaluation results will be available after the training pipeline is completed.
                </h2>
                <Badge>Planned Models Only</Badge>
              </div>
              <p className="mt-1 max-w-3xl text-xs leading-relaxed text-muted-foreground">
                No ML model training or CERT dataset evaluation has been executed yet. All metrics
                below remain marked unavailable until Google Colab experiments export validated
                evaluation results into <span className="font-mono text-foreground">ml/evaluation/</span>.
              </p>
            </div>
          </div>
          <span className="shrink-0 rounded border border-border bg-card px-2.5 py-1 font-mono text-[11px] text-muted-foreground">
            Trained models: 0
          </span>
        </CardContent>
      </Card>

      {/* Model Information Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Cpu className="h-4 w-4 text-primary" />
            <div>
              <CardTitle>Model Information &amp; Planned Pipeline</CardTitle>
              <CardDescription>
                Distinguishing planned experimental models from active production artifacts
              </CardDescription>
            </div>
          </div>
          <Badge variant="muted">Training Pending</Badge>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-3 md:grid-cols-3 text-xs">
          <div className="rounded border border-border bg-secondary/45 p-3">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-foreground">Isolation Forest Baseline</span>
              <Badge variant="muted">Planned</Badge>
            </div>
            <p className="mt-1.5 text-muted-foreground">
              Conventional unsupervised anomaly detector trained globally across aggregated CERT
              activity features to quantify baseline false-positive behaviour.
            </p>
          </div>
          <div className="rounded border border-border bg-secondary/45 p-3">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-foreground">Personalized Behavioural Baseline</span>
              <Badge variant="muted">Planned</Badge>
            </div>
            <p className="mt-1.5 text-muted-foreground">
              Employee-specific historical profile modeling normal hours, resource sets, and
              per-user deviation thresholds to reduce role-induced false positives.
            </p>
          </div>
          <div className="rounded border border-border bg-secondary/45 p-3">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-foreground">Temporal Correlation Model</span>
              <Badge variant="muted">Planned</Badge>
            </div>
            <p className="mt-1.5 text-muted-foreground">
              Bounded time-window sequence engine aggregating correlated multi-channel events and
              ranking alerts by composite risk.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Six Required Evaluation Metrics */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-xs font-semibold text-muted-foreground">
            Evaluation Metrics (Unavailable Until Training Completes)
          </h3>
          <span className="font-mono text-[11px] text-muted-foreground">
            Precision · Recall · F1 · FPR · Precision@5 · Precision@10
          </span>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {evaluation.metrics.map((metric) => (
            <Card key={metric.key}>
              <CardContent className="space-y-2 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-foreground">{metric.label}</span>
                  <Badge variant="muted">Unavailable</Badge>
                </div>
                <div className="flex items-baseline justify-between border-y border-border py-2">
                  <span className="font-mono text-lg font-semibold text-muted-foreground">
                    N/A
                  </span>
                  <span className="font-mono text-[10px] text-muted-foreground">
                    {metric.formula}
                  </span>
                </div>
                <p className="text-[11px] leading-snug text-muted-foreground">
                  {metric.socRelevance}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Confusion Matrix & Precision-Recall Curve Placeholders */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader>
            <div>
              <CardTitle>Confusion Matrix</CardTitle>
              <CardDescription>
                Awaiting evaluation on held-out CERT test split
              </CardDescription>
            </div>
            <Badge variant="muted">Unavailable</Badge>
          </CardHeader>
          <CardContent className="space-y-3 p-4">
            <div className="overflow-hidden rounded-md border border-border">
              <table className="w-full border-collapse text-center text-xs">
                <thead className="border-b border-border bg-secondary text-[11px] font-semibold text-muted-foreground">
                  <tr>
                    <th className="border-r border-border p-2.5 text-left">Actual \ Predicted</th>
                    <th className="border-r border-border p-2.5">Normal</th>
                    <th className="p-2.5">Flagged</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border font-mono">
                  <tr>
                    <td className="border-r border-border bg-secondary/50 p-3 text-left font-sans text-xs font-medium text-foreground">
                      Normal Activity
                    </td>
                    <td className="border-r border-border p-3">
                      <div className="text-sm font-semibold text-muted-foreground">--</div>
                      <div className="text-[10px] text-muted-foreground">True Negative</div>
                    </td>
                    <td className="p-3">
                      <div className="text-sm font-semibold text-muted-foreground">--</div>
                      <div className="text-[10px] text-muted-foreground">False Positive</div>
                    </td>
                  </tr>
                  <tr>
                    <td className="border-r border-border bg-secondary/50 p-3 text-left font-sans text-xs font-medium text-foreground">
                      Insider Scenario
                    </td>
                    <td className="border-r border-border p-3">
                      <div className="text-sm font-semibold text-muted-foreground">--</div>
                      <div className="text-[10px] text-muted-foreground">False Negative</div>
                    </td>
                    <td className="p-3">
                      <div className="text-sm font-semibold text-muted-foreground">--</div>
                      <div className="text-[10px] text-muted-foreground">True Positive</div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="flex items-start gap-2 rounded border border-border bg-secondary/50 p-2.5 text-[11px] text-muted-foreground">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
              <span>
                Precision@5 and Precision@10 quantify top-ranked alert quality under severe class
                imbalance alongside overall False-Positive Rate.
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Precision-Recall Curve Placeholder */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <div>
              <CardTitle>Precision-Recall Curve</CardTitle>
              <CardDescription>
                Trade-off across anomaly decision thresholds (0.00 to 1.00)
              </CardDescription>
            </div>
            <Badge variant="muted">Pending Training</Badge>
          </CardHeader>
          <CardContent className="relative h-[265px] pt-3">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={EMPTY_PR_AXES}
                margin={{ top: 8, right: 16, left: 0, bottom: 16 }}
              >
                <CartesianGrid stroke="rgb(var(--border))" strokeDasharray="3 3" />
                <XAxis
                  dataKey="recall"
                  type="number"
                  domain={[0, 1]}
                  tick={{ fontSize: 11, fill: 'rgb(var(--muted-foreground))' }}
                  label={{
                    value: 'Recall',
                    position: 'insideBottom',
                    offset: -8,
                    style: { fontSize: 11, fill: 'rgb(var(--muted-foreground))' },
                  }}
                />
                <YAxis
                  domain={[0, 1]}
                  tick={{ fontSize: 11, fill: 'rgb(var(--muted-foreground))' }}
                  label={{
                    value: 'Precision',
                    angle: -90,
                    position: 'insideLeft',
                    style: { fontSize: 11, fill: 'rgb(var(--muted-foreground))' },
                  }}
                />
              </LineChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6">
              <div className="rounded border border-border bg-card/95 px-4 py-2.5 text-center shadow-sm">
                <p className="text-xs font-medium text-foreground">
                  No Precision-Recall Curve Data Available
                </p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  Model evaluation results will be available after the training pipeline is completed.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Model Comparison */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle className="flex items-center gap-1.5">
              <BarChart3 className="h-4 w-4 text-primary" />
              Model Comparison (Planned vs Trained)
            </CardTitle>
            <CardDescription>
              All candidates remain in Planned status until offline evaluation runs complete
            </CardDescription>
          </div>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="border-b border-border bg-secondary text-[11px] font-semibold text-muted-foreground">
              <tr>
                <th className="px-4 py-2.5">Model</th>
                <th className="px-4 py-2.5">Paradigm</th>
                <th className="px-4 py-2.5 text-right">Precision</th>
                <th className="px-4 py-2.5 text-right">Recall</th>
                <th className="px-4 py-2.5 text-right">F1-Score</th>
                <th className="px-4 py-2.5 text-right">FPR</th>
                <th className="px-4 py-2.5 text-right">P@5</th>
                <th className="px-4 py-2.5 text-right">P@10</th>
                <th className="px-4 py-2.5">Model State</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {evaluation.candidates.map((model) => (
                <tr key={model.id} className="align-top hover:bg-secondary/40">
                  <td className="px-4 py-2.5">
                    <div className="font-medium text-foreground">{model.name}</div>
                    <div className="text-[11px] text-muted-foreground">{model.notes}</div>
                  </td>
                  <td className="px-4 py-2.5 text-[11px] text-muted-foreground whitespace-nowrap">
                    {model.paradigm}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-[11px] text-muted-foreground">
                    Unavailable
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-[11px] text-muted-foreground">
                    Unavailable
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-[11px] text-muted-foreground">
                    Unavailable
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-[11px] text-muted-foreground">
                    Unavailable
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-[11px] text-muted-foreground">
                    Unavailable
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-[11px] text-muted-foreground">
                    Unavailable
                  </td>
                  <td className="px-4 py-2.5 whitespace-nowrap">
                    <Badge variant="muted">Planned · Not Trained</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Evaluation History */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle className="flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-primary" />
              Evaluation History
            </CardTitle>
            <CardDescription>
              Recorded experiment runs on the CERT Insider Threat dataset
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border border-dashed border-border bg-secondary/40 px-4 py-8 text-center">
            <p className="text-xs font-semibold text-foreground">
              No evaluation runs recorded yet
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Model evaluation results will be available after the training pipeline is completed.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
