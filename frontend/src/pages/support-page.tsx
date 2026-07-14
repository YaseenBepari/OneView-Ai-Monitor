import { useState, useRef, useEffect, useCallback } from "react";
import {
  Phone,
  PhoneCall,
  PhoneOff,
  PhoneMissed,
  AlertTriangle,
  Bell,
  Shield,
  Activity,
  Clock,
  CheckCircle2,
  XCircle,
  Settings,
  Users,
  Sliders,
  History,
  Radio,
  Zap,
  Send,
  Bot,
  User,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Volume2,
  Wifi,
  Server,
  DollarSign,
  Cpu,
  HardDrive,
  Key,
  Cloud,
  Trash2,
  Plus,
  RefreshCw,
  Eye,
  MessageSquare,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface Incident {
  id: string;
  incident_type: string;
  severity: string;
  title: string;
  description: string;
  ai_summary: string | null;
  metric_value: number | null;
  threshold_value: number | null;
  resource_name: string | null;
  status: string;
  acknowledged_at: string | null;
  resolved_at: string | null;
  created_at: string;
  updated_at: string;
}

interface VoiceCall {
  id: string;
  incident_id: string;
  phone_number: string;
  contact_name: string | null;
  status: string;
  duration_seconds: number | null;
  transcript: string | null;
  ai_summary: string | null;
  user_response: string | null;
  retry_count: number;
  started_at: string | null;
  ended_at: string | null;
  created_at: string;
}

interface CallHistoryEntry {
  call: VoiceCall;
  incident: Incident | null;
}

interface ThresholdConfig {
  id: string;
  metric_name: string;
  display_name: string;
  threshold_value: number;
  unit: string;
  enabled: boolean;
  category: string;
}

interface EmergencyContact {
  id: string;
  name: string;
  phone_number: string;
  email: string | null;
  role: string | null;
  priority: number;
  is_active: boolean;
  created_at: string;
}

interface Message {
  role: "user" | "ai";
  text: string;
  timestamp: number;
}

/* ------------------------------------------------------------------ */
/*  API helpers                                                        */
/* ------------------------------------------------------------------ */

const API = "http://localhost:8000/api/v1";

async function apiFetch<T>(path: string, opts?: RequestInit): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...opts,
  });
  const json = await res.json();
  return json.data;
}

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const TABS = [
  { key: "incidents", label: "Incident Voice Calls", icon: Phone },
  { key: "active", label: "Active Calls", icon: Radio },
  { key: "recent", label: "Recent Calls", icon: Clock },
  { key: "history", label: "Call History", icon: History },
  { key: "voice-settings", label: "Voice Settings", icon: Volume2 },
  { key: "escalation", label: "Escalation", icon: Zap },
  { key: "thresholds", label: "Thresholds", icon: Sliders },
  { key: "contacts", label: "Contacts", icon: Users },
] as const;

type TabKey = (typeof TABS)[number]["key"];

const SEVERITY_STYLES: Record<string, { bg: string; text: string; border: string; dot: string }> = {
  CRITICAL: { bg: "bg-red-500/10", text: "text-red-400", border: "border-red-500/30", dot: "bg-red-500" },
  HIGH: { bg: "bg-orange-500/10", text: "text-orange-400", border: "border-orange-500/30", dot: "bg-orange-500" },
  MEDIUM: { bg: "bg-yellow-500/10", text: "text-yellow-400", border: "border-yellow-500/30", dot: "bg-yellow-500" },
  LOW: { bg: "bg-blue-500/10", text: "text-blue-400", border: "border-blue-500/30", dot: "bg-blue-500" },
};

const STATUS_STYLES: Record<string, { bg: string; text: string }> = {
  OPEN: { bg: "bg-red-500/20", text: "text-red-400" },
  CALLING: { bg: "bg-purple-500/20", text: "text-purple-400" },
  ACKNOWLEDGED: { bg: "bg-blue-500/20", text: "text-blue-400" },
  RESOLVED: { bg: "bg-emerald-500/20", text: "text-emerald-400" },
  COMPLETED: { bg: "bg-emerald-500/20", text: "text-emerald-400" },
  QUEUED: { bg: "bg-yellow-500/20", text: "text-yellow-400" },
  RINGING: { bg: "bg-purple-500/20", text: "text-purple-400" },
  IN_PROGRESS: { bg: "bg-blue-500/20", text: "text-blue-400" },
  FAILED: { bg: "bg-red-500/20", text: "text-red-400" },
  NO_ANSWER: { bg: "bg-slate-500/20", text: "text-slate-400" },
};

