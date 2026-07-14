"""Threshold configuration and emergency contacts API routes."""

from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.database.incident_models import AlertThreshold, EmergencyContact
from app.schemas.base import success_response
from app.schemas.incident import (
    AlertThresholdUpdate,
    EmergencyContactCreate,
    EmergencyContactResponse,
    ThresholdConfigResponse,
)
from app.services.incident_service import seed_default_contacts, seed_default_thresholds

router = APIRouter(tags=["thresholds"])


@router.get("/thresholds")
def get_thresholds(request: Request, db: Session = Depends(get_db)):
    """Get all alert threshold configurations."""
    seed_default_thresholds(db)
    thresholds = db.query(AlertThreshold).order_by(AlertThreshold.category, AlertThreshold.display_name).all()
    data = [ThresholdConfigResponse.model_validate(t) for t in thresholds]
    return success_response(data, request)


@router.put("/thresholds/{metric_name}")
def update_threshold(
    metric_name: str,
    body: AlertThresholdUpdate,
    request: Request,
    db: Session = Depends(get_db),
):
    """Update a specific alert threshold."""
    from app.services.incident_service import update_threshold as _update
    result = _update(db, metric_name, threshold_value=body.threshold_value, enabled=body.enabled)
    if not result:
        raise HTTPException(status_code=404, detail=f"Threshold '{metric_name}' not found")
    return success_response(ThresholdConfigResponse.model_validate(result), request)


@router.get("/contacts")
def list_contacts(request: Request, db: Session = Depends(get_db)):
    """List all emergency contacts."""
    seed_default_contacts(db)
    contacts = db.query(EmergencyContact).filter(EmergencyContact.is_active == True).order_by(EmergencyContact.priority).all()
    data = [EmergencyContactResponse.model_validate(c) for c in contacts]
    return success_response(data, request)


@router.post("/contacts")
def create_contact(body: EmergencyContactCreate, request: Request, db: Session = Depends(get_db)):
    """Add a new emergency contact."""
    import uuid
    contact = EmergencyContact(
        id=str(uuid.uuid4()),
        name=body.name,
        phone_number=body.phone_number,
        email=body.email,
        role=body.role,
        priority=body.priority,
    )
    db.add(contact)
    db.commit()
    db.refresh(contact)
    return success_response(EmergencyContactResponse.model_validate(contact), request)


@router.delete("/contacts/{contact_id}")
def delete_contact(contact_id: str, request: Request, db: Session = Depends(get_db)):
    """Soft-delete an emergency contact."""
    contact = db.query(EmergencyContact).filter(EmergencyContact.id == contact_id).first()
    if not contact:
        raise HTTPException(status_code=404, detail="Contact not found")
    contact.is_active = False
    db.commit()
    return success_response({"deleted": True, "id": contact_id}, request)
