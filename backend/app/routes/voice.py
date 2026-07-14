"""Voice calling API routes."""

from fastapi import APIRouter, Depends, HTTPException, Query, Request, Response
from sqlalchemy.orm import Session
from twilio.twiml.voice_response import VoiceResponse

from app.database.connection import get_db
from app.database.incident_models import VoiceCall, Incident
from app.schemas.base import success_response
from app.schemas.incident import VoiceCallRequest, VoiceCallResponse, IncidentResponse
from app.services import voice_service

router = APIRouter(tags=["voice"])


@router.post("/voice/call")
def initiate_voice_call(body: VoiceCallRequest, request: Request, db: Session = Depends(get_db)):
    """Initiate a voice call for a specific incident."""
    call = voice_service.initiate_call(db, body.incident_id, body.phone_number)
    if not call:
        raise HTTPException(status_code=400, detail="Could not initiate call. Check incident ID and contacts.")
    return success_response(VoiceCallResponse.model_validate(call), request)

@router.post("/voice/twiml/{call_id}")
def generate_twiml(call_id: str, db: Session = Depends(get_db)):
    """Generate TwiML for Twilio to speak the AI summary to the user."""
    call = db.query(VoiceCall).filter(VoiceCall.id == call_id).first()
    if not call:
        raise HTTPException(status_code=404, detail="Call not found")
        
    incident = db.query(Incident).filter(Incident.id == call.incident_id).first()
    
    response = VoiceResponse()
    # Read the AI summary (fallback to description if summary isn't generated)
    raw_text = incident.ai_summary or incident.description or "An unknown cloud incident has occurred."
    
    # Strip markdown for TTS
    text_to_speak = raw_text.replace("**", "").replace("*", "").replace("#", "")
    
    response.say(
        f"Hello {call.contact_name or 'there'}. This is the OneView A I Monitor. "
        f"A {incident.severity} incident has been detected. {text_to_speak}. "
        "Please check your dashboard for more details. Goodbye.",
        voice="Polly.Matthew" # Using a professional AI voice
    )
    
    return Response(content=str(response), media_type="application/xml")


@router.post("/voice/webhook/{call_id}")
async def voice_webhook(call_id: str, request: Request, db: Session = Depends(get_db)):
    """Twilio webhook for call status updates."""
    form_data = await request.form()
    status = form_data.get("CallStatus")
    duration = form_data.get("CallDuration")
    
    call = db.query(VoiceCall).filter(VoiceCall.id == call_id).first()
    if call:
        if status:
            call.status = status.upper()
        if duration and duration.isdigit():
            call.duration_seconds = int(duration)
        db.commit()
        
    return {"status": "ok"}


@router.post("/voice/stream")
def voice_stream(request: Request):
    """Voice streaming endpoint (placeholder for real-time audio streaming)."""
    return {"status": "ok", "message": "Stream endpoint active (simulation mode)"}


@router.get("/call-history")
def get_call_history(
    request: Request,
    limit: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db),
):
    """Retrieve call history with associated incidents."""
    history = voice_service.get_call_history(db, limit=limit)
    data = []
    for entry in history:
        data.append({
            "call": VoiceCallResponse.model_validate(entry["call"]),
            "incident": IncidentResponse.model_validate(entry["incident"]) if entry["incident"] else None,
        })
    return success_response(data, request)


@router.get("/voice/active")
def get_active_calls(request: Request, db: Session = Depends(get_db)):
    """Get currently active voice calls."""
    calls = voice_service.get_active_calls(db)
    data = [VoiceCallResponse.model_validate(c) for c in calls]
    return success_response(data, request)


@router.get("/voice/recent")
def get_recent_calls(
    request: Request,
    hours: int = Query(24, ge=1, le=168),
    db: Session = Depends(get_db),
):
    """Get recent calls from the last N hours."""
    calls = voice_service.get_recent_calls(db, hours=hours)
    data = [VoiceCallResponse.model_validate(c) for c in calls]
    return success_response(data, request)