const INCIDENT_ICONS: Record<string, typeof Cpu> = {
  EC2_COST_SPIKE: DollarSign,
  CPU_USAGE: Cpu,
  MEMORY_USAGE: Activity,
  DISK_USAGE: HardDrive,
  API_KEY_ABUSE: Key,
  BUDGET_THRESHOLD: DollarSign,
  IDLE_RESOURCES: Cloud,
  SECURITY_RISK: Shield,
  FORECAST_ANOMALY: Activity,
  K8S_POD_CRASH: Server,
  SERVICE_DOWNTIME: Wifi,
  BILLING_ALERT: DollarSign,
};

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function formatDuration(seconds: number | null): string {
  if (!seconds) return "—";
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

/* ------------------------------------------------------------------ */
/*  Severity badge                                                     */
/* ------------------------------------------------------------------ */

function SeverityBadge({ severity }: { severity: string }) {
  const s = SEVERITY_STYLES[severity] || SEVERITY_STYLES.MEDIUM;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${s.bg} ${s.text} ${s.border} border`}>
      <span className={`size-1.5 rounded-full ${s.dot} animate-pulse`} />
      {severity}
    </span>
  );
}

function StatusBadge({ status }: { status: string }) {
  const s = STATUS_STYLES[status] || STATUS_STYLES.OPEN;
  return (
    <span className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${s.bg} ${s.text}`}>
      {status.replace("_", " ")}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Glass card wrapper                                                 */
/* ------------------------------------------------------------------ */

function GlassCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`rounded-2xl border border-white/[0.06] bg-gradient-to-br from-slate-900/80 to-slate-950/90 p-5 shadow-xl shadow-black/20 backdrop-blur-xl ${className}`}>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  MAIN COMPONENT                                                     */
/* ------------------------------------------------------------------ */

