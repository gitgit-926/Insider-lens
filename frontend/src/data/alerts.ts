import type { ThreatAlert } from '@/types';

export const MOCK_ALERTS: ThreatAlert[] = [
  {
    id: 'ALT-2025-0101',
    employeeId: 'EMP-1042',
    title: 'Correlated Off-Hours Schematic Archiving & USB Write Sequence',
    category: 'Temporal Sequence',
    detectedAt: '2025-11-14T02:05:00Z',
    anomalyScore: 0.92,
    baselineDeviationScore: 0.89,
    temporalCorrelationScore: 0.92,
    severity: 'Critical',
    status: 'Escalated',
    evidenceActivityIds: ['ACT-50001', 'ACT-50002', 'ACT-50003', 'ACT-50004', 'ACT-50005'],
    correlatedSequenceId: 'SEQ-01',
    explanationSummary:
      'Within a 50-minute off-hours window (01:14–02:04 UTC), EMP-1042 authenticated 7.2h outside personal baseline, compressed 42 restricted ASIC schematics (184.6 MB), mounted an unregistered Kingston USB volume, and wrote the encrypted archive to E:\\staging.',
    baselineComparisonNote:
      'Personal 30-day baseline: 08:30–18:00 UTC logon window, 34 file ops/day, 0.3 USB mounts/week. Observed: 112 file ops/day and 4 USB mounts.',
    analystGuidance:
      'Confirm with R&D manager whether emergency tape-out or lab hardware transfer was authorized outside change-control.',
  },
  {
    id: 'ALT-2025-0104',
    employeeId: 'EMP-1029',
    title: 'Service Principal Elevation Followed by Blocked Cloud Egress',
    category: 'Temporal Sequence',
    detectedAt: '2025-11-13T23:12:00Z',
    anomalyScore: 0.90,
    baselineDeviationScore: 0.84,
    temporalCorrelationScore: 0.90,
    severity: 'Critical',
    status: 'Escalated',
    evidenceActivityIds: ['ACT-50012', 'ACT-50013', 'ACT-50014'],
    correlatedSequenceId: 'SEQ-03',
    explanationSummary:
      'EMP-1029 initiated an interactive session under automated service account SVC-IAM-ROTATOR at 22:18 UTC, exported 612 service principal definitions, and attempted an HTTPS upload to an uncategorized external bucket (blocked by DLP proxy).',
    baselineComparisonNote:
      'IAM rotation tasks occur during Tuesday 14:00 UTC maintenance windows; zero prior external cloud bucket uploads observed for WS-SEC-003.',
    analystGuidance:
      'Verify whether IAM credential testing was conducted by Security Engineering or requires credential rotation containment.',
  },
  {
    id: 'ALT-2025-0102',
    employeeId: 'EMP-1067',
    title: 'Off-Cycle Vendor Payout Export Sent to External Webmail',
    category: 'Data Exfiltration Indicator',
    detectedAt: '2025-11-13T19:18:00Z',
    anomalyScore: 0.81,
    baselineDeviationScore: 0.76,
    temporalCorrelationScore: 0.81,
    severity: 'High',
    status: 'Under Review',
    evidenceActivityIds: ['ACT-50008', 'ACT-50009'],
    correlatedSequenceId: 'SEQ-02',
    explanationSummary:
      'EMP-1067 exported Q4_vendor_payout_ledger.xlsx (4,820 rows) at 18:55 UTC outside quarter-end close and transmitted the 12.4 MB workbook to an external personal webmail address 21 minutes later.',
    baselineComparisonNote:
      'External emails normally target audited corporate domains; off-hours ledger export exceeds typical mid-month Finance baseline.',
    analystGuidance:
      'Confirm recipient identity and legitimate remote accounting workflow with Finance leadership before drawing conclusions.',
  },
  {
    id: 'ALT-2025-0108',
    employeeId: 'EMP-1031',
    title: 'Unassigned Jump-Host Logon & Secret Config Read Before External Git Push',
    category: 'Temporal Sequence',
    detectedAt: '2025-11-13T21:38:00Z',
    anomalyScore: 0.74,
    baselineDeviationScore: 0.59,
    temporalCorrelationScore: 0.74,
    severity: 'High',
    status: 'Open',
    evidenceActivityIds: ['ACT-50023', 'ACT-50024', 'ACT-50025'],
    correlatedSequenceId: 'SEQ-06',
    explanationSummary:
      'First observed session on jump host WS-ENG-088 coincided with read access to prod-cluster registry-tokens.tfvars and an outbound Git push to an external personal mirror.',
    baselineComparisonNote:
      'EMP-1031 historically operates strictly from WS-ENG-031 and pushes exclusively to internal GitLab endpoints.',
    analystGuidance:
      'Check SRE on-call handover logs and inspect outbound Git diff metadata to rule out benign utility script sync.',
  },
  {
    id: 'ALT-2025-0105',
    employeeId: 'EMP-1055',
    title: 'Compensation Band Export Preceding Blocked Webmail Session',
    category: 'Bulk File Access',
    detectedAt: '2025-11-13T18:45:00Z',
    anomalyScore: 0.71,
    baselineDeviationScore: 0.64,
    temporalCorrelationScore: 0.71,
    severity: 'Medium',
    status: 'Under Review',
    evidenceActivityIds: ['ACT-50020', 'ACT-50021'],
    correlatedSequenceId: 'SEQ-05',
    explanationSummary:
      'Bulk HR compensation CSV export (940 rows) at 18:10 UTC was followed 32 minutes later by a blocked attempt to open a personal webmail compose page.',
    baselineComparisonNote:
      'Compensation band exports typically occur during March annual cycle; personal webmail visits are absent from 60-day baseline.',
    analystGuidance:
      'Clarify with HR Director whether remote executive deck preparation was underway.',
  },
  {
    id: 'ALT-2025-0106',
    employeeId: 'EMP-1042',
    title: 'Prior Unregistered USB Mount & Personal Cloud Page Visit',
    category: 'Device Anomaly',
    detectedAt: '2025-11-12T18:22:00Z',
    anomalyScore: 0.68,
    baselineDeviationScore: 0.72,
    temporalCorrelationScore: 0.66,
    severity: 'High',
    status: 'Escalated',
    evidenceActivityIds: ['ACT-50031', 'ACT-50032'],
    explanationSummary:
      'Two days prior to the Nov 14 bulk write, EMP-1042 accessed a personal cloud-sync login URL and mounted the same Kingston DataTraveler serial (KNG-8841A) for 4 minutes.',
    baselineComparisonNote:
      'Demonstrates progressive behavioural drift across multiple days preceding the critical staging event.',
    analystGuidance:
      'Correlate serial hash KNG-8841A across endpoint inventory and link to Investigation INV-2025-001.',
  },
  {
    id: 'ALT-2025-0109',
    employeeId: 'EMP-1067',
    title: 'Evening Burst of 9 External Emails with Attachments',
    category: 'External Communication',
    detectedAt: '2025-11-12T19:45:00Z',
    anomalyScore: 0.63,
    baselineDeviationScore: 0.61,
    temporalCorrelationScore: 0.58,
    severity: 'Medium',
    status: 'Under Review',
    evidenceActivityIds: ['ACT-50010'],
    explanationSummary:
      'Dispatched 9 external emails totaling 18.2 MB of attachments inside a 25-minute evening window (3.6x daily baseline volume).',
    baselineComparisonNote:
      'Daily external email baseline is 3.2 messages spread during 08:00–17:00 UTC.',
    analystGuidance:
      'Review recipient domain list in email gateway logs to separate audit partners from personal addresses.',
  },
  {
    id: 'ALT-2025-0110',
    employeeId: 'EMP-1029',
    title: 'Repeated Late-Night External Paste Service Requests',
    category: 'External Communication',
    detectedAt: '2025-11-12T22:35:00Z',
    anomalyScore: 0.56,
    baselineDeviationScore: 0.54,
    temporalCorrelationScore: 0.51,
    severity: 'Medium',
    status: 'Open',
    evidenceActivityIds: ['ACT-50015'],
    explanationSummary:
      '14 HTTP GET requests to an unauthenticated external paste mirror occurred from WS-SEC-003 at 22:30 UTC.',
    baselineComparisonNote:
      'Moderate standalone signal; significant primarily because it preceded the Nov 13 IAM dump sequence.',
    analystGuidance:
      'Inspect proxy URL paths to determine whether routine threat-intel indicator lookup occurred.',
  },
  {
    id: 'ALT-2025-0112',
    employeeId: 'EMP-1042',
    title: 'Sibling Firmware Directory Enumeration Outside Assigned Branch',
    category: 'Bulk File Access',
    detectedAt: '2025-11-13T16:45:00Z',
    anomalyScore: 0.52,
    baselineDeviationScore: 0.55,
    temporalCorrelationScore: 0.49,
    severity: 'Medium',
    status: 'Escalated',
    evidenceActivityIds: ['ACT-50006'],
    explanationSummary:
      'Enumerated 14 sibling firmware project shares inside \\\\rd-vault\\firmware-specs\\ that EMP-1042 had not accessed in the prior 90 days.',
    baselineComparisonNote:
      'Normal engineering reads remain scoped to firmware-core and build artifacts.',
    analystGuidance:
      'Cross-reference with Nov 14 archive contents inside Investigation INV-2025-001.',
  },
  {
    id: 'ALT-2025-0103',
    employeeId: 'EMP-1018',
    title: 'Off-Hours VPN Logon & 4.2 GB Production Snapshot Export',
    category: 'Access Timing Deviation',
    detectedAt: '2025-11-12T03:25:00Z',
    anomalyScore: 0.54,
    baselineDeviationScore: 0.61,
    temporalCorrelationScore: 0.48,
    severity: 'Low',
    status: 'Resolved - Benign',
    evidenceActivityIds: ['ACT-50017', 'ACT-50018', 'ACT-50019'],
    correlatedSequenceId: 'SEQ-04',
    explanationSummary:
      'Statistical baseline detected a 02:32 UTC login and 4.2 GB database snapshot. Follow-up verification confirmed target endpoint was internal DR vault under approved ticket CHG-8841.',
    baselineComparisonNote:
      'Demonstrates why temporal destination context and change-ticket lookup prevent false-positive escalation.',
    analystGuidance:
      'Resolved benign via change ticket verification CHG-8841; retained as baseline calibration example.',
  },
  {
    id: 'ALT-2025-0116',
    employeeId: 'EMP-1029',
    title: 'First Removable USB Insertion on IAM Workstation in 45 Days',
    category: 'Device Anomaly',
    detectedAt: '2025-11-10T16:22:00Z',
    anomalyScore: 0.49,
    baselineDeviationScore: 0.51,
    temporalCorrelationScore: 0.42,
    severity: 'Low',
    status: 'Under Review',
    evidenceActivityIds: ['ACT-50016'],
    explanationSummary:
      'SanDisk Ultra 32GB device mounted briefly during daytime hours on WS-SEC-003 with zero file writes logged.',
    baselineComparisonNote:
      'Baseline USB usage for EMP-1029 is 0.2/week; hardware token or diagnostic media check recommended.',
    analystGuidance:
      'Confirm whether authorized hardware security key firmware update or bootable utility was used.',
  },
  {
    id: 'ALT-2025-0113',
    employeeId: 'EMP-1055',
    title: 'Elevated External Email Attachment Size (8.4 MB Encrypted ZIP)',
    category: 'External Communication',
    detectedAt: '2025-11-11T17:58:00Z',
    anomalyScore: 0.45,
    baselineDeviationScore: 0.47,
    temporalCorrelationScore: 0.39,
    severity: 'Low',
    status: 'Under Review',
    evidenceActivityIds: ['ACT-50022'],
    explanationSummary:
      'Encrypted ZIP attachment transmitted to benefits-vendor@partner.example near end of workday.',
    baselineComparisonNote:
      'Partner domain is recognized, though encrypted archive format deviated from standard HR portal upload.',
    analystGuidance:
      'Verify routine benefits enrollment batch transfer with HR Operations lead.',
  },
  {
    id: 'ALT-2025-0114',
    employeeId: 'EMP-1031',
    title: 'Daytime Portable SSD Mount on Primary Engineering Workstation',
    category: 'Device Anomaly',
    detectedAt: '2025-11-10T15:14:00Z',
    anomalyScore: 0.38,
    baselineDeviationScore: 0.40,
    temporalCorrelationScore: 0.31,
    severity: 'Low',
    status: 'Open',
    evidenceActivityIds: ['ACT-50026'],
    explanationSummary:
      'Mounted Samsung Portable SSD T7 during standard working hours; no sensitive repository writes observed.',
    baselineComparisonNote:
      'Low standalone concern; logged as historical context alongside Nov 13 jump-host sequence.',
    analystGuidance:
      'Review device serial against IT-issued engineering hardware register.',
  },
  {
    id: 'ALT-2025-0111',
    employeeId: 'EMP-1042',
    title: 'Late-Night VPN Session Prior to Firmware Directory Activity',
    category: 'Access Timing Deviation',
    detectedAt: '2025-11-11T23:25:00Z',
    anomalyScore: 0.41,
    baselineDeviationScore: 0.44,
    temporalCorrelationScore: 0.38,
    severity: 'Low',
    status: 'Escalated',
    evidenceActivityIds: ['ACT-50007'],
    explanationSummary:
      '38-minute VPN session initiated at 23:22 UTC outside normal office presence window.',
    baselineComparisonNote:
      'Early temporal precursor preceding Nov 12–14 hardware media and archive events.',
    analystGuidance:
      'Linked as precursor telemetry inside Investigation INV-2025-001.',
  },
  {
    id: 'ALT-2025-0107',
    employeeId: 'EMP-1073',
    title: 'Evening Legal Filing Repository Reads Ahead of SEC Deadline',
    category: 'Access Timing Deviation',
    detectedAt: '2025-11-13T18:55:00Z',
    anomalyScore: 0.34,
    baselineDeviationScore: 0.36,
    temporalCorrelationScore: 0.28,
    severity: 'Low',
    status: 'Closed',
    evidenceActivityIds: ['ACT-50027', 'ACT-50028'],
    explanationSummary:
      '11 contract/filing reads between 18:40–19:30 UTC aligned with public 10-Q filing preparation week; zero external transfers.',
    baselineComparisonNote:
      'Mild schedule extension consistent with quarterly compliance cycle.',
    analystGuidance:
      'Closed; documented as seasonal legal workload variance.',
  },
  {
    id: 'ALT-2025-0115',
    employeeId: 'EMP-1018',
    title: 'Scheduled DBA Index Tuning Commit & Baseline Verification',
    category: 'Bulk File Access',
    detectedAt: '2025-11-06T13:10:00Z',
    anomalyScore: 0.19,
    baselineDeviationScore: 0.16,
    temporalCorrelationScore: 0.15,
    severity: 'Low',
    status: 'Resolved - Benign',
    evidenceActivityIds: ['ACT-50036'],
    explanationSummary:
      'Low-score baseline audit record verifying normal daytime DBA script activity.',
    baselineComparisonNote:
      'Fully within normal parameter bands for WS-OPS-007.',
    analystGuidance:
      'No analyst action required.',
  },
  {
    id: 'ALT-2025-0117',
    employeeId: 'EMP-1073',
    title: 'Brief Off-Hours Legal VPN Check-In',
    category: 'Access Timing Deviation',
    detectedAt: '2025-11-11T19:18:00Z',
    anomalyScore: 0.27,
    baselineDeviationScore: 0.29,
    temporalCorrelationScore: 0.21,
    severity: 'Low',
    status: 'Closed',
    evidenceActivityIds: ['ACT-50028'],
    explanationSummary:
      'Single 24-minute evening VPN login without downstream file exports or device events.',
    baselineComparisonNote:
      'Slight timing offset; low risk due to absence of corroborating egress indicators.',
    analystGuidance:
      'Closed as informational timing variance.',
  },
  {
    id: 'ALT-2025-0118',
    employeeId: 'EMP-1089',
    title: 'Pre-Travel Regional CRM Export (Normal Business Variance)',
    category: 'Bulk File Access',
    detectedAt: '2025-11-11T16:15:00Z',
    anomalyScore: 0.22,
    baselineDeviationScore: 0.21,
    temporalCorrelationScore: 0.18,
    severity: 'Low',
    status: 'Resolved - Benign',
    evidenceActivityIds: ['ACT-50029', 'ACT-50030'],
    explanationSummary:
      'Exported 1,150 regional account records during standard business hours prior to approved customer travel.',
    baselineComparisonNote:
      'Within typical account director operational variance.',
    analystGuidance:
      'Auto-verified against approved travel itinerary; no further action needed.',
  },
];
