"""Alert engine and incident lifecycle management service."""

import logging
import random
import uuid
from datetime import datetime

from sqlalchemy.orm import Session

from app.database.incident_models import AlertThreshold, EmergencyContact, Incident

logger = logging.getLogger("finops.incidents")

# ---------------------------------------------------------------------------
# Default thresholds — seeded on first run
# ---------------------------------------------------------------------------
DEFAULT_THRESHOLDS = [
    {"metric_name": "ec2_cost_spike", "display_name": "EC2 Cost Spike", "threshold_value": 20.0, "unit": "%", "category": "cost"},
    {"metric_name": "cpu_usage", "display_name": "CPU > Threshold", "threshold_value": 90.0, "unit": "%", "category": "infrastructure"},
    {"metric_name": "memory_usage", "display_name": "Memory > Threshold", "threshold_value": 90.0, "unit": "%", "category": "infrastructure"},
    {"metric_name": "disk_usage", "display_name": "Disk > Threshold", "threshold_value": 90.0, "unit": "%", "category": "infrastructure"},
    {"metric_name": "api_key_abuse", "display_name": "API Key Abuse", "threshold_value": 90.0, "unit": "%", "category": "security"},
    {"metric_name": "budget_threshold", "display_name": "Budget Threshold Exceeded", "threshold_value": 85.0, "unit": "%", "category": "cost"},
    {"metric_name": "idle_resources", "display_name": "Idle Resources", "threshold_value": 5.0, "unit": "count", "category": "cost"},
    {"metric_name": "security_risk", "display_name": "Security Risk", "threshold_value": 1.0, "unit": "count", "category": "security"},
    {"metric_name": "forecast_anomaly", "display_name": "Forecast Anomaly", "threshold_value": 30.0, "unit": "%", "category": "cost"},
    {"metric_name": "k8s_pod_crash", "display_name": "Kubernetes Pod Crash", "threshold_value": 3.0, "unit": "count", "category": "infrastructure"},
    {"metric_name": "service_downtime", "display_name": "Service Downtime", "threshold_value": 1.0, "unit": "count", "category": "infrastructure"},
    {"metric_name": "billing_alert", "display_name": "Billing Alert", "threshold_value": 1000.0, "unit": "$", "category": "cost"},
]

DEFAULT_CONTACTS = [
    {"name": "Yaseen", "phone_number": "+1-555-0100", "email": "yaseen@oneview.ai", "role": "DevOps Lead", "priority": 1},
    {"name": "Cloud Ops Team", "phone_number": "+1-555-0200", "email": "ops@oneview.ai", "role": "SRE Team", "priority": 2},
]

