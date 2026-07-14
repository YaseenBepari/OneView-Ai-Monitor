"""Voice calling service — Twilio integration with simulation fallback."""

import logging
import random
import uuid
from datetime import datetime, timedelta

from sqlalchemy.orm import Session
from twilio.rest import Client

from app.config.settings import settings
from app.database.incident_models import EmergencyContact, Incident, VoiceCall

logger = logging.getLogger("finops.voice")


# ---------------------------------------------------------------------------
# Simulated voice conversation transcripts
# ---------------------------------------------------------------------------

def _generate_transcript(incident: Incident, contact_name: str) -> str:
    """Generate a realistic AI-user voice conversation transcript."""
    transcripts = {
        "EC2_COST_SPIKE": f"""[AI] Hello {contact_name}. This is OneView AI Monitor. An anomaly has been detected. Your EC2 cost increased by {int(incident.metric_value)}% compared with yesterday. The primary contributor is the {incident.resource_name}. Would you like me to explain the possible reason?

[{contact_name}] Yes, please explain.

[AI] The increase appears to be caused by three newly launched m5.large instances running continuously without auto-scaling triggers. They were provisioned manually at 02:14 UTC. Estimated additional daily cost is $58. Would you like me to recommend optimizations?

[{contact_name}] Yes, what do you recommend?

[AI] I recommend the following actions: First, review the instance launch events in CloudTrail to identify who provisioned them. Second, if these instances are not needed, terminate them immediately to stop the cost accumulation. Third, for long-running workloads, consider Reserved Instances for a 42% cost reduction. Shall I create a Jira ticket to track this?

[{contact_name}] Yes, create a ticket and email the report.

[AI] Done. Jira ticket INFRA-2847 has been created and assigned to the Cloud Ops team. A cost impact report has been emailed to {contact_name.lower()}@oneview.ai. Is there anything else I can help with?

[{contact_name}] No, that's all. Thank you.

[AI] Understood. This incident has been acknowledged. I will continue monitoring and alert you if costs increase further. Goodbye.""",

        "CPU_USAGE": f"""[AI] Hello {contact_name}. This is OneView AI Monitor. A critical CPU alert has been triggered. CPU utilization on {incident.resource_name} has reached {incident.metric_value}%, exceeding the {int(incident.threshold_value)}% threshold. API response times have degraded by 340 milliseconds. Would you like details?

[{contact_name}] Yes, what's causing it?

[AI] A background data aggregation job started at 01:30 UTC is consuming 89% of available CPU. Process ID 24891. This is impacting user-facing API latency. Would you like me to recommend a resolution?

[{contact_name}] Yes.

[AI] I recommend moving the aggregation job to a dedicated worker instance or scheduling it during off-peak hours between 2 AM and 5 AM UTC. This would reduce production CPU load by approximately 60%. Shall I open a dashboard for you?

[{contact_name}] Acknowledge and create a ticket.

[AI] Acknowledged. Jira ticket OPS-1523 has been created with high priority. I will monitor CPU levels and alert you if they exceed 95%. Goodbye.""",

        "K8S_POD_CRASH": f"""[AI] Hello {contact_name}. This is OneView AI Monitor. A critical Kubernetes alert requires your attention. Pod {incident.resource_name} in the production namespace is in CrashLoopBackOff with {int(incident.metric_value)} restarts in the last 30 minutes. Exit code 137 indicates OOM killed. Would you like me to explain?

[{contact_name}] Yes, give me the details.

[AI] The payment-service container has a memory limit of 512 megabytes, but actual usage peaks at 780 megabytes during transaction processing. This is causing the kernel to kill the process. 23% of checkout attempts are currently failing. Would you like me to suggest a fix?

[{contact_name}] Yes, and how do we fix it quickly?

[AI] For an immediate fix, increase the container memory limit to 1 gigabyte in the deployment manifest. For a permanent fix, investigate the memory consumption pattern in the transaction handler — there may be a connection pool or cache that needs tuning. Shall I create an incident ticket?

[{contact_name}] Yes, please. High priority.

[AI] Jira ticket K8S-892 created with critical priority and assigned to the platform team. Incident acknowledged. Monitoring for further pod restarts. Goodbye.""",

        "SERVICE_DOWNTIME": f"""[AI] Hello {contact_name}. This is OneView AI Monitor calling with an urgent service downtime alert. The auth-service is completely unreachable. All 3 replicas are returning HTTP 503 errors. This is impacting the login flow, token refresh, and SSO integration. The outage started 4 minutes ago. Would you like more information?

[{contact_name}] What caused this?

[AI] Analysis shows all auth-service replicas failed simultaneously after a configuration update to the OAuth provider settings at 14:22 UTC. This suggests the ConfigMap change introduced an incompatible setting. Shall I recommend a recovery action?

[{contact_name}] Yes, immediately.

[AI] I recommend rolling back the last ConfigMap change using kubectl rollout undo. This should restore service within 60 seconds. I also recommend implementing canary deployments for future configuration updates to prevent full-fleet failures. Shall I proceed with the rollback recommendation?

[{contact_name}] Acknowledge this and escalate to the SRE team.

[AI] Incident acknowledged and escalated to the SRE team lead. A PagerDuty alert has been triggered. Estimated time to recovery: 2 minutes after rollback. I will continue monitoring. Goodbye.""",

        "SECURITY_RISK": f"""[AI] Hello {contact_name}. This is OneView AI Monitor with a critical security alert. 3 high-severity security events have been detected within a 4-minute window. First, a new IAM admin role was created from an unknown IP address. Second, an S3 bucket policy was changed to public access. Third, CloudTrail logging was disabled in us-east-1. This pattern suggests a possible account compromise. Immediate action required.

[{contact_name}] This is very serious. What should we do?

[AI] I recommend activating the incident response plan immediately. Step 1: Revoke the compromised credentials and the newly created IAM role. Step 2: Re-enable CloudTrail logging. Step 3: Revert the S3 bucket policy to private. Step 4: Scan CloudTrail logs prior to disabling for evidence of data access. Step 5: Rotate all access keys associated with the affected account. Would you like me to create an emergency incident ticket?

[{contact_name}] Yes, create it and escalate to the security team immediately.

[AI] Emergency incident SEC-001 created and marked as Severity 1. Security team has been paged via PagerDuty. An email summary has been sent to the CISO. I will monitor for any additional suspicious activity. Goodbye.""",
    }

    # Get specific transcript or generate a generic one
    transcript = transcripts.get(incident.incident_type)
    if not transcript:
        transcript = f"""[AI] Hello {contact_name}. This is OneView AI Monitor. An alert has been detected. {incident.title}. {incident.description} Would you like me to provide more details?

[{contact_name}] Yes, tell me more.

[AI] {incident.ai_summary or incident.description} Would you like me to recommend next steps?

[{contact_name}] Yes, please.

[AI] I recommend reviewing the affected resource and taking corrective action. I can create a Jira ticket to track this issue or email a detailed report. What would you prefer?

[{contact_name}] Create a ticket and acknowledge.

[AI] Done. A ticket has been created and the incident has been acknowledged. I will continue monitoring and alert you if the situation changes. Goodbye."""

    return transcript.strip()


