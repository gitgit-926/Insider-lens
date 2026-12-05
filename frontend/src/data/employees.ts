import type { DailyActivityTrendPoint, Employee, HourlyPatternPoint } from '@/types';

function buildHourlyCurve(
  startHour: number,
  endHour: number,
  peakCount: number,
  afterHoursSpikes: Record<number, number> = {},
  dayShiftMultiplier = 1
): HourlyPatternPoint[] {
  return Array.from({ length: 24 }, (_, hour) => {
    const inNormalWindow = hour >= startHour && hour <= endHour;
    const mid = (startHour + endHour) / 2;
    const dist = Math.abs(hour - mid);
    const baseline = inNormalWindow
      ? Math.max(2, Math.round(peakCount * Math.exp(-(dist * dist) / 18)))
      : hour === startHour - 1 || hour === endHour + 1
        ? 2
        : 0;
    const observedBase = inNormalWindow ? Math.round(baseline * dayShiftMultiplier) : baseline;
    const observed = observedBase + (afterHoursSpikes[hour] ?? 0);
    return {
      hour: `${String(hour).padStart(2, '0')}:00`,
      baselineExpected: baseline,
      observedCount: observed,
    };
  });
}

function buildDailyTrends(
  baselineAvg: number,
  spikeDays: Record<number, { extra: number; flagged: number; fileBoost?: number; deviceBoost?: number; emailBoost?: number; httpBoost?: number }>
): DailyActivityTrendPoint[] {
  const dates = [
    '2025-11-01', '2025-11-02', '2025-11-03', '2025-11-04', '2025-11-05',
    '2025-11-06', '2025-11-07', '2025-11-08', '2025-11-09', '2025-11-10',
    '2025-11-11', '2025-11-12', '2025-11-13', '2025-11-14',
  ];

  return dates.map((date, idx) => {
    const isWeekend = idx === 0 || idx === 1 || idx === 7 || idx === 8;
    const expected = isWeekend ? Math.max(4, Math.round(baselineAvg * 0.14)) : baselineAvg;
    const spike = spikeDays[idx];
    const logon = isWeekend ? (spike ? 3 : 1) : Math.round(expected * 0.14);
    const file = Math.round(expected * 0.45) + (spike?.fileBoost ?? 0);
    const device = (isWeekend ? 0 : 1) + (spike?.deviceBoost ?? 0);
    const email = Math.round(expected * 0.22) + (spike?.emailBoost ?? 0);
    const http = Math.round(expected * 0.19) + (spike?.httpBoost ?? 0);
    const observedTotal = logon + file + device + email + http + (spike?.extra ?? 0);

    return {
      date: date.slice(5),
      baselineAvg: expected,
      observedTotal,
      flaggedDeviations: spike?.flagged ?? 0,
      logon,
      file,
      device,
      email,
      http,
    };
  });
}

