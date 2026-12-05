import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { ActivityCategory, AlertStatus, InvestigationStatus, SeverityLevel } from '@/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatUtcTimestamp(iso: string, mode: 'UTC' | 'Local' = 'UTC'): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;

  if (mode === 'Local') {
    return date.toLocaleString('en-GB', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  }

  const yyyy = date.getUTCFullYear();
  const mm = String(date.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(date.getUTCDate()).padStart(2, '0');
  const hh = String(date.getUTCHours()).padStart(2, '0');
  const min = String(date.getUTCMinutes()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd} ${hh}:${min} UTC`;
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toISOString().slice(0, 10);
}

export function formatScore(score: number): string {
  return score.toFixed(2);
}

export const SEVERITY_ORDER: Record<SeverityLevel, number> = {
  Critical: 5,
  High: 4,
  Medium: 3,
  Low: 2,
  Informational: 1,
};

export function getSeverityBadgeClasses(severity: SeverityLevel): string {
  switch (severity) {
    case 'Critical':
      return 'bg-status-critical/10 text-status-critical border-status-critical/35';
    case 'High':
      return 'bg-status-warning/12 text-status-warning border-status-warning/35';
    case 'Medium':
      return 'bg-status-info/12 text-status-info border-status-info/35';
    case 'Low':
      return 'bg-status-success/10 text-status-success border-status-success/30';
    case 'Informational':
      return 'bg-secondary text-muted-foreground border-border';
  }
}

export function getSeverityDotClass(severity: SeverityLevel): string {
  switch (severity) {
    case 'Critical':
      return 'bg-status-critical';
    case 'High':
      return 'bg-status-warning';
    case 'Medium':
      return 'bg-status-info';
    case 'Low':
      return 'bg-status-success';
    case 'Informational':
      return 'bg-muted-foreground';
  }
}

/**
 * Restrained enterprise severity palette aligned with Section 3 tokens:
 * Critical (#B94A48), High/Warning (#C18B3C), Medium/Info (#587A9A), Low (#788B78)
 */
export function getSeverityChartColor(severity: SeverityLevel): string {
  switch (severity) {
    case 'Critical':
      return '#B94A48';
    case 'High':
      return '#C18B3C';
    case 'Medium':
      return '#587A9A';
    case 'Low':
      return '#788B78';
    case 'Informational':
      return '#9CA3AF';
  }
}

export function getStatusBadgeClasses(status: AlertStatus | InvestigationStatus): string {
  switch (status) {
    case 'Open':
      return 'bg-status-info/12 text-status-info border-status-info/30';
    case 'Under Review':
      return 'bg-status-warning/12 text-status-warning border-status-warning/35';
    case 'Escalated':
      return 'bg-status-critical/10 text-status-critical border-status-critical/35';
    case 'Resolved - Benign':
    case 'Resolved':
      return 'bg-status-success/12 text-status-success border-status-success/30';
    case 'Closed':
      return 'bg-secondary text-muted-foreground border-border';
  }
}

export function getCategoryLabel(category: ActivityCategory): string {
  switch (category) {
    case 'logon':
      return 'Logon activity';
    case 'file':
      return 'File activity';
    case 'device':
      return 'Device activity';
    case 'email':
      return 'Email activity';
    case 'http':
      return 'Web activity';
  }
}
