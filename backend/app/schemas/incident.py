"""Pydantic schemas for the AI Incident Voice Calling system."""

from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field


# ---------------------------------------------------------------------------
# Incident schemas
# ---------------------------------------------------------------------------

class IncidentCreate(BaseModel):
    incident_type: str
    severity: str = "HIGH"
    title: str
    description: str
    metric_value: Optional[float] = None
    threshold_value: Optional[float] = None
    resource_name: Optional[str] = None


class IncidentResponse(BaseModel):
    id: str
    incident_type: str
    severity: str
    title: str
    description: str
    ai_summary: Optional[str] = None
    metric_value: Optional[float] = None
    threshold_value: Optional[float] = None
    resource_name: Optional[str] = None
    status: str
    acknowledged_at: Optional[datetime] = None
    resolved_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


# ---------------------------------------------------------------------------
# Voice Call schemas
# ---------------------------------------------------------------------------

class VoiceCallRequest(BaseModel):
    incident_id: str
    phone_number: Optional[str] = None  # If None, use primary emergency contact


class VoiceCallResponse(BaseModel):
    id: str
    incident_id: str
    phone_number: str
    contact_name: Optional[str] = None
    status: str
    duration_seconds: Optional[int] = 0
    transcript: Optional[str] = None
    ai_summary: Optional[str] = None
    user_response: Optional[str] = None
    retry_count: int = 0
    started_at: Optional[datetime] = None
    ended_at: Optional[datetime] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class CallHistoryEntry(BaseModel):
    call: VoiceCallResponse
    incident: IncidentResponse


# ---------------------------------------------------------------------------
# Alert Threshold schemas
# ---------------------------------------------------------------------------

class AlertThresholdUpdate(BaseModel):
    threshold_value: Optional[float] = None
    enabled: Optional[bool] = None


class ThresholdConfigResponse(BaseModel):
    id: str
    metric_name: str
    display_name: str
    threshold_value: float
    unit: str
    enabled: bool
    category: str

    model_config = {"from_attributes": True}


# ---------------------------------------------------------------------------
# Emergency Contact schemas
# ---------------------------------------------------------------------------

class EmergencyContactCreate(BaseModel):
    name: str
    phone_number: str
    email: Optional[str] = None
    role: Optional[str] = None
    priority: int = 1


class EmergencyContactResponse(BaseModel):
    id: str
    name: str
    phone_number: str
    email: Optional[str] = None
    role: Optional[str] = None
    priority: int
    is_active: bool
    created_at: datetime

    model_config = {"from_attributes": True}


# ---------------------------------------------------------------------------
# Evaluation schemas
# ---------------------------------------------------------------------------

class EvaluateRequest(BaseModel):
    """Optional: supply live metrics. If omitted, simulated data is used."""
    metrics: Optional[dict] = None


class EvaluateResponse(BaseModel):
    incidents_created: int
    incidents: list[IncidentResponse]
    calls_initiated: int


# ---------------------------------------------------------------------------
# Voice Settings schemas
# ---------------------------------------------------------------------------

class VoiceSettings(BaseModel):
    ai_voice_speed: float = Field(default=1.0, ge=0.5, le=2.0)
    ai_voice_tone: str = "professional"  # professional, friendly, urgent
    language: str = "en-US"
    notification_delay_seconds: int = Field(default=30, ge=0, le=300)
    max_retry_count: int = Field(default=3, ge=0, le=10)
    auto_escalate_after_seconds: int = Field(default=300, ge=60, le=3600)


class EscalationRule(BaseModel):
    severity: str  # CRITICAL, HIGH, MEDIUM, LOW
    max_wait_seconds: int = 300
    escalate_to_priority: int = 2  # Contact priority to escalate to
    auto_create_ticket: bool = False
