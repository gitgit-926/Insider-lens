import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { telemetryService } from '@/services/telemetryService';
import type {
  ActivityRecord,
  AlertStatus,
  AppSettingsState,
  Employee,
  Investigation,
  InvestigationStatus,
  TemporalSequence,
  ThreatAlert,
} from '@/types';

const DEFAULT_SETTINGS: AppSettingsState = {
  theme: 'light',
  compactTables: true,
  timezoneDisplay: 'UTC',
  simulatedLoadingPreview: false,
  simulatedErrorPreview: false,
  notifications: {
    criticalImmediate: true,
    highThresholdDigest: true,
    temporalSequenceEscalation: true,
    investigationAssignment: true,
  },
  security: {
    sessionTimeoutMinutes: 30,
    requireReasonOnDismiss: true,
    strictEvidenceAuditLog: true,
  },
  dataset: {
    targetCorpus: 'CERT r4.2',
    windowGranularity: 'Hourly + Daily + Sequence',
  },
};

interface WorkbenchContextValue {
  employees: Employee[];
  activities: ActivityRecord[];
  alerts: ThreatAlert[];
  temporalSequences: TemporalSequence[];
  investigations: Investigation[];
  settings: AppSettingsState;
  updateSettings: (updater: (prev: AppSettingsState) => AppSettingsState) => void;
  toggleTheme: () => void;
  updateAlertStatus: (alertId: string, status: AlertStatus) => void;
  updateInvestigationStatus: (investigationId: string, status: InvestigationStatus) => void;
  updateInvestigationResolutionNotes: (investigationId: string, notes: string) => void;
  addInvestigationNote: (investigationId: string, note: string) => void;
  resetSessionEdits: () => void;
  getEmployeeById: (id: string) => Employee | undefined;
  getActivityById: (id: string) => ActivityRecord | undefined;
  getAlertById: (id: string) => ThreatAlert | undefined;
  getSequenceById: (id: string) => TemporalSequence | undefined;
  getInvestigationByAlertId: (alertId: string) => Investigation | undefined;
}

const WorkbenchContext = createContext<WorkbenchContextValue | null>(null);

export function WorkbenchProvider({ children }: { children: React.ReactNode }) {
  const initial = useMemo(() => telemetryService.getInitialSnapshot(), []);

  const [employees] = useState<Employee[]>(initial.employees);
  const [activities] = useState<ActivityRecord[]>(initial.activities);
  const [alerts, setAlerts] = useState<ThreatAlert[]>(initial.alerts);
  const [temporalSequences] = useState<TemporalSequence[]>(initial.temporalSequences);
  const [investigations, setInvestigations] = useState<Investigation[]>(initial.investigations);
  const [settings, setSettings] = useState<AppSettingsState>(DEFAULT_SETTINGS);

  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme]);

  const updateSettings = useCallback((updater: (prev: AppSettingsState) => AppSettingsState) => {
    setSettings((prev) => updater(prev));
  }, []);

  const toggleTheme = useCallback(() => {
    setSettings((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  const updateAlertStatus = useCallback((alertId: string, status: AlertStatus) => {
    setAlerts((prev) => prev.map((a) => (a.id === alertId ? { ...a, status } : a)));
  }, []);

  const updateInvestigationStatus = useCallback(
    (investigationId: string, status: InvestigationStatus) => {
      const nowIso = new Date().toISOString();
      setInvestigations((prev) =>
        prev.map((inv) =>
          inv.id === investigationId
            ? {
                ...inv,
                status,
                updatedAt: nowIso,
                timeline: [
                  ...inv.timeline,
                  {
                    id: `TL-${Date.now()}`,
                    timestamp: nowIso,
                    actor: 'Assigned Security Analyst',
                    actionType: 'Status Updated',
                    summary: `Investigation status updated to "${status}".`,
                  },
                ],
              }
            : inv
        )
      );
    },
    []
  );

  const updateInvestigationResolutionNotes = useCallback(
    (investigationId: string, notes: string) => {
      const nowIso = new Date().toISOString();
      setInvestigations((prev) =>
        prev.map((inv) =>
          inv.id === investigationId
            ? { ...inv, resolutionNotes: notes, updatedAt: nowIso }
            : inv
        )
      );
    },
    []
  );

  const addInvestigationNote = useCallback((investigationId: string, note: string) => {
    const trimmed = note.trim();
    if (!trimmed) return;
    const nowIso = new Date().toISOString();
    setInvestigations((prev) =>
      prev.map((inv) =>
        inv.id === investigationId
          ? {
              ...inv,
              updatedAt: nowIso,
              timeline: [
                ...inv.timeline,
                {
                  id: `TL-${Date.now()}`,
                  timestamp: nowIso,
                  actor: 'Assigned Security Analyst',
                  actionType: 'Analyst Note',
                  summary: trimmed,
                },
              ],
            }
          : inv
      )
    );
  }, []);

  const resetSessionEdits = useCallback(() => {
    const fresh = telemetryService.getInitialSnapshot();
    setAlerts(fresh.alerts);
    setInvestigations(fresh.investigations);
    setSettings((prev) => ({
      ...DEFAULT_SETTINGS,
      theme: prev.theme,
    }));
  }, []);

  const employeeMap = useMemo(() => new Map(employees.map((e) => [e.id, e])), [employees]);
  const activityMap = useMemo(() => new Map(activities.map((a) => [a.id, a])), [activities]);
  const alertMap = useMemo(() => new Map(alerts.map((a) => [a.id, a])), [alerts]);
  const sequenceMap = useMemo(
    () => new Map(temporalSequences.map((s) => [s.id, s])),
    [temporalSequences]
  );

  const getEmployeeById = useCallback((id: string) => employeeMap.get(id), [employeeMap]);
  const getActivityById = useCallback((id: string) => activityMap.get(id), [activityMap]);
  const getAlertById = useCallback((id: string) => alertMap.get(id), [alertMap]);
  const getSequenceById = useCallback((id: string) => sequenceMap.get(id), [sequenceMap]);
  const getInvestigationByAlertId = useCallback(
    (alertId: string) => investigations.find((inv) => inv.alertIds.includes(alertId)),
    [investigations]
  );

  const value = useMemo<WorkbenchContextValue>(
    () => ({
      employees,
      activities,
      alerts,
      temporalSequences,
      investigations,
      settings,
      updateSettings,
      toggleTheme,
      updateAlertStatus,
      updateInvestigationStatus,
      updateInvestigationResolutionNotes,
      addInvestigationNote,
      resetSessionEdits,
      getEmployeeById,
      getActivityById,
      getAlertById,
      getSequenceById,
      getInvestigationByAlertId,
    }),
    [
      employees,
      activities,
      alerts,
      temporalSequences,
      investigations,
      settings,
      updateSettings,
      toggleTheme,
      updateAlertStatus,
      updateInvestigationStatus,
      updateInvestigationResolutionNotes,
      addInvestigationNote,
      resetSessionEdits,
      getEmployeeById,
      getActivityById,
      getAlertById,
      getSequenceById,
      getInvestigationByAlertId,
    ]
  );

  return <WorkbenchContext.Provider value={value}>{children}</WorkbenchContext.Provider>;
}

export function useWorkbench(): WorkbenchContextValue {
  const ctx = useContext(WorkbenchContext);
  if (!ctx) {
    throw new Error('useWorkbench must be used inside WorkbenchProvider');
  }
  return ctx;
}
