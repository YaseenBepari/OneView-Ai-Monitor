"""SQLAlchemy models for the AI Incident Voice Calling system."""

import uuid
from datetime import datetime

from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Text,
)

from app.database.connection import Base


def _uuid() -> str:
    return str(uuid.uuid4())


class Incident(Base):
    """A detected cloud infrastructure incident."""
    __tablename__ = "incidents"

    id = Column(String(36), primary_key=True, default=_uuid)
    incident_type = Column(String(50), nullable=False)  # e.g. EC2_COST_SPIKE, CPU_HIGH
    severity = Column(String(10), nullable=False, default="HIGH")  # CRITICAL, HIGH, MEDIUM, LOW
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    ai_summary = Column(Text, nullable=True)
    metric_value = Column(Float, nullable=True)  # The value that triggered the alert
    threshold_value = Column(Float, nullable=True)  # The threshold it exceeded
    resource_name = Column(String(255), nullable=True)
    status = Column(String(20), nullable=False, default="OPEN")  # OPEN, ACKNOWLEDGED, CALLING, RESOLVED
    acknowledged_at = Column(DateTime, nullable=True)
    resolved_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)
    updated_at = Column(DateTime, nullable=False, default=datetime.utcnow, onupdate=datetime.utcnow)


class VoiceCall(Base):
    """A voice call made for an incident."""
    __tablename__ = "voice_calls"

    id = Column(String(36), primary_key=True, default=_uuid)
    incident_id = Column(String(36), ForeignKey("incidents.id"), nullable=False)
    phone_number = Column(String(20), nullable=False)
    contact_name = Column(String(100), nullable=True)
    status = Column(String(20), nullable=False, default="QUEUED")  # QUEUED, RINGING, IN_PROGRESS, COMPLETED, FAILED, NO_ANSWER
    duration_seconds = Column(Integer, nullable=True, default=0)
    transcript = Column(Text, nullable=True)
    ai_summary = Column(Text, nullable=True)
    user_response = Column(String(50), nullable=True)  # ACKNOWLEDGED, IGNORED, ESCALATED
    twilio_call_sid = Column(String(50), nullable=True)
    retry_count = Column(Integer, nullable=False, default=0)
    started_at = Column(DateTime, nullable=True)
    ended_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)


class AlertThreshold(Base):
    """User-configurable alert thresholds."""
    __tablename__ = "alert_thresholds"

    id = Column(String(36), primary_key=True, default=_uuid)
    metric_name = Column(String(50), unique=True, nullable=False)
    display_name = Column(String(100), nullable=False)
    threshold_value = Column(Float, nullable=False)
    unit = Column(String(20), nullable=False, default="%")  # %, $, count
    enabled = Column(Boolean, nullable=False, default=True)
    category = Column(String(30), nullable=False, default="infrastructure")  # infrastructure, cost, security
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)
    updated_at = Column(DateTime, nullable=False, default=datetime.utcnow, onupdate=datetime.utcnow)


class EmergencyContact(Base):
    """Emergency contacts for voice call escalation."""
    __tablename__ = "emergency_contacts"

    id = Column(String(36), primary_key=True, default=_uuid)
    name = Column(String(100), nullable=False)
    phone_number = Column(String(20), nullable=False)
    email = Column(String(255), nullable=True)
    role = Column(String(50), nullable=True)  # e.g. DevOps Lead, CTO, SRE
    priority = Column(Integer, nullable=False, default=1)  # 1 = highest priority
    is_active = Column(Boolean, nullable=False, default=True)
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)