# ---------------------------------------------------------------------------
# Simulated metric data for demo mode
# ---------------------------------------------------------------------------
SIMULATED_SCENARIOS = [
    {
        "metric_name": "ec2_cost_spike",
        "metric_value": 42.0,
        "severity": "CRITICAL",
        "title": "EC2 Cost Spike Detected — 42% Increase",
        "description": "EC2 costs increased by 42% compared to yesterday. Primary contributor: production-web cluster. Three newly launched m5.large instances running continuously. Estimated additional daily cost: $58.",
        "resource_name": "production-web cluster",
    },
    {
        "metric_name": "cpu_usage",
        "metric_value": 96.4,
        "severity": "CRITICAL",
        "title": "CPU Usage Critical — 96.4%",
        "description": "CPU utilization on prod-api-server-03 has reached 96.4%, exceeding the 90% threshold. Service response times degraded by 340ms. Possible runaway process detected.",
        "resource_name": "prod-api-server-03",
    },
    {
        "metric_name": "memory_usage",
        "metric_value": 93.1,
        "severity": "HIGH",
        "title": "Memory Usage High — 93.1%",
        "description": "Memory usage on data-pipeline-worker-07 is at 93.1%. OOM killer may trigger soon. Largest consumer: Java heap at 12.4 GB. Consider increasing instance size or optimizing memory allocation.",
        "resource_name": "data-pipeline-worker-07",
    },
    {
        "metric_name": "api_key_abuse",
        "metric_value": 94.0,
        "severity": "HIGH",
        "title": "API Key Quota Near Limit — 94%",
        "description": "API key 'prod-external-v2' has consumed 94% of its daily quota. 847 requests in the last hour alone. Unusual spike from IP range 203.0.113.x. Possible credential compromise.",
        "resource_name": "prod-external-v2",
    },
    {
        "metric_name": "budget_threshold",
        "metric_value": 92.0,
        "severity": "HIGH",
        "title": "Monthly Budget 92% Consumed",
        "description": "Monthly cloud budget is 92% consumed with 12 days remaining. Current run rate projects a 115% overshoot. Top contributors: Compute Engine (45%), BigQuery (28%), Cloud Storage (15%).",
        "resource_name": "Monthly Cloud Budget",
    },
    {
        "metric_name": "k8s_pod_crash",
        "metric_value": 7.0,
        "severity": "CRITICAL",
        "title": "Kubernetes Pod CrashLoopBackOff — 7 Restarts",
        "description": "Pod 'payment-service-6d8f4c' in namespace 'production' is in CrashLoopBackOff with 7 restarts in the last 30 minutes. Exit code 137 (OOMKilled). Container memory limit: 512Mi.",
        "resource_name": "payment-service-6d8f4c",
    },
    {
        "metric_name": "service_downtime",
        "metric_value": 1.0,
        "severity": "CRITICAL",
        "title": "Service Downtime — auth-service Unreachable",
        "description": "Health check failures detected for auth-service. All 3 replicas returning HTTP 503. Downstream impact: login flow, token refresh, and SSO integration. Started 4 minutes ago.",
        "resource_name": "auth-service",
    },
    {
        "metric_name": "security_risk",
        "metric_value": 3.0,
        "severity": "CRITICAL",
        "title": "Security Alert — Suspicious IAM Activity",
        "description": "3 high-severity security events detected: (1) New IAM admin role created from unknown IP, (2) S3 bucket policy changed to public, (3) CloudTrail logging disabled in us-east-1. Immediate review required.",
        "resource_name": "IAM / S3 / CloudTrail",
    },
    {
        "metric_name": "disk_usage",
        "metric_value": 94.7,
        "severity": "HIGH",
        "title": "Disk Usage Critical — 94.7%",
        "description": "Root volume on db-primary-01 is at 94.7% capacity. PostgreSQL WAL files consuming 34GB. Autovacuum appears stalled. Risk of database write failures imminent.",
        "resource_name": "db-primary-01",
    },
    {
        "metric_name": "billing_alert",
        "metric_value": 2847.0,
        "severity": "HIGH",
        "title": "Billing Spike — $2,847 in Last 24h",
        "description": "Cloud spending in the last 24 hours reached $2,847, significantly above the $1,000 daily threshold. Primary driver: 14 GPU instances (p3.2xlarge) running ML training jobs without spot pricing.",
        "resource_name": "ML Training Pipeline",
    },
    {
        "metric_name": "forecast_anomaly",
        "metric_value": 38.0,
        "severity": "MEDIUM",
        "title": "Forecast Deviation — 38% Above Projected",
        "description": "Actual spending is tracking 38% above the forecasted amount for this billing period. The deviation started 5 days ago and is accelerating. Primary variance in data transfer costs.",
        "resource_name": "Q3 Forecast Model",
    },
    {
        "metric_name": "idle_resources",
        "metric_value": 12.0,
        "severity": "MEDIUM",
        "title": "12 Idle Resources Detected",
        "description": "12 compute instances have been running with less than 2% utilization for over 72 hours. Combined daily cost: $186. Instances are across dev (7) and staging (5) environments.",
        "resource_name": "dev/staging environments",
    },
]


def seed_default_thresholds(db: Session) -> None:
    """Seed default thresholds if table is empty."""
    count = db.query(AlertThreshold).count()
    if count == 0:
        logger.info("Seeding %d default alert thresholds", len(DEFAULT_THRESHOLDS))
        for t in DEFAULT_THRESHOLDS:
            db.add(AlertThreshold(id=str(uuid.uuid4()), **t))
        db.commit()


def seed_default_contacts(db: Session) -> None:
    """Seed default emergency contacts if table is empty."""
    count = db.query(EmergencyContact).count()
    if count == 0:
        logger.info("Seeding %d default emergency contacts", len(DEFAULT_CONTACTS))
        for c in DEFAULT_CONTACTS:
            db.add(EmergencyContact(id=str(uuid.uuid4()), **c))
        db.commit()


def get_thresholds(db: Session) -> list[AlertThreshold]:
    """Return all configured thresholds."""
    return db.query(AlertThreshold).order_by(AlertThreshold.category, AlertThreshold.display_name).all()


def update_threshold(db: Session, metric_name: str, *, threshold_value: float | None = None, enabled: bool | None = None) -> AlertThreshold | None:
    """Update a specific threshold."""
    t = db.query(AlertThreshold).filter(AlertThreshold.metric_name == metric_name).first()
    if not t:
        return None
    if threshold_value is not None:
        t.threshold_value = threshold_value
    if enabled is not None:
        t.enabled = enabled
    t.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(t)
    return t


# ---------------------------------------------------------------------------
# Alert engine — evaluates metrics and generates incidents
# ---------------------------------------------------------------------------