export const MOCK_EMPLOYEES: Employee[] = [
  {
    id: 'EMP-1042',
    name: 'Marcus Vance',
    email: 'm.vance@enterprise.internal',
    department: 'R&D Engineering',
    role: 'Senior Firmware Architect',
    manager: 'Dr. Ingrid Solberg',
    location: 'Boston Lab · Building 4',
    clearanceLevel: 'Privileged',
    tenureMonths: 54,
    baselineDeviationScore: 0.89,
    riskTier: 'Critical',
    lastActivityAt: '2025-11-14T02:04:00Z',
    baselineSummary:
      'Consistent 08:30–18:00 UTC workstation rhythm; minimal removable media usage (avg 0.3/wk); predictable source-tree access.',
    contextualNotes:
      'No active hardware-release change ticket filed for 01:00–02:30 UTC schematic archive staging. Requires manager verification.',
    baselineProfile: {
      normalLoginStartHour: '08:30 UTC',
      normalLoginEndHour: '18:00 UTC',
      avgDailyLogins: 3,
      avgDailyFileOps: 34,
      avgWeeklyUsbEvents: 0.3,
      avgDailyExternalEmails: 1.4,
      primaryWorkstation: 'WS-RD-019',
      typicalDirectories: ['\\\\repo\\firmware-core', '\\\\build\\artifacts\\v3'],
    },
    observedMetrics: {
      observedLoginWindow: '01:14–18:40 UTC',
      avgDailyLogins: 5,
      avgDailyFileOps: 112,
      weeklyUsbEvents: 4,
      avgDailyExternalEmails: 2.1,
      afterHoursRatioPct: 38,
      sensitiveDirectoryTouches: 47,
    },
    hourlyPattern: buildHourlyCurve(8, 18, 22, { 1: 19, 2: 24, 23: 7 }, 1.15),
    dailyTrends: buildDailyTrends(62, {
      10: { extra: 22, flagged: 2, fileBoost: 24, deviceBoost: 1 },
      12: { extra: 45, flagged: 4, fileBoost: 56, deviceBoost: 2 },
      13: { extra: 58, flagged: 6, fileBoost: 68, deviceBoost: 3 },
    }),
  },
  {
    id: 'EMP-1029',
    name: 'Daniel Okafor',
    email: 'd.okafor@enterprise.internal',
    department: 'Security Engineering',
    role: 'IAM Systems Administrator',
    manager: 'Claire Donovan',
    location: 'Austin SOC · Floor 3',
    clearanceLevel: 'Privileged',
    tenureMonths: 39,
    baselineDeviationScore: 0.84,
    riskTier: 'Critical',
    lastActivityAt: '2025-11-13T23:52:00Z',
    baselineSummary:
      'Weekday 09:00–17:30 UTC administration window; privileged reads normally bounded to scheduled IAM rotation windows.',
    contextualNotes:
      'Credential audit script execution followed by external cloud storage upload outside change window; ticket verification open.',
    baselineProfile: {
      normalLoginStartHour: '09:00 UTC',
      normalLoginEndHour: '17:30 UTC',
      avgDailyLogins: 4,
      avgDailyFileOps: 28,
      avgWeeklyUsbEvents: 0.2,
      avgDailyExternalEmails: 0.8,
      primaryWorkstation: 'WS-SEC-003',
      typicalDirectories: ['\\\\iam-logs\\audit', '\\\\sec-tools\\playbooks'],
    },
    observedMetrics: {
      observedLoginWindow: '09:05–23:55 UTC',
      avgDailyLogins: 7,
      avgDailyFileOps: 69,
      weeklyUsbEvents: 1,
      avgDailyExternalEmails: 1.2,
      afterHoursRatioPct: 31,
      sensitiveDirectoryTouches: 29,
    },
    hourlyPattern: buildHourlyCurve(9, 17, 19, { 22: 14, 23: 18 }, 1.1),
    dailyTrends: buildDailyTrends(54, {
      9: { extra: 18, flagged: 2, httpBoost: 14 },
      11: { extra: 34, flagged: 3, fileBoost: 26, httpBoost: 19 },
      12: { extra: 49, flagged: 5, fileBoost: 31, httpBoost: 24 },
    }),
  },
  {
    id: 'EMP-1067',
    name: 'Elena Rostova',
    email: 'e.rostova@enterprise.internal',
    department: 'Finance & Treasury',
    role: 'Senior Financial Controller',
    manager: 'Henrik Lind',
    location: 'New York HQ · Floor 11',
    clearanceLevel: 'Elevated',
    tenureMonths: 62,
    baselineDeviationScore: 0.76,
    riskTier: 'High',
    lastActivityAt: '2025-11-14T08:42:00Z',
    baselineSummary:
      'High-volume ledger activity strictly concentrated around month-end close; external mail typically limited to external auditors.',
    contextualNotes:
      'Mid-month ledger & vendor payout archive exported and dispatched to non-whitelisted external domain. Finance VP contacted.',
    baselineProfile: {
      normalLoginStartHour: '08:00 UTC',
      normalLoginEndHour: '17:00 UTC',
      avgDailyLogins: 2,
      avgDailyFileOps: 41,
      avgWeeklyUsbEvents: 0.1,
      avgDailyExternalEmails: 3.2,
      primaryWorkstation: 'WS-FIN-024',
      typicalDirectories: ['\\\\finance\\gl-close', '\\\\finance\\ap-reconciliation'],
    },
    observedMetrics: {
      observedLoginWindow: '07:45–20:15 UTC',
      avgDailyLogins: 3,
      avgDailyFileOps: 88,
      weeklyUsbEvents: 0,
      avgDailyExternalEmails: 11.4,
      afterHoursRatioPct: 19,
      sensitiveDirectoryTouches: 22,
    },
    hourlyPattern: buildHourlyCurve(8, 17, 25, { 19: 11, 20: 9 }, 1.25),
    dailyTrends: buildDailyTrends(70, {
      8: { extra: 14, flagged: 1, emailBoost: 9 },
      11: { extra: 38, flagged: 3, fileBoost: 30, emailBoost: 18 },
      13: { extra: 29, flagged: 3, fileBoost: 22, emailBoost: 14 },
    }),
  },
  {
    id: 'EMP-1055',
    name: 'Hannah Lindqvist',
    email: 'h.lindqvist@enterprise.internal',
    department: 'Human Resources',
    role: 'HR Operations Partner',
    manager: 'Miriam Patel',
    location: 'Chicago Office · Floor 6',
    clearanceLevel: 'Elevated',
    tenureMonths: 27,
    baselineDeviationScore: 0.64,
    riskTier: 'Medium',
    lastActivityAt: '2025-11-13T19:18:00Z',
    baselineSummary:
      'Regular 08:30–17:00 UTC HRIS access; rarely downloads bulk compensation exports outside annual review cycle.',
    contextualNotes:
      'Observed bulk compensation CSV retrieval followed by webmail upload probe; could reflect remote onboarding packet prep—under review.',
    baselineProfile: {
      normalLoginStartHour: '08:30 UTC',
      normalLoginEndHour: '17:00 UTC',
      avgDailyLogins: 2,
      avgDailyFileOps: 22,
      avgWeeklyUsbEvents: 0,
      avgDailyExternalEmails: 2.5,
      primaryWorkstation: 'WS-HR-012',
      typicalDirectories: ['\\\\hr-vault\\onboarding', '\\\\hr-vault\\policies'],
    },
    observedMetrics: {
      observedLoginWindow: '08:25–19:30 UTC',
      avgDailyLogins: 3,
      avgDailyFileOps: 46,
      weeklyUsbEvents: 0,
      avgDailyExternalEmails: 4.8,
      afterHoursRatioPct: 14,
      sensitiveDirectoryTouches: 11,
    },
    hourlyPattern: buildHourlyCurve(8, 17, 16, { 18: 8, 19: 6 }, 1.15),
    dailyTrends: buildDailyTrends(44, {
      10: { extra: 15, flagged: 2, fileBoost: 14, httpBoost: 6 },
      12: { extra: 21, flagged: 2, fileBoost: 18, httpBoost: 9 },
    }),
  },
  {
    id: 'EMP-1031',
    name: 'Sophia Morales',
    email: 's.morales@enterprise.internal',
    department: 'Cloud Platform',
    role: 'Site Reliability Engineer',
    manager: 'Tariq Mahmood',
    location: 'Seattle Hub · Floor 8',
    clearanceLevel: 'Privileged',
    tenureMonths: 31,
    baselineDeviationScore: 0.59,
    riskTier: 'Medium',
    lastActivityAt: '2025-11-13T21:40:00Z',
    baselineSummary:
      'Flexible 10:00–19:00 UTC schedule with occasional on-call SSH/HTTPS traffic from registered workstation.',
    contextualNotes:
      'Cross-workstation logon from unassigned jump host WS-ENG-088 preceded container registry key reads. Awaiting on-call schedule confirmation.',
    baselineProfile: {
      normalLoginStartHour: '10:00 UTC',
      normalLoginEndHour: '19:00 UTC',
      avgDailyLogins: 4,
      avgDailyFileOps: 36,
      avgWeeklyUsbEvents: 0.4,
      avgDailyExternalEmails: 0.9,
      primaryWorkstation: 'WS-ENG-031',
      typicalDirectories: ['\\\\infra\\terraform', '\\\\infra\\helm-charts'],
    },
    observedMetrics: {
      observedLoginWindow: '09:40–21:45 UTC',
      avgDailyLogins: 6,
      avgDailyFileOps: 54,
      weeklyUsbEvents: 1,
      avgDailyExternalEmails: 1.1,
      afterHoursRatioPct: 17,
      sensitiveDirectoryTouches: 9,
    },
    hourlyPattern: buildHourlyCurve(10, 19, 20, { 21: 9 }, 1.1),
    dailyTrends: buildDailyTrends(58, {
      9: { extra: 12, flagged: 1, fileBoost: 11 },
      12: { extra: 24, flagged: 2, fileBoost: 16, httpBoost: 8 },
    }),
  },
  {
    id: 'EMP-1018',
    name: 'Priya Nair',
    email: 'p.nair@enterprise.internal',
    department: 'IT Infrastructure',
    role: 'Database Reliability Engineer',
    manager: 'Tariq Mahmood',
    location: 'Austin SOC · Floor 2',
    clearanceLevel: 'Privileged',
    tenureMonths: 48,
    baselineDeviationScore: 0.52,
    riskTier: 'Medium',
    lastActivityAt: '2025-11-12T04:15:00Z',
    baselineSummary:
      'Predictable daytime database operations; periodic off-hours maintenance bursts correspond to approved change tickets.',
    contextualNotes:
      'VERIFIED BENIGN: 02:30 UTC schema backup and transfer correlated with approved maintenance ticket CHG-8841.',
    baselineProfile: {
      normalLoginStartHour: '08:00 UTC',
      normalLoginEndHour: '17:00 UTC',
      avgDailyLogins: 3,
      avgDailyFileOps: 30,
      avgWeeklyUsbEvents: 0,
      avgDailyExternalEmails: 0.5,
      primaryWorkstation: 'WS-OPS-007',
      typicalDirectories: ['\\\\db-ops\\backups', '\\\\db-ops\\migrations'],
    },
    observedMetrics: {
      observedLoginWindow: '02:15–17:15 UTC',
      avgDailyLogins: 4,
      avgDailyFileOps: 52,
      weeklyUsbEvents: 0,
      avgDailyExternalEmails: 0.4,
      afterHoursRatioPct: 22,
      sensitiveDirectoryTouches: 14,
    },
    hourlyPattern: buildHourlyCurve(8, 17, 18, { 2: 14, 3: 16 }, 1.0),
    dailyTrends: buildDailyTrends(48, {
      11: { extra: 34, flagged: 2, fileBoost: 28 },
    }),
  },
  {
    id: 'EMP-1073',
    name: 'Kevin Takahashi',
    email: 'k.takahashi@enterprise.internal',
    department: 'Legal & Compliance',
    role: 'Corporate Counsel',
    manager: 'Evelyn Vance-Cho',
    location: 'New York HQ · Floor 14',
    clearanceLevel: 'Elevated',
    tenureMonths: 44,
    baselineDeviationScore: 0.34,
    riskTier: 'Low',
    lastActivityAt: '2025-11-13T18:50:00Z',
    baselineSummary:
      'Moderate document repository volume; occasional late-evening reading ahead of regulatory deadlines.',
    contextualNotes:
      'Mild timing shift prior to quarterly SEC compliance filing; no external transfers or removable device events observed.',
    baselineProfile: {
      normalLoginStartHour: '08:30 UTC',
      normalLoginEndHour: '18:00 UTC',
      avgDailyLogins: 2,
      avgDailyFileOps: 19,
      avgWeeklyUsbEvents: 0,
      avgDailyExternalEmails: 4.1,
      primaryWorkstation: 'WS-LGL-008',
      typicalDirectories: ['\\\\legal\\contracts', '\\\\legal\\filings'],
    },
    observedMetrics: {
      observedLoginWindow: '08:40–19:30 UTC',
      avgDailyLogins: 2,
      avgDailyFileOps: 26,
      weeklyUsbEvents: 0,
      avgDailyExternalEmails: 4.3,
      afterHoursRatioPct: 8,
      sensitiveDirectoryTouches: 4,
    },
    hourlyPattern: buildHourlyCurve(9, 18, 15, { 19: 5 }, 1.05),
    dailyTrends: buildDailyTrends(36, {
      12: { extra: 9, flagged: 1, fileBoost: 7 },
    }),
  },
  {
    id: 'EMP-1089',
    name: 'Robert Alverez',
    email: 'r.alverez@enterprise.internal',
    department: 'Sales Operations',
    role: 'Regional Account Director',
    manager: 'Sandra Klein',
    location: 'Denver Office · Floor 4',
    clearanceLevel: 'Standard',
    tenureMonths: 21,
    baselineDeviationScore: 0.21,
    riskTier: 'Low',
    lastActivityAt: '2025-11-14T11:20:00Z',
    baselineSummary:
      'High external email volume consistent with client account role; low internal file-share footprint.',
    contextualNotes:
      'Minor CRM contact export prior to verified regional travel schedule; closed as normal business variance.',
    baselineProfile: {
      normalLoginStartHour: '07:30 UTC',
      normalLoginEndHour: '16:30 UTC',
      avgDailyLogins: 2,
      avgDailyFileOps: 12,
      avgWeeklyUsbEvents: 0.2,
      avgDailyExternalEmails: 18.5,
      primaryWorkstation: 'WS-SLS-041',
      typicalDirectories: ['\\\\sales\\proposals', '\\\\sales\\crm-exports'],
    },
    observedMetrics: {
      observedLoginWindow: '07:35–17:00 UTC',
      avgDailyLogins: 2,
      avgDailyFileOps: 15,
      weeklyUsbEvents: 0,
      avgDailyExternalEmails: 19.8,
      afterHoursRatioPct: 4,
      sensitiveDirectoryTouches: 1,
    },
    hourlyPattern: buildHourlyCurve(8, 16, 17, {}, 1.02),
    dailyTrends: buildDailyTrends(42, {
      10: { extra: 5, flagged: 1, fileBoost: 4 },
    }),
  },
];
