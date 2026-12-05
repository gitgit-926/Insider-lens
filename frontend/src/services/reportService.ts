import type { Employee, Investigation, ThreatAlert } from '@/types';

export type ReportTemplateId =
  | 'executive-soc-digest'
  | 'alert-evidence-register'
  | 'employee-deviation-summary'
  | 'investigation-case-dossier'
  | 'ml-evaluation-template';

export type ReportFormat = 'markdown' | 'csv' | 'json';

export interface ReportGenerationInput {
  templateId: ReportTemplateId;
  format: ReportFormat;
  alerts: ThreatAlert[];
  employees: Employee[];
  investigations: Investigation[];
  generatedAtIso: string;
}

export function generateReportDocument(input: ReportGenerationInput): {
  filename: string;
  mimeType: string;
  content: string;
} {
  const { templateId, format, alerts, employees, investigations, generatedAtIso } = input;
  const dateSlug = generatedAtIso.slice(0, 10);

  if (format === 'json') {
    const payload =
      templateId === 'ml-evaluation-template'
        ? {
            disclaimer: 'PENDING ML EVALUATION — NO FABRICATED RESEARCH FINDINGS',
            generatedAt: generatedAtIso,
            status: 'Awaiting Phase 5-8 Google Colab experiments on CERT dataset',
            plannedModels: [
              'Isolation Forest (Conventional Baseline)',
              'Personalised Employee Behavioural Baseline',
              'Temporal Activity Correlation Engine',
              'Random Forest',
              'XGBoost',
            ],
            metrics: ['precision', 'recall', 'f1_score', 'false_positive_rate', 'precision@5', 'precision@10'],
          }
        : {
            disclaimer: 'SIMULATED DEMO TELEMETRY — DECISION-SUPPORT ONLY; ANOMALY != MALICIOUS INTENT',
            generatedAt: generatedAtIso,
            templateId,
            summary: {
              employeesMonitored: employees.length,
              totalAlerts: alerts.length,
              criticalAlerts: alerts.filter((a) => a.severity === 'Critical').length,
              activeInvestigations: investigations.filter(
                (i) => i.status === 'Open' || i.status === 'Under Review'
              ).length,
            },
            alerts: templateId === 'alert-evidence-register' || templateId === 'executive-soc-digest' ? alerts : undefined,
            employees: templateId === 'employee-deviation-summary' ? employees.map((e) => ({
              id: e.id,
              name: e.name,
              department: e.department,
              role: e.role,
              baselineDeviationScore: e.baselineDeviationScore,
              riskTier: e.riskTier,
            })) : undefined,
            investigations: templateId === 'investigation-case-dossier' || templateId === 'executive-soc-digest' ? investigations : undefined,
          };

    return {
      filename: `insiderlens-${templateId}-${dateSlug}.json`,
      mimeType: 'application/json;charset=utf-8',
      content: JSON.stringify(payload, null, 2),
    };
  }

  if (format === 'csv') {
    let csv = '';
    if (templateId === 'employee-deviation-summary') {
      const header = 'employee_id,name,department,role,risk_tier,baseline_deviation_score,after_hours_pct';
      const rows = employees.map(
        (e) =>
          `${e.id},"${e.name}","${e.department}","${e.role}",${e.riskTier},${e.baselineDeviationScore.toFixed(2)},${e.observedMetrics.afterHoursRatioPct}`
      );
      csv = `# SIMULATED DEMO DATA - INSIDERLENS\n${header}\n${rows.join('\n')}`;
    } else if (templateId === 'investigation-case-dossier') {
      const header = 'investigation_id,employee_id,severity,status,assigned_analyst,alert_count,updated_at';
      const rows = investigations.map(
        (inv) =>
          `${inv.id},${inv.employeeId},${inv.severity},"${inv.status}","${inv.assignedAnalyst}",${inv.alertIds.length},${inv.updatedAt}`
      );
      csv = `# SIMULATED DEMO DATA - INSIDERLENS\n${header}\n${rows.join('\n')}`;
    } else if (templateId === 'ml-evaluation-template') {
      csv = [
        '# PENDING EVALUATION TEMPLATE - NO ML TRAINING RESULTS GENERATED YET',
        'model_name,planned_phase,precision,recall,f1_score,false_positive_rate,precision_at_5,precision_at_10,status',
        'Isolation Forest (Conventional Baseline),Phase 5,,,,,,,Pending Training',
        'Personalised Employee Baseline,Phase 6,,,,,,,Pending Training',
        'Temporal Activity Correlation,Phase 7,,,,,,,Pending Training',
        'Random Forest,Phase 8,,,,,,,Planned',
        'XGBoost,Phase 8,,,,,,,Planned',
      ].join('\n');
    } else {
      const header = 'alert_id,employee_id,category,severity,status,anomaly_score,detected_at';
      const rows = alerts.map(
        (a) =>
          `${a.id},${a.employeeId},"${a.category}",${a.severity},"${a.status}",${a.anomalyScore.toFixed(2)},${a.detectedAt}`
      );
      csv = `# SIMULATED DEMO DATA - INSIDERLENS\n${header}\n${rows.join('\n')}`;
    }

    return {
      filename: `insiderlens-${templateId}-${dateSlug}.csv`,
      mimeType: 'text/csv;charset=utf-8',
      content: csv,
    };
  }

  // Markdown preview & export
  if (templateId === 'ml-evaluation-template') {
    const content = [
      '# InsiderLens — Model Evaluation Report (Template / Pending)',
      '',
      `Generated: ${generatedAtIso}`,
      'Status: **PENDING EVALUATION — No ML training has been executed yet.**',
      '',
      '> Notice: InsiderLens does not fabricate accuracy, precision, recall, or false-positive results. Metrics below will be populated after Google Colab experiments on the CERT Insider Threat dataset in Phases 5–8.',
      '',
      '## Planned Benchmark Matrix',
      '',
      '| Model Candidate | Phase | Precision | Recall | F1-Score | FPR | P@5 | P@10 | Status |',
      '|---|---|---:|---:|---:|---:|---:|---:|---|',
      '| Isolation Forest (Baseline) | Phase 5 | Pending | Pending | Pending | Pending | Pending | Pending | Pending Training |',
      '| Personalised Employee Baseline | Phase 6 | Pending | Pending | Pending | Pending | Pending | Pending | Pending Training |',
      '| Temporal Activity Correlation | Phase 7 | Pending | Pending | Pending | Pending | Pending | Pending | Pending Training |',
      '| Random Forest (Comparison) | Phase 8 | Pending | Pending | Pending | Pending | Pending | Pending | Planned |',
      '| XGBoost (Comparison) | Phase 8 | Pending | Pending | Pending | Pending | Pending | Pending | Planned |',
    ].join('\n');

    return {
      filename: `insiderlens-${templateId}-${dateSlug}.md`,
      mimeType: 'text/markdown;charset=utf-8',
      content,
    };
  }

  const criticalCount = alerts.filter((a) => a.severity === 'Critical').length;
  const highCount = alerts.filter((a) => a.severity === 'High').length;
  const openInvestigations = investigations.filter(
    (i) => i.status === 'Open' || i.status === 'Under Review'
  );

  const lines = [
    `# InsiderLens — ${templateId.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}`,
    '',
    `Generated: ${generatedAtIso}`,
    'Data Source: **Simulated Demonstration Telemetry (No Live Backend / ML Connected)**',
    '',
    '> **Decision-Support Disclaimer:** Behavioural anomalies indicate statistical deviation from an employee baseline or temporal correlation across activities. They do NOT establish malicious intent.',
    '',
    '## Summary Counts (Demo Workspace)',
    '',
    `- Employees Monitored: ${employees.length}`,
    `- Total Demo Alerts: ${alerts.length} (Critical: ${criticalCount}, High: ${highCount})`,
    `- Active / Open Investigations: ${openInvestigations.length} of ${investigations.length}`,
    '',
    '## Key Records Included',
    '',
    ...alerts.slice(0, 8).map(
      (a) =>
        `- **${a.id}** [${a.severity}] (${a.employeeId}) — ${a.title} | Score: ${a.anomalyScore.toFixed(2)} | Status: ${a.status}`
    ),
  ];

  return {
    filename: `insiderlens-${templateId}-${dateSlug}.md`,
    mimeType: 'text/markdown;charset=utf-8',
    content: lines.join('\n'),
  };
}

export function triggerFileDownload(filename: string, mimeType: string, content: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