def _generate_ai_summary(scenario: dict) -> str:
    """Generate a rich AI summary for the incident using Gemini if available, else simulated."""
    from app.config.settings import settings
    
    if settings.GEMINI_API_KEY:
        try:
            import google.generativeai as genai
            genai.configure(api_key=settings.GEMINI_API_KEY)
            
            # Using the fast model for incident generation
            model = genai.GenerativeModel('gemini-1.5-flash')
            
            prompt = (
                f"You are a Cloud FinOps AI assistant. An incident has occurred:\n"
                f"Title: {scenario['title']}\n"
                f"Description: {scenario['description']}\n"
                f"Severity: {scenario['severity']}\n"
                f"Metric: {scenario['metric_name']} at {scenario['metric_value']}\n"
                f"Resource: {scenario.get('resource_name', 'Unknown')}\n\n"
                "Provide a brief Root Cause Analysis, Business Impact, and actionable Recommendation. "
                "Keep it concise, professional, and use markdown formatting for headers. Do not include pleasantries."
            )
            
            response = model.generate_content(prompt)
            return response.text
        except Exception as e:
            logger.exception("Failed to generate Gemini summary, falling back to simulation: %s", e)
            
    # Fallback simulation
    summaries = {
        "ec2_cost_spike": (
            "**Root Cause Analysis:** Three new m5.large instances were launched in the production-web cluster "
            "at 02:14 UTC without corresponding auto-scaling policy triggers. These instances appear to be "
            "manually provisioned.\n\n"
            "**Impact:** Estimated additional daily cost of $58, projecting to $1,740/month if unaddressed.\n\n"
            "**Recommendation:** Review instance launch events in CloudTrail. Consider terminating unused "
            "instances or converting to Reserved Instances for 42% savings."
        ),
        "cpu_usage": (
            "**Root Cause Analysis:** A background data aggregation job started at 01:30 UTC is consuming "
            "excessive CPU cycles. The process PID 24891 is using 89% of available CPU.\n\n"
            "**Impact:** API response latency increased from 120ms to 460ms. User-facing degradation detected.\n\n"
            "**Recommendation:** Consider moving the aggregation job to a dedicated worker instance or "
            "scheduling it during off-peak hours."
        ),
        "memory_usage": (
            "**Root Cause Analysis:** Java heap allocation in the data pipeline worker has grown steadily "
            "over the past 6 hours, indicating a possible memory leak in the ETL transformation stage.\n\n"
            "**Impact:** Risk of OOM kill within 2 hours at current growth rate.\n\n"
            "**Recommendation:** Restart the affected pod and investigate the transformation logic for "
            "unbounded collection growth."
        ),
        "api_key_abuse": (
            "**Root Cause Analysis:** Unusual API call pattern detected from IP range 203.0.113.x. "
            "Request volume is 12x normal rate with repeated authentication attempts.\n\n"
            "**Impact:** API key quota nearly exhausted. Legitimate traffic may be blocked.\n\n"
            "**Recommendation:** Rotate the API key immediately, block suspicious IP range, "
            "and enable rate limiting per IP."
        ),
        "budget_threshold": (
            "**Root Cause Analysis:** Compute Engine costs surged 35% due to unoptimized ML training "
            "workloads running on on-demand instances instead of preemptible/spot.\n\n"
            "**Impact:** Projected 15% budget overshoot by month-end.\n\n"
            "**Recommendation:** Migrate ML workloads to spot instances (72% savings), "
            "implement budget alerts at 75% and 90% marks."
        ),
        "k8s_pod_crash": (
            "**Root Cause Analysis:** Container OOMKilled (exit code 137). The payment-service container "
            "memory limit is set to 512Mi but actual usage peaks at 780Mi during transaction processing.\n\n"
            "**Impact:** Payment processing failures affecting 23% of checkout attempts.\n\n"
            "**Recommendation:** Increase container memory limit to 1Gi and investigate the memory "
            "consumption pattern in the transaction handler."
        ),
        "service_downtime": (
            "**Root Cause Analysis:** All auth-service replicas failed simultaneously after a "
            "configuration update to the OAuth provider settings at 14:22 UTC.\n\n"
            "**Impact:** Complete authentication failure. No users can log in or refresh tokens.\n\n"
            "**Recommendation:** Rollback the last ConfigMap change and implement canary deployments "
            "for configuration updates."
        ),
        "security_risk": (
            "**Root Cause Analysis:** Coordinated security events suggest possible account compromise. "
            "The IAM role creation, S3 policy change, and CloudTrail disabling occurred within a "
            "4-minute window from IP 198.51.100.42.\n\n"
            "**Impact:** Critical. Data exfiltration risk. Audit trail compromised.\n\n"
            "**Recommendation:** Activate incident response plan. Revoke the compromised credentials, "
            "re-enable CloudTrail, revert S3 bucket policies, and scan for data access logs."
        ),
        "disk_usage": (
            "**Root Cause Analysis:** PostgreSQL WAL file accumulation due to stalled autovacuum. "
            "Replication lag is causing WAL retention to grow at 2GB/hour.\n\n"
            "**Impact:** Database writes will fail when disk reaches 100%. ETA: ~3 hours.\n\n"
            "**Recommendation:** Manually trigger VACUUM FULL on large tables, investigate "
            "replication lag, and consider expanding the EBS volume immediately."
        ),
        "billing_alert": (
            "**Root Cause Analysis:** 14 GPU instances running ML training without spot pricing. "
            "Jobs were submitted without cost governance tags.\n\n"
            "**Impact:** $2,847 in 24 hours vs. $1,000 threshold. Projected weekly cost: $19,929.\n\n"
            "**Recommendation:** Switch to spot instances for 70% savings, implement mandatory "
            "cost tags, and set GPU instance quotas per team."
        ),
        "forecast_anomaly": (
            "**Root Cause Analysis:** Data transfer costs spiked due to cross-region replication "
            "enabled between us-east-1 and eu-west-1 five days ago.\n\n"
            "**Impact:** 38% above forecast. Additional $4,200 projected by month-end.\n\n"
            "**Recommendation:** Review cross-region replication necessity, consider using "
            "CloudFront for read-heavy workloads, or enable S3 Transfer Acceleration."
        ),
        "idle_resources": (
            "**Root Cause Analysis:** 12 instances in dev/staging environments left running after "
            "sprint demo completed 3 days ago. No active workloads detected.\n\n"
            "**Impact:** $186/day wasted = $5,580/month.\n\n"
            "**Recommendation:** Implement auto-shutdown policies for non-production environments "
            "during off-hours. Schedule instances to run only Mon-Fri 8AM-8PM."
        ),
    }
    return summaries.get(scenario["metric_name"], "AI analysis pending. Incident details are being evaluated.")


