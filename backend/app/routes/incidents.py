"""Incident management API routes."""

from fastapi import APIRouter, Depends, HTTPException, Query, Request
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.schemas.base import success_response
from app.schemas.incident import (
    EvaluateResponse,
    IncidentResponse,
)
from app.services import incident_service, voice_service

router = APIRouter(prefix="/incidents", tags=["incidents"])


@router.post("/evaluate")
def evaluate_incidents(request: Request, db: Session = Depends(get_db)):
    """Run the alert engine to evaluate current metrics and create incidents."""
    incidents = incident_service.evaluate_alerts(db)

    # Auto-initiate calls for critical incidents
    calls_initiated = 0
    for inc in incidents:
        if inc.severity in ("CRITICAL", "HIGH"):
            call = voice_service.initiate_call(db, inc.id)
            if call:
                calls_initiated += 1

    response_data = {
        "incidents_created": len(incidents),
        "incidents": [IncidentResponse.model_validate(i) for i in incidents],
        "calls_initiated": calls_initiated,
    }
    return success_response(response_data, request)


@router.get("")
def list_incidents(
    request: Request,
    status: str | None = Query(None, description="Filter by status: OPEN, ACKNOWLEDGED, CALLING, RESOLVED"),
    limit: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db),
):
    """List all incidents with optional filtering."""
    incidents = incident_service.get_incidents(db, status=status, limit=limit)
    data = [IncidentResponse.model_validate(i) for i in incidents]
    return success_response(data, request)


@router.get("/{incident_id}")
def get_incident(incident_id: str, request: Request, db: Session = Depends(get_db)):
    """Get a single incident by ID."""
    inc = incident_service.get_incident(db, incident_id)
    if not inc:
        raise HTTPException(status_code=404, detail="Incident not found")
    return success_response(IncidentResponse.model_validate(inc), request)


@router.patch("/{incident_id}/acknowledge")
def acknowledge_incident(incident_id: str, request: Request, db: Session = Depends(get_db)):
    """Acknowledge an incident."""
    inc = incident_service.acknowledge_incident(db, incident_id)
    if not inc:
        raise HTTPException(status_code=404, detail="Incident not found")
    return success_response(IncidentResponse.model_validate(inc), request)


@router.patch("/{incident_id}/resolve")
def resolve_incident(incident_id: str, request: Request, db: Session = Depends(get_db)):
    """Resolve an incident."""
    inc = incident_service.resolve_incident(db, incident_id)
    if not inc:
        raise HTTPException(status_code=404, detail="Incident not found")
    return success_response(IncidentResponse.model_validate(inc), request)