def _generate_call_summary(incident: Incident, user_response: str) -> str:
    """Generate an AI summary of the call."""
    return (
        f"Voice call completed for incident: {incident.title}. "
        f"User response: {user_response}. "
        f"AI provided root cause analysis and recommendations. "
        f"{'Jira ticket created and assigned.' if user_response == 'ACKNOWLEDGED' else 'No action taken by user.'}"
    )


# ---------------------------------------------------------------------------
# Voice call operations
# ---------------------------------------------------------------------------

def initiate_call(db: Session, incident_id: str, phone_number: str | None = None) -> VoiceCall | None:
    """
    Initiate a voice call for an incident.
    In demo mode: simulates the entire call flow instantly.
    In production: uses Twilio API to place the call.
    """
    incident = db.query(Incident).filter(Incident.id == incident_id).first()
    if not incident:
        logger.error("Incident %s not found", incident_id)
        return None

    # Find the contact to call
    if phone_number:
        contact = db.query(EmergencyContact).filter(EmergencyContact.phone_number == phone_number).first()
        contact_name = contact.name if contact else "User"
    else:
        contact = db.query(EmergencyContact).filter(EmergencyContact.is_active == True).order_by(EmergencyContact.priority).first()
        if not contact:
            logger.warning("No emergency contacts configured")
            return None
        phone_number = contact.phone_number
        contact_name = contact.name

    # Update incident status
    incident.status = "CALLING"
    incident.updated_at = datetime.utcnow()

    # Create call record first
    now = datetime.utcnow()
    call = VoiceCall(
        id=str(uuid.uuid4()),
        incident_id=incident_id,
        phone_number=phone_number,
        contact_name=contact_name,
        status="QUEUED",
        duration_seconds=0,
        transcript=None, # Leave null for real calls until webhook updates
        ai_summary=_generate_call_summary(incident, "PENDING"),
        user_response="PENDING",
        twilio_call_sid=None,
        retry_count=0,
        started_at=now,
        created_at=now,
    )
    db.add(call)
    db.commit()
    db.refresh(call)

    # ---------------------------------------------------------
    # Twilio Live Integration
    # ---------------------------------------------------------
    if settings.TWILIO_ACCOUNT_SID and settings.TWILIO_API_KEY and settings.TWILIO_API_SECRET and settings.TWILIO_PHONE_NUMBER and settings.NGROK_URL:
        try:
            client = Client(username=settings.TWILIO_API_KEY, password=settings.TWILIO_API_SECRET, account_sid=settings.TWILIO_ACCOUNT_SID)
            webhook_url = f"{settings.NGROK_URL}/api/v1/voice/twiml/{call.id}"
            
            logger.info("Initiating live Twilio call to %s via %s", phone_number, webhook_url)
            twilio_call = client.calls.create(
                to=phone_number,
                from_=settings.TWILIO_PHONE_NUMBER,
                url=webhook_url,
                status_callback=f"{settings.NGROK_URL}/api/v1/voice/webhook/{call.id}",
                status_callback_event=['initiated', 'ringing', 'answered', 'completed'],
            )
            
            call.twilio_call_sid = twilio_call.sid
            call.status = twilio_call.status.upper()
            db.commit()
            
            # For a live call, the status update and AI summary will happen asynchronously via webhooks.
            incident.status = "CALLING"
            incident.updated_at = now
            db.commit()
            
            return call
        except Exception as e:
            logger.exception("Failed to initiate Twilio call")
            call.status = "FAILED"
            db.commit()
            return call

    # ---------------------------------------------------------
    # Simulation Fallback (If no Twilio credentials)
    # ---------------------------------------------------------
    logger.info("No Twilio credentials found. Running in SIMULATION mode.")
    call_duration = random.randint(15, 90)
    user_response = random.choice(["ACKNOWLEDGED", "ACKNOWLEDGED", "ACKNOWLEDGED", "ESCALATED"])
    
    call.status = "COMPLETED"
    call.duration_seconds = call_duration
    call.user_response = user_response
    call.twilio_call_sid = f"CA{uuid.uuid4().hex[:32]}"
    call.ended_at = now + timedelta(seconds=call_duration)
    call.ai_summary = _generate_call_summary(incident, user_response)
    
    if user_response == "ACKNOWLEDGED":
        incident.status = "ACKNOWLEDGED"
        incident.acknowledged_at = now
    
    incident.updated_at = now
    db.commit()
    db.refresh(call)
    
    return call


def get_call_history(db: Session, *, limit: int = 50) -> list[dict]:
    """Retrieve call history with associated incidents."""
    calls = (
        db.query(VoiceCall)
        .order_by(VoiceCall.created_at.desc())
        .limit(limit)
        .all()
    )

    results = []
    for call in calls:
        incident = db.query(Incident).filter(Incident.id == call.incident_id).first()
        results.append({
            "call": call,
            "incident": incident,
        })
    return results


def get_active_calls(db: Session) -> list[VoiceCall]:
    """Retrieve currently active calls."""
    return (
        db.query(VoiceCall)
        .filter(VoiceCall.status.in_(["QUEUED", "RINGING", "IN_PROGRESS"]))
        .order_by(VoiceCall.created_at.desc())
        .all()
    )


def get_recent_calls(db: Session, *, hours: int = 24) -> list[VoiceCall]:
    """Retrieve calls from the last N hours."""
    cutoff = datetime.utcnow() - timedelta(hours=hours)
    return (
        db.query(VoiceCall)
        .filter(VoiceCall.created_at >= cutoff)
        .order_by(VoiceCall.created_at.desc())
        .all()
    )