def evaluate_alerts(db: Session) -> list[Incident]:
    """
    Run the alert engine: pick random scenarios to simulate real-time detections.
    In production, this would evaluate real CloudWatch / Prometheus / billing data.
    """
    seed_default_thresholds(db)
    seed_default_contacts(db)

    thresholds = {t.metric_name: t for t in db.query(AlertThreshold).filter(AlertThreshold.enabled == True).all()}

    # Pick 2-4 random scenarios for this evaluation cycle
    num_incidents = random.randint(2, 4)
    chosen = random.sample(SIMULATED_SCENARIOS, min(num_incidents, len(SIMULATED_SCENARIOS)))

    created_incidents = []
    for scenario in chosen:
        metric = scenario["metric_name"]
        threshold = thresholds.get(metric)

        if not threshold:
            continue

        # Check if metric exceeds threshold (it always does in simulation)
        if scenario["metric_value"] >= threshold.threshold_value or threshold.unit in ("count", "$"):
            incident = Incident(
                id=str(uuid.uuid4()),
                incident_type=metric.upper(),
                severity=scenario["severity"],
                title=scenario["title"],
                description=scenario["description"],
                ai_summary=_generate_ai_summary(scenario),
                metric_value=scenario["metric_value"],
                threshold_value=threshold.threshold_value,
                resource_name=scenario.get("resource_name"),
                status="OPEN",
                created_at=datetime.utcnow(),
                updated_at=datetime.utcnow(),
            )
            db.add(incident)
            created_incidents.append(incident)
            logger.info("Incident created: %s — %s", incident.incident_type, incident.title)

    db.commit()
    for inc in created_incidents:
        db.refresh(inc)

    return created_incidents


def get_incidents(db: Session, *, status: str | None = None, limit: int = 50) -> list[Incident]:
    """Retrieve incidents with optional status filter."""
    q = db.query(Incident).order_by(Incident.created_at.desc())
    if status:
        q = q.filter(Incident.status == status)
    return q.limit(limit).all()


def get_incident(db: Session, incident_id: str) -> Incident | None:
    """Retrieve a single incident by ID."""
    return db.query(Incident).filter(Incident.id == incident_id).first()


def acknowledge_incident(db: Session, incident_id: str) -> Incident | None:
    """Mark an incident as acknowledged."""
    inc = db.query(Incident).filter(Incident.id == incident_id).first()
    if inc:
        inc.status = "ACKNOWLEDGED"
        inc.acknowledged_at = datetime.utcnow()
        inc.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(inc)
    return inc


def resolve_incident(db: Session, incident_id: str) -> Incident | None:
    """Mark an incident as resolved."""
    inc = db.query(Incident).filter(Incident.id == incident_id).first()
    if inc:
        inc.status = "RESOLVED"
        inc.resolved_at = datetime.utcnow()
        inc.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(inc)
    return inc
