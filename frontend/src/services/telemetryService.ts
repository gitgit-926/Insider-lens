import {
  EVALUATION_HISTORY_RUNS,
  MOCK_ACTIVITIES,
  MOCK_ALERTS,
  MOCK_EMPLOYEES,
  MOCK_INVESTIGATIONS,
  MOCK_TEMPORAL_SEQUENCES,
  MODEL_CANDIDATES,
  PLANNED_EVALUATION_METRICS,
} from '@/data';
import type {
  ActivityRecord,
  Employee,
  EvaluationMetricDefinition,
  Investigation,
  ModelCandidateSpec,
  ModelEvaluationRun,
  TemporalSequence,
  ThreatAlert,
} from '@/types';

export interface TelemetrySnapshot {
  employees: Employee[];
  activities: ActivityRecord[];
  alerts: ThreatAlert[];
  temporalSequences: TemporalSequence[];
  investigations: Investigation[];
}

export interface ModelEvaluationOverview {
  metrics: EvaluationMetricDefinition[];
  candidates: ModelCandidateSpec[];
  history: ModelEvaluationRun[];
}

/**
 * Provides access to the centralised demonstration dataset.
 * Future Phase 10 implementation will route these calls through `apiClient`
 * against FastAPI endpoints backed by Supabase PostgreSQL.
 */
export const telemetryService = {
  getInitialSnapshot(): TelemetrySnapshot {
    return {
      employees: MOCK_EMPLOYEES,
      activities: MOCK_ACTIVITIES,
      alerts: MOCK_ALERTS,
      temporalSequences: MOCK_TEMPORAL_SEQUENCES,
      investigations: MOCK_INVESTIGATIONS,
    };
  },

  getModelEvaluationOverview(): ModelEvaluationOverview {
    return {
      metrics: PLANNED_EVALUATION_METRICS,
      candidates: MODEL_CANDIDATES,
      history: EVALUATION_HISTORY_RUNS,
    };
  },
};
