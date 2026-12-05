export type SeverityLevel = 'Critical' | 'High' | 'Medium' | 'Low' | 'Informational';

export type ActivityCategory = 'logon' | 'file' | 'device' | 'email' | 'http';

export type ActivityOutcome = 'Success' | 'Flagged' | 'Blocked';

export type AlertCategory =
  | 'Temporal Sequence'
  | 'Data Exfiltration Indicator'
  | 'Device Anomaly'
  | 'Access Timing Deviation'
  | 'Bulk File Access'
  | 'External Communication';

export type AlertStatus =
  | 'Open'
  | 'Under Review'
  | 'Escalated'
  | 'Resolved - Benign'
  | 'Closed';

export type InvestigationStatus = 'Open' | 'Under Review' | 'Resolved';

export type TimeWindowOption = '1h' | '6h' | '24h' | '72h';

export interface HourlyPatternPoint {
  hour: string;
  baselineExpected: number;
  observedCount: number;
}

export interface DailyActivityTrendPoint {
  date: string;
  baselineAvg: number;
  observedTotal: number;
  flaggedDeviations: number;
  logon: number;
  file: number;
  device: number;
  email: number;
  http: number;
}

export interface EmployeeBaselineProfile {
  normalLoginStartHour: string;
  normalLoginEndHour: string;
  avgDailyLogins: number;
  avgDailyFileOps: number;
  avgWeeklyUsbEvents: number;
  avgDailyExternalEmails: number;
  primaryWorkstation: string;
  typicalDirectories: string[];
}

export interface EmployeeObservedMetrics {
  observedLoginWindow: string;
  avgDailyLogins: number;
  avgDailyFileOps: number;
  weeklyUsbEvents: number;
  avgDailyExternalEmails: number;
  afterHoursRatioPct: number;
  sensitiveDirectoryTouches: number;
}

export interface Employee {
  id: string;
  name: string;
  email: string;
  department: string;
  role: string;
  manager: string;
  location: string;
  clearanceLevel: 'Standard' | 'Elevated' | 'Privileged';
  tenureMonths: number;
  baselineDeviationScore: number;
  riskTier: SeverityLevel;
  lastActivityAt: string;
  baselineSummary: string;
  contextualNotes: string;
  baselineProfile: EmployeeBaselineProfile;
  observedMetrics: EmployeeObservedMetrics;
  hourlyPattern: HourlyPatternPoint[];
  dailyTrends: DailyActivityTrendPoint[];
}

export interface ActivityRecord {
  id: string;
  employeeId: string;
  timestamp: string;
  category: ActivityCategory;
  action: string;
  workstation: string;
  resource: string;
  outcome: ActivityOutcome;
  isAfterHours: boolean;
  baselineDeviationFlag: boolean;
  deviationReason: string;
  individualScore: number;
  metadata: Record<string, string | number>;
}

export interface EvidenceRecord {
  activityId: string;
  timestamp: string;
  category: ActivityCategory;
  action: string;
  workstation: string;
  resource: string;
  baselineComparison: string;
  individualScore: number;
}

export interface ThreatAlert {
  id: string;
  employeeId: string;
  title: string;
  category: AlertCategory;
  detectedAt: string;
  anomalyScore: number;
  baselineDeviationScore: number;
  temporalCorrelationScore: number;
  severity: SeverityLevel;
  status: AlertStatus;
  evidenceActivityIds: string[];
  correlatedSequenceId?: string;
  explanationSummary: string;
  baselineComparisonNote: string;
  analystGuidance: string;
}

export interface CorrelatedSequenceEvent {
  activityId: string;
  stepOrder: number;
  deltaFromPrevious: string;
  individualRiskContribution: string;
  correlationRole: string;
}

export interface TemporalSequence {
  id: string;
  employeeId: string;
  title: string;
  windowLabel: TimeWindowOption;
  windowDurationMinutes: number;
  startTime: string;
  endTime: string;
  combinedCorrelationScore: number;
  maxIndividualScore: number;
  severity: SeverityLevel;
  associatedAlertId?: string;
  isBenignVerified: boolean;
  sequenceInterpretation: string;
  events: CorrelatedSequenceEvent[];
}

export interface InvestigationTimelineEntry {
  id: string;
  timestamp: string;
  actor: string;
  actionType: 'Alert Linked' | 'Context Requested' | 'Evidence Verified' | 'Status Updated' | 'Analyst Note';
  summary: string;
}

export interface Investigation {
  id: string;
  title: string;
  employeeId: string;
  alertIds: string[];
  supportingEvidenceIds: string[];
  severity: SeverityLevel;
  status: InvestigationStatus;
  assignedAnalyst: string;
  createdAt: string;
  updatedAt: string;
  hypothesis: string;
  contextualAssessment: string;
  resolutionNotes: string;
  timeline: InvestigationTimelineEntry[];
}

export interface EvaluationMetricDefinition {
  key: 'precision' | 'recall' | 'f1' | 'fpr' | 'precisionAt5' | 'precisionAt10';
  label: string;
  formula: string;
  socRelevance: string;
  value: number | null;
  status: 'Pending Training';
}

export interface ModelCandidateSpec {
  id: string;
  name: string;
  paradigm: 'Unsupervised Baseline' | 'Behavioural Baseline' | 'Temporal Sequence' | 'Supervised Benchmark';
  plannedPhase: string;
  status: 'Planned' | 'Pending Training';
  precision: number | null;
  recall: number | null;
  f1Score: number | null;
  falsePositiveRate: number | null;
  precisionAt5: number | null;
  precisionAt10: number | null;
  notes: string;
}

export interface ModelEvaluationRun {
  runId: string;
  timestamp: string;
  datasetSplit: string;
  modelName: string;
  status: 'Pending';
}

export interface ReportSummaryCard {
  id: string;
  title: string;
  category: 'Telemetry' | 'Investigations' | 'Behavioural' | 'ML Evaluation';
  description: string;
  dataBasis: 'Simulated Demo Telemetry' | 'Pending Phase 8';
  lastUpdated: string;
}

export interface AppSettingsState {
  theme: 'dark' | 'light';
  compactTables: boolean;
  timezoneDisplay: 'UTC' | 'Local';
  simulatedLoadingPreview: boolean;
  simulatedErrorPreview: boolean;
  notifications: {
    criticalImmediate: boolean;
    highThresholdDigest: boolean;
    temporalSequenceEscalation: boolean;
    investigationAssignment: boolean;
  };
  security: {
    sessionTimeoutMinutes: number;
    requireReasonOnDismiss: boolean;
    strictEvidenceAuditLog: boolean;
  };
  dataset: {
    targetCorpus: 'CERT r4.2' | 'CERT r5.2' | 'CERT r6.2';
    windowGranularity: 'Hourly + Daily + Sequence';
  };
}
