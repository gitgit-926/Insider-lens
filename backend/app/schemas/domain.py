"""Pydantic v2 API contracts for InsiderLens backend endpoints (Phase 2 & Phase 10)."""

from datetime import datetime
from typing import Any, Literal, Optional
from pydantic import BaseModel, Field


SeverityLevel = Literal["Critical", "High", "Medium", "Low"]
ActivityCategory = Literal["logon", "file", "device", "email", "http"]
InvestigationStatus = Literal["Open", "Under Review", "Resolved"]


class HealthStatusResponse(BaseModel):
    status: Literal["ok"] = "ok"
    service: str
    version: str
    environment: str
    database_connected: bool = False
    ml_pipeline_ready: bool = False


class AuthSessionRequest(BaseModel):
    email: str
    password: str = Field(min_length=6)


class AuthUserSchema(BaseModel):
    id: str
    email: str
    display_name: str
    role: str


class DashboardStatsSchema(BaseModel):
    employees_monitored: int
    suspicious_activities: int
    critical_alerts: int
    active_investigations: int


class ActivityRecordSchema(BaseModel):
    id: str
    employee_id: str
    timestamp: datetime
    category: ActivityCategory
    action: str
    workstation: str
    resource: str
    outcome: str
    baseline_deviation_flag: bool
    deviation_reason: str
    individual_score: float = Field(ge=0.0, le=1.0)
    metadata: dict[str, Any] = Field(default_factory=dict)


class EmployeeSummarySchema(BaseModel):
    id: str
    name: str
    department: str
    role: str
    clearance_level: str
    baseline_deviation_score: float = Field(ge=0.0, le=1.0)
    risk_tier: SeverityLevel


class ThreatAlertSchema(BaseModel):
    id: str
    employee_id: str
    title: str
    category: str
    detected_at: datetime
    anomaly_score: float = Field(ge=0.0, le=1.0)
    severity: SeverityLevel
    status: str
    evidence_activity_ids: list[str]
    explanation_summary: str


class TemporalSequenceSchema(BaseModel):
    id: str
    employee_id: str
    title: str
    window_label: str
    start_time: datetime
    end_time: datetime
    combined_correlation_score: float = Field(ge=0.0, le=1.0)
    severity: SeverityLevel
    activity_ids: list[str]


class InvestigationSchema(BaseModel):
    id: str
    title: str
    employee_id: str
    alert_ids: list[str]
    assigned_analyst: str
    priority: SeverityLevel
    status: InvestigationStatus
    created_at: datetime
    updated_at: datetime
    resolution_notes: Optional[str] = None


class ModelInfoSchema(BaseModel):
    model_id: str
    name: str
    paradigm: str
    status: Literal["Planned", "Pending Training", "Evaluated"]
    precision: Optional[float] = None
    recall: Optional[float] = None
    f1_score: Optional[float] = None
    false_positive_rate: Optional[float] = None
    precision_at_5: Optional[float] = None
    precision_at_10: Optional[float] = None


class PredictionRequestSchema(BaseModel):
    employee_id: str
    activities: list[ActivityRecordSchema]


class ReportRequestSchema(BaseModel):
    report_type: Literal["alerts", "employees", "investigations", "model_evaluation"]
    date_from: Optional[str] = None
    date_to: Optional[str] = None
    export_format: Literal["csv", "json", "pdf"] = "csv"