export function SupportPage() {
  const [tab, setTab] = useState<TabKey>("incidents");
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [callHistory, setCallHistory] = useState<CallHistoryEntry[]>([]);
  const [thresholds, setThresholds] = useState<ThresholdConfig[]>([]);
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [loading, setLoading] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [expandedIncident, setExpandedIncident] = useState<string | null>(null);
  const [expandedCall, setExpandedCall] = useState<string | null>(null);
  const [showChat, setShowChat] = useState(false);

  // Voice settings state
  const [voiceSpeed, setVoiceSpeed] = useState(1.0);
  const [voiceTone, setVoiceTone] = useState("professional");
  const [notifDelay, setNotifDelay] = useState(30);
  const [maxRetry, setMaxRetry] = useState(3);
  const [autoEscalate, setAutoEscalate] = useState(300);

  // New contact form
  const [newContact, setNewContact] = useState({ name: "", phone_number: "", email: "", role: "", priority: 1 });

  // Chat state
  const [chatMessages, setChatMessages] = useState<Message[]>([
    { role: "ai", text: "Hi! I'm the OneView AI Support Assistant. I can help you with cost optimization, API key management, billing questions, and dashboard navigation. What can I help you with?", timestamp: Date.now() },
  ]);
  const [chatInput, setChatInput] = useState("");
  const chatBottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  /* ---- data fetching ---- */

  const fetchIncidents = useCallback(async () => {
    try {
      const data = await apiFetch<Incident[]>("/incidents?limit=100");
      setIncidents(data || []);
    } catch { setIncidents([]); }
  }, []);

  const fetchCallHistory = useCallback(async () => {
    try {
      const data = await apiFetch<CallHistoryEntry[]>("/call-history?limit=100");
      setCallHistory(data || []);
    } catch { setCallHistory([]); }
  }, []);

  const fetchThresholds = useCallback(async () => {
    try {
      const data = await apiFetch<ThresholdConfig[]>("/thresholds");
      setThresholds(data || []);
    } catch { setThresholds([]); }
  }, []);

  const fetchContacts = useCallback(async () => {
    try {
      const data = await apiFetch<EmergencyContact[]>("/contacts");
      setContacts(data || []);
    } catch { setContacts([]); }
  }, []);

  useEffect(() => {
    setLoading(true);
    Promise.all([fetchIncidents(), fetchCallHistory(), fetchThresholds(), fetchContacts()]).finally(() => setLoading(false));
  }, [fetchIncidents, fetchCallHistory, fetchThresholds, fetchContacts]);

  /* ---- actions ---- */

  const handleEvaluate = async () => {
    setEvaluating(true);
    try {
      await apiFetch("/incidents/evaluate", { method: "POST" });
      await Promise.all([fetchIncidents(), fetchCallHistory()]);
    } catch (e) { console.error("Evaluation failed", e); }
    setEvaluating(false);
  };

  const handleAcknowledge = async (id: string) => {
    await apiFetch(`/incidents/${id}/acknowledge`, { method: "PATCH" });
    await fetchIncidents();
  };

  const handleResolve = async (id: string) => {
    await apiFetch(`/incidents/${id}/resolve`, { method: "PATCH" });
    await fetchIncidents();
  };

  const handleCall = async (incidentId: string) => {
    await apiFetch("/voice/call", { method: "POST", body: JSON.stringify({ incident_id: incidentId }) });
    await Promise.all([fetchIncidents(), fetchCallHistory()]);
  };

  const handleThresholdUpdate = async (metricName: string, value: number | null, enabled: boolean | null) => {
    await apiFetch(`/thresholds/${metricName}`, {
      method: "PUT",
      body: JSON.stringify({ threshold_value: value, enabled }),
    });
    await fetchThresholds();
  };

  const handleAddContact = async () => {
    if (!newContact.name || !newContact.phone_number) return;
    await apiFetch("/contacts", { method: "POST", body: JSON.stringify(newContact) });
    setNewContact({ name: "", phone_number: "", email: "", role: "", priority: 1 });
    await fetchContacts();
  };

  const handleDeleteContact = async (id: string) => {
    await apiFetch(`/contacts/${id}`, { method: "DELETE" });
    await fetchContacts();
  };

  /* ---- chat ---- */
  const aiResponses: Record<string, string> = {
    cost: "To analyze your cloud costs, navigate to the Overview page. You can filter by date range using the controls in the top navigation bar. For detailed breakdowns, visit the Teams or Applications pages.",
    key: "For API key management, visit the API Key Health page. You can add keys, run live health checks, and monitor quotas. All keys are stored locally in your browser and never sent to any server.",
    billing: "Billing data is aggregated from all connected providers. Check the Optimization Center for savings opportunities. You can also set up alerts to monitor quota usage.",
    forecast: "Our forecasting engine uses linear regression on your historical spend data. Visit the Forecasts page to see projected costs for the next 3 months with confidence intervals.",
    anomaly: "Anomalies are detected using Z-score analysis on your cost patterns. The Anomalies page shows spikes, drops, and trend changes with severity ratings and recommended actions.",
    help: "I can help with: cost analysis, API key management, billing & quotas, forecasting, anomaly detection, team management, and optimization recommendations. Just ask!",
  };

  function getResponse(text: string): string {
    const lower = text.toLowerCase();
    for (const [keyword, response] of Object.entries(aiResponses)) {
      if (lower.includes(keyword)) return response;
    }
    return "I understand your question. For the most accurate answer, I'd recommend checking our documentation or contacting our team at support@finops.dev. Is there anything else I can help with?";
  }

  function handleChatSend() {
    if (!chatInput.trim()) return;
    const userMsg: Message = { role: "user", text: chatInput.trim(), timestamp: Date.now() };
    setChatMessages((prev) => [...prev, userMsg]);
    setChatInput("");
    setTimeout(() => {
      setChatMessages((prev) => [...prev, { role: "ai", text: getResponse(userMsg.text), timestamp: Date.now() }]);
    }, 600);
  }

  /* ---- derived data ---- */
  const activeCalls = callHistory.filter((e) => ["QUEUED", "RINGING", "IN_PROGRESS"].includes(e.call.status));
  const recentCalls = callHistory.filter((e) => {
    const diff = Date.now() - new Date(e.call.created_at).getTime();
    return diff < 24 * 60 * 60 * 1000;
  });

  const openIncidents = incidents.filter((i) => i.status === "OPEN" || i.status === "CALLING");
  const criticalCount = incidents.filter((i) => i.severity === "CRITICAL" && i.status !== "RESOLVED").length;

  /* ------------------------------------------------------------------ */
  /*  RENDER                                                             */
  /* ------------------------------------------------------------------ */

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-violet-400">Support Center</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl bg-gradient-to-r from-white via-violet-200 to-violet-400 bg-clip-text text-transparent">
            AI Incident Voice Calls
          </h1>
          <p className="mt-2 text-sm text-slate-400 flex items-center gap-3 flex-wrap">
            <span className="inline-flex items-center gap-1 rounded-md bg-violet-500/20 px-2 py-0.5 text-xs font-semibold text-violet-300 border border-violet-500/20">
              <Sparkles className="size-3" />AI Voice Agent
            </span>
            {criticalCount > 0 && (
              <span className="inline-flex items-center gap-1 rounded-md bg-red-500/20 px-2 py-0.5 text-xs font-bold text-red-400 border border-red-500/20 animate-pulse">
                <AlertTriangle className="size-3" />{criticalCount} Critical
              </span>
            )}
            <span className="text-slate-500">{incidents.length} total incidents • {callHistory.length} calls made</span>
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => { fetchIncidents(); fetchCallHistory(); }}
            className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/50 px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-700/50 transition-all"
          >
            <RefreshCw className="size-4" /> Refresh
          </button>
          <button
            onClick={handleEvaluate}
            disabled={evaluating}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40 hover:from-violet-500 hover:to-purple-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {evaluating ? (
              <><RefreshCw className="size-4 animate-spin" /> Evaluating...</>
            ) : (
              <><Zap className="size-4" /> Trigger Evaluation</>
            )}
          </button>
        </div>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Open Alerts", value: openIncidents.length, icon: Bell, color: "from-red-500/20 to-orange-500/10 border-red-500/20", textColor: "text-red-400" },
          { label: "Active Calls", value: activeCalls.length, icon: PhoneCall, color: "from-violet-500/20 to-purple-500/10 border-violet-500/20", textColor: "text-violet-400" },
          { label: "Calls Today", value: recentCalls.length, icon: Phone, color: "from-blue-500/20 to-cyan-500/10 border-blue-500/20", textColor: "text-blue-400" },
          { label: "Resolved", value: incidents.filter((i) => i.status === "RESOLVED").length, icon: CheckCircle2, color: "from-emerald-500/20 to-green-500/10 border-emerald-500/20", textColor: "text-emerald-400" },
        ].map((stat) => (
          <div key={stat.label} className={`rounded-2xl border bg-gradient-to-br ${stat.color} p-4 backdrop-blur-xl`}>
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">{stat.label}</p>
              <stat.icon className={`size-5 ${stat.textColor}`} />
            </div>
            <p className={`mt-2 text-3xl font-black ${stat.textColor}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Tab navigation */}
      <div className="flex gap-1 overflow-x-auto rounded-2xl border border-white/[0.06] bg-slate-900/60 p-1.5 backdrop-blur-xl scrollbar-hide">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-xs font-semibold transition-all ${
              tab === t.key
                ? "bg-gradient-to-r from-violet-600/80 to-purple-600/80 text-white shadow-lg shadow-violet-500/20"
                : "text-slate-400 hover:bg-slate-800/60 hover:text-slate-200"
            }`}
          >
            <t.icon className="size-4" />
            <span className="hidden sm:inline">{t.label}</span>
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="min-h-[500px]">
        {/* ---- TAB: Incident Voice Calls ---- */}
        {tab === "incidents" && (
          <div className="space-y-3">
            {loading ? (
              <GlassCard><p className="text-center text-slate-500 py-12">Loading incidents...</p></GlassCard>
            ) : incidents.length === 0 ? (
              <GlassCard>
                <div className="text-center py-16">
                  <Shield className="size-16 mx-auto text-slate-700 mb-4" />
                  <h3 className="text-lg font-bold text-slate-400">No Incidents Detected</h3>
                  <p className="text-sm text-slate-500 mt-2 max-w-md mx-auto">
                    Click "Trigger Evaluation" to run the alert engine and simulate incident detection.
                  </p>
                </div>
              </GlassCard>
            ) : (
              incidents.map((inc) => {
                const IconComp = INCIDENT_ICONS[inc.incident_type] || AlertTriangle;
                const sev = SEVERITY_STYLES[inc.severity] || SEVERITY_STYLES.MEDIUM;
                const expanded = expandedIncident === inc.id;
                return (
                  <GlassCard key={inc.id} className={`border-l-2 ${sev.border} transition-all hover:border-l-4`}>
                    <div className="flex items-start gap-4">
                      <div className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${sev.bg} ${sev.text}`}>
                        <IconComp className="size-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h3 className="text-sm font-bold text-white leading-tight">{inc.title}</h3>
                            <div className="mt-1.5 flex items-center gap-2 flex-wrap">
                              <SeverityBadge severity={inc.severity} />
                              <StatusBadge status={inc.status} />
                              <span className="text-[11px] text-slate-500">{timeAgo(inc.created_at)}</span>
                              {inc.resource_name && (
                                <span className="text-[11px] text-slate-500 flex items-center gap-1">
                                  <Server className="size-3" />{inc.resource_name}
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {inc.status === "OPEN" && (
                              <>
                                <button onClick={() => handleCall(inc.id)} className="flex items-center gap-1 rounded-lg bg-violet-600/80 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-violet-500 transition-colors" title="Initiate voice call">
                                  <Phone className="size-3" /> Call
                                </button>
                                <button onClick={() => handleAcknowledge(inc.id)} className="flex items-center gap-1 rounded-lg bg-blue-600/60 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-blue-500 transition-colors" title="Acknowledge">
                                  <CheckCircle2 className="size-3" /> Ack
                                </button>
                              </>
                            )}
                            {(inc.status === "OPEN" || inc.status === "ACKNOWLEDGED" || inc.status === "CALLING") && (
                              <button onClick={() => handleResolve(inc.id)} className="flex items-center gap-1 rounded-lg bg-emerald-600/60 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-500 transition-colors" title="Resolve">
                                <XCircle className="size-3" /> Resolve
                              </button>
                            )}
                            <button onClick={() => setExpandedIncident(expanded ? null : inc.id)} className="rounded-lg bg-slate-800 p-1.5 text-slate-400 hover:text-white transition-colors">
                              {expanded ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
                            </button>
                          </div>
                        </div>
                        <p className="mt-2 text-xs text-slate-400 leading-relaxed line-clamp-2">{inc.description}</p>

                        {expanded && (
                          <div className="mt-4 space-y-3 border-t border-white/[0.05] pt-4">
                            {inc.metric_value !== null && (
                              <div className="flex gap-4 text-xs">
                                <span className="text-slate-500">Metric Value:</span>
                                <span className={`font-bold ${sev.text}`}>{inc.metric_value}{inc.threshold_value ? ` / ${inc.threshold_value}` : ""}</span>
                              </div>
                            )}
                            {inc.ai_summary && (
                              <div className="rounded-xl bg-slate-800/50 border border-white/[0.04] p-4">
                                <p className="text-[10px] font-bold uppercase tracking-widest text-violet-400 mb-2 flex items-center gap-1.5">
                                  <Sparkles className="size-3" /> AI Analysis
                                </p>
                                <div className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">{inc.ai_summary}</div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </GlassCard>
                );
              })
            )}
          </div>
        )}

        {/* ---- TAB: Active Calls ---- */}
        {tab === "active" && (
          <div className="space-y-3">
            {activeCalls.length === 0 ? (
              <GlassCard>
                <div className="text-center py-16">
                  <PhoneOff className="size-16 mx-auto text-slate-700 mb-4" />
                  <h3 className="text-lg font-bold text-slate-400">No Active Calls</h3>
                  <p className="text-sm text-slate-500 mt-2">Voice calls are initiated automatically when critical incidents are detected.</p>
                </div>
              </GlassCard>
            ) : (
              activeCalls.map((entry) => (
                <GlassCard key={entry.call.id} className="border-l-2 border-violet-500/40">
                  <div className="flex items-center gap-4">
                    <div className="relative">
                      <div className="flex size-12 items-center justify-center rounded-full bg-violet-500/20 text-violet-400">
                        <PhoneCall className="size-6" />
                      </div>
                      <span className="absolute -top-0.5 -right-0.5 size-3 rounded-full bg-violet-500 animate-ping" />
                      <span className="absolute -top-0.5 -right-0.5 size-3 rounded-full bg-violet-500" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-sm font-bold text-white">{entry.call.contact_name || "Unknown"}</h3>
                      <p className="text-xs text-slate-400">{entry.call.phone_number} • {entry.incident?.title}</p>
                    </div>
                    <StatusBadge status={entry.call.status} />
                  </div>
                </GlassCard>
              ))
            )}
          </div>
        )}

        {/* ---- TAB: Recent Calls ---- */}
        {tab === "recent" && (
          <div className="space-y-3">
            {recentCalls.length === 0 ? (
              <GlassCard>
                <div className="text-center py-16">
                  <Clock className="size-16 mx-auto text-slate-700 mb-4" />
                  <h3 className="text-lg font-bold text-slate-400">No Recent Calls</h3>
                  <p className="text-sm text-slate-500 mt-2">Calls from the last 24 hours will appear here.</p>
                </div>
              </GlassCard>
            ) : (
              recentCalls.map((entry) => (
                <GlassCard key={entry.call.id}>
                  <div className="flex items-center gap-4">
                    <div className={`flex size-10 items-center justify-center rounded-xl ${entry.call.user_response === "ACKNOWLEDGED" ? "bg-emerald-500/20 text-emerald-400" : entry.call.user_response === "ESCALATED" ? "bg-orange-500/20 text-orange-400" : "bg-slate-700/50 text-slate-400"}`}>
                      {entry.call.user_response === "ACKNOWLEDGED" ? <CheckCircle2 className="size-5" /> : entry.call.user_response === "ESCALATED" ? <Zap className="size-5" /> : <PhoneMissed className="size-5" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-bold text-white truncate">{entry.incident?.title || "Unknown Incident"}</h3>
                      <p className="text-xs text-slate-400 mt-0.5">{entry.call.contact_name} • {formatDuration(entry.call.duration_seconds)} • {timeAgo(entry.call.created_at)}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <StatusBadge status={entry.call.user_response || entry.call.status} />
                    </div>
                  </div>
                </GlassCard>
              ))
            )}
          </div>
        )}

        {/* ---- TAB: Call History ---- */}
        {tab === "history" && (
          <div className="space-y-3">
            {callHistory.length === 0 ? (
              <GlassCard>
                <div className="text-center py-16">
                  <History className="size-16 mx-auto text-slate-700 mb-4" />
                  <h3 className="text-lg font-bold text-slate-400">No Call History</h3>
                  <p className="text-sm text-slate-500 mt-2">Completed voice calls will appear here with full transcripts.</p>
                </div>
              </GlassCard>
            ) : (
              callHistory.map((entry) => {
                const expanded = expandedCall === entry.call.id;
                return (
                  <GlassCard key={entry.call.id}>
                    <div className="flex items-start gap-4 cursor-pointer" onClick={() => setExpandedCall(expanded ? null : entry.call.id)}>
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-slate-400">
                        <Phone className="size-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="text-sm font-bold text-white">{entry.incident?.title || "Unknown"}</h3>
                            <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-2 flex-wrap">
                              <span>{entry.call.contact_name}</span>
                              <span>•</span>
                              <span>{entry.call.phone_number}</span>
                              <span>•</span>
                              <span>{formatDuration(entry.call.duration_seconds)}</span>
                              <span>•</span>
                              <span>{timeAgo(entry.call.created_at)}</span>
                            </p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {entry.incident && <SeverityBadge severity={entry.incident.severity} />}
                            <StatusBadge status={entry.call.user_response || entry.call.status} />
                            {expanded ? <ChevronUp className="size-4 text-slate-500" /> : <ChevronDown className="size-4 text-slate-500" />}
                          </div>
                        </div>
                      </div>
                    </div>

                    {expanded && (
                      <div className="mt-4 space-y-3 border-t border-white/[0.05] pt-4">
                        {entry.call.ai_summary && (
                          <div className="rounded-xl bg-violet-500/[0.06] border border-violet-500/10 p-3">
                            <p className="text-[10px] font-bold uppercase tracking-widest text-violet-400 mb-1.5 flex items-center gap-1.5">
                              <Sparkles className="size-3" /> Call Summary
                            </p>
                            <p className="text-xs text-slate-300">{entry.call.ai_summary}</p>
                          </div>
                        )}
                        {entry.call.transcript && (
                          <div className="rounded-xl bg-slate-800/50 border border-white/[0.04] p-4 max-h-80 overflow-y-auto">
                            <p className="text-[10px] font-bold uppercase tracking-widest text-blue-400 mb-3 flex items-center gap-1.5">
                              <MessageSquare className="size-3" /> Full Transcript
                            </p>
                            <div className="space-y-3">
                              {entry.call.transcript.split("\n\n").map((line, i) => {
                                const isAI = line.startsWith("[AI]");
                                const text = line.replace(/^\[(AI|[^\]]+)\]\s*/, "");
                                const speaker = line.match(/^\[([^\]]+)\]/)?.[1] || "System";
                                return (
                                  <div key={i} className={`flex gap-3 ${isAI ? "" : "flex-row-reverse"}`}>
                                    <div className={`flex size-7 shrink-0 items-center justify-center rounded-full text-white text-[10px] font-bold ${isAI ? "bg-gradient-to-br from-violet-500 to-purple-600" : "bg-blue-600"}`}>
                                      {isAI ? <Bot className="size-3.5" /> : speaker[0]}
                                    </div>
                                    <div className={`max-w-[80%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed ${isAI ? "bg-slate-700/50 text-slate-200" : "bg-blue-600/80 text-white"}`}>
                                      {text}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </GlassCard>
                );
              })
            )}
          </div>
        )}

        {/* ---- TAB: Voice Settings ---- */}
        {tab === "voice-settings" && (
          <GlassCard>
            <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2"><Volume2 className="size-5 text-violet-400" /> Voice Settings</h2>
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">AI Voice Speed</label>
                <div className="mt-2 flex items-center gap-3">
                  <input type="range" min="0.5" max="2" step="0.1" value={voiceSpeed} onChange={(e) => setVoiceSpeed(Number(e.target.value))} className="flex-1 accent-violet-500" />
                  <span className="text-sm font-bold text-violet-400 w-10 text-right">{voiceSpeed}x</span>
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Voice Tone</label>
                <select value={voiceTone} onChange={(e) => setVoiceTone(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-800/50 px-4 py-2.5 text-sm text-white">
                  <option value="professional">Professional</option>
                  <option value="friendly">Friendly</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Notification Delay (seconds)</label>
                <div className="mt-2 flex items-center gap-3">
                  <input type="range" min="0" max="300" step="10" value={notifDelay} onChange={(e) => setNotifDelay(Number(e.target.value))} className="flex-1 accent-violet-500" />
                  <span className="text-sm font-bold text-violet-400 w-12 text-right">{notifDelay}s</span>
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Maximum Retry Count</label>
                <div className="mt-2 flex items-center gap-3">
                  <input type="range" min="0" max="10" step="1" value={maxRetry} onChange={(e) => setMaxRetry(Number(e.target.value))} className="flex-1 accent-violet-500" />
                  <span className="text-sm font-bold text-violet-400 w-10 text-right">{maxRetry}</span>
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Auto-Escalate After (seconds)</label>
                <div className="mt-2 flex items-center gap-3">
                  <input type="range" min="60" max="3600" step="60" value={autoEscalate} onChange={(e) => setAutoEscalate(Number(e.target.value))} className="flex-1 accent-violet-500" />
                  <span className="text-sm font-bold text-violet-400 w-16 text-right">{Math.floor(autoEscalate / 60)}m</span>
                </div>
              </div>
            </div>
            <div className="mt-6 flex justify-end">
              <button className="rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-violet-500/20 hover:shadow-violet-500/40 transition-all">
                Save Settings
              </button>
            </div>
          </GlassCard>
        )}

        {/* ---- TAB: Escalation Settings ---- */}
        {tab === "escalation" && (
          <GlassCard>
            <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2"><Zap className="size-5 text-orange-400" /> Escalation Rules</h2>
            <div className="space-y-4">
              {[
                { severity: "CRITICAL", wait: "2 min", escalateTo: "Priority 1 + 2", autoTicket: true },
                { severity: "HIGH", wait: "5 min", escalateTo: "Priority 1", autoTicket: true },
                { severity: "MEDIUM", wait: "15 min", escalateTo: "Priority 1", autoTicket: false },
                { severity: "LOW", wait: "30 min", escalateTo: "None", autoTicket: false },
              ].map((rule) => {
                const sev = SEVERITY_STYLES[rule.severity] || SEVERITY_STYLES.MEDIUM;
                return (
                  <div key={rule.severity} className={`flex items-center gap-4 rounded-xl border ${sev.border} ${sev.bg} p-4`}>
                    <SeverityBadge severity={rule.severity} />
                    <div className="flex-1 grid grid-cols-3 gap-4 text-xs">
                      <div>
                        <span className="text-slate-500">Max Wait</span>
                        <p className="font-bold text-white mt-0.5">{rule.wait}</p>
                      </div>
                      <div>
                        <span className="text-slate-500">Escalate To</span>
                        <p className="font-bold text-white mt-0.5">{rule.escalateTo}</p>
                      </div>
                      <div>
                        <span className="text-slate-500">Auto Ticket</span>
                        <p className={`font-bold mt-0.5 ${rule.autoTicket ? "text-emerald-400" : "text-slate-500"}`}>{rule.autoTicket ? "Yes" : "No"}</p>
                      </div>
                    </div>
                    <button className="rounded-lg bg-slate-800 px-3 py-1.5 text-[11px] font-semibold text-slate-400 hover:text-white hover:bg-slate-700 transition-colors">
                      <Settings className="size-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
            <div className="mt-6 rounded-xl border border-white/[0.05] bg-slate-800/30 p-4">
              <h3 className="text-sm font-bold text-white mb-2">Supported Commands</h3>
              <div className="flex flex-wrap gap-2">
                {["Explain", "Repeat", "Ignore", "Create Jira Ticket", "Email Report", "Open Dashboard", "Generate Cost Report"].map((cmd) => (
                  <span key={cmd} className="rounded-lg border border-slate-700 bg-slate-800/50 px-3 py-1.5 text-xs font-medium text-slate-300">{cmd}</span>
                ))}
              </div>
            </div>
          </GlassCard>
        )}

        {/* ---- TAB: Thresholds ---- */}
        {tab === "thresholds" && (
          <div className="space-y-3">
            {thresholds.length === 0 ? (
              <GlassCard><p className="text-center text-slate-500 py-12">Loading thresholds...</p></GlassCard>
            ) : (
              <>
                {["cost", "infrastructure", "security"].map((category) => {
                  const catThresholds = thresholds.filter((t) => t.category === category);
                  if (catThresholds.length === 0) return null;
                  return (
                    <GlassCard key={category}>
                      <h3 className="text-sm font-bold text-white mb-4 uppercase tracking-wider flex items-center gap-2">
                        {category === "cost" && <DollarSign className="size-4 text-green-400" />}
                        {category === "infrastructure" && <Server className="size-4 text-blue-400" />}
                        {category === "security" && <Shield className="size-4 text-red-400" />}
                        {category}
                      </h3>
                      <div className="space-y-4">
                        {catThresholds.map((t) => (
                          <div key={t.id} className="flex items-center gap-4">
                            <button
                              onClick={() => handleThresholdUpdate(t.metric_name, null, !t.enabled)}
                              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${t.enabled ? "bg-violet-600" : "bg-slate-700"}`}
                            >
                              <span className={`pointer-events-none inline-block size-5 rounded-full bg-white shadow-lg transform transition-transform duration-200 ${t.enabled ? "translate-x-5" : "translate-x-0"}`} />
                            </button>
                            <div className="flex-1 min-w-0">
                              <p className={`text-sm font-semibold ${t.enabled ? "text-white" : "text-slate-500"}`}>{t.display_name}</p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <input
                                type="number"
                                value={t.threshold_value}
                                onChange={(e) => handleThresholdUpdate(t.metric_name, Number(e.target.value), null)}
                                className="w-20 rounded-lg border border-slate-700 bg-slate-800/50 px-3 py-1.5 text-sm text-right font-mono text-white disabled:opacity-40"
                                disabled={!t.enabled}
                              />
                              <span className="text-xs text-slate-500 w-8">{t.unit}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </GlassCard>
                  );
                })}
              </>
            )}
          </div>
        )}

        {/* ---- TAB: Emergency Contacts ---- */}
        {tab === "contacts" && (
          <div className="space-y-4">
            {/* Existing contacts */}
            {contacts.length > 0 && (
              <div className="space-y-3">
                {contacts.map((c, i) => (
                  <GlassCard key={c.id}>
                    <div className="flex items-center gap-4">
                      <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500/20 to-purple-500/10 text-violet-400 font-bold text-lg">
                        {i + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-bold text-white">{c.name}</h3>
                          {c.role && <span className="rounded-md bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-slate-400">{c.role}</span>}
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">{c.phone_number}{c.email ? ` • ${c.email}` : ""}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="rounded-full bg-violet-500/20 px-2.5 py-0.5 text-[10px] font-bold text-violet-400">Priority {c.priority}</span>
                        <button onClick={() => handleDeleteContact(c.id)} className="rounded-lg bg-red-500/10 p-2 text-red-400 hover:bg-red-500/20 transition-colors" title="Remove contact">
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    </div>
                  </GlassCard>
                ))}
              </div>
            )}

            {/* Add new contact form */}
            <GlassCard>
              <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2"><Plus className="size-4 text-violet-400" /> Add Emergency Contact</h3>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <input placeholder="Name *" value={newContact.name} onChange={(e) => setNewContact({ ...newContact, name: e.target.value })} className="rounded-xl border border-slate-700 bg-slate-800/50 px-4 py-2.5 text-sm text-white placeholder:text-slate-600" />
                <input placeholder="Phone Number *" value={newContact.phone_number} onChange={(e) => setNewContact({ ...newContact, phone_number: e.target.value })} className="rounded-xl border border-slate-700 bg-slate-800/50 px-4 py-2.5 text-sm text-white placeholder:text-slate-600" />
                <input placeholder="Email" value={newContact.email} onChange={(e) => setNewContact({ ...newContact, email: e.target.value })} className="rounded-xl border border-slate-700 bg-slate-800/50 px-4 py-2.5 text-sm text-white placeholder:text-slate-600" />
                <input placeholder="Role (e.g. DevOps Lead)" value={newContact.role} onChange={(e) => setNewContact({ ...newContact, role: e.target.value })} className="rounded-xl border border-slate-700 bg-slate-800/50 px-4 py-2.5 text-sm text-white placeholder:text-slate-600" />
                <input type="number" placeholder="Priority" min={1} max={10} value={newContact.priority} onChange={(e) => setNewContact({ ...newContact, priority: Number(e.target.value) })} className="rounded-xl border border-slate-700 bg-slate-800/50 px-4 py-2.5 text-sm text-white placeholder:text-slate-600" />
                <button onClick={handleAddContact} disabled={!newContact.name || !newContact.phone_number} className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-violet-500/20 hover:shadow-violet-500/40 transition-all disabled:opacity-40 disabled:cursor-not-allowed">
                  <Plus className="size-4" /> Add Contact
                </button>
              </div>
            </GlassCard>
          </div>
        )}
      </div>

      {/* ---- Collapsible AI Chat ---- */}
      <div className="border-t border-white/[0.06] pt-4">
        <button onClick={() => setShowChat(!showChat)} className="flex w-full items-center justify-between rounded-xl bg-slate-900/60 border border-white/[0.06] px-4 py-3 text-sm font-semibold text-slate-300 hover:bg-slate-800/60 transition-all">
          <span className="flex items-center gap-2">
            <Bot className="size-5 text-violet-400" />
            AI Support Chat
          </span>
          {showChat ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
        </button>
        {showChat && (
          <div className="mt-2 rounded-xl border border-white/[0.06] bg-slate-950/80 backdrop-blur-xl flex flex-col" style={{ height: 360 }}>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {chatMessages.map((m, i) => (
                <div key={i} className={`flex gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}>
                  <div className={`flex size-7 shrink-0 items-center justify-center rounded-full text-white ${m.role === "ai" ? "bg-gradient-to-br from-violet-500 to-purple-600" : "bg-blue-600"}`}>
                    {m.role === "ai" ? <Bot className="size-3.5" /> : <User className="size-3.5" />}
                  </div>
                  <div className={`max-w-sm rounded-xl px-3.5 py-2.5 text-xs leading-relaxed ${m.role === "ai" ? "bg-slate-800/80 text-slate-300" : "bg-blue-600 text-white"}`}>
                    {m.text}
                  </div>
                </div>
              ))}
              <div ref={chatBottomRef} />
            </div>
            <div className="border-t border-white/[0.06] p-3">
              <form onSubmit={(e) => { e.preventDefault(); handleChatSend(); }} className="flex gap-2">
                <input value={chatInput} onChange={(e) => setChatInput(e.target.value)} placeholder="Ask about costs, keys, billing..." className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white placeholder:text-slate-600" />
                <button type="submit" className="rounded-lg bg-violet-600 px-3 py-2 text-white hover:bg-violet-500 transition-colors"><Send className="size-4" /></button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
