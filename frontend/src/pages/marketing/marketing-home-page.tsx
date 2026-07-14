import { useState } from "react";
import { ArrowRight, ChevronRight, Lock, Shield, Activity, Server, Key, Layers, Zap, Globe, ChevronDown, XCircle, CheckCircle, MapPin, MessageSquare, Mail, Search, Eye, Cpu, Mic, Brain, Cloud, Code, Bot, BarChart3, Fingerprint, Webhook } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/auth-context";

export function MarketingHomePage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [demoRunning, setDemoRunning] = useState(false);
  const [demoLogs, setDemoLogs] = useState<string[]>([]);

  const handleStartFree = () => {
    login("demo@company.com", "demo");
    navigate("/overview");
  };

  const runDemo = () => {
    setDemoRunning(true);
    setDemoLogs([]);
    const logs = [
      "[vault] Incoming key registration...",
      "encrypt(raw_key, AES-256-GCM)",
      "OK Encrypted: sk-**************3xQ",
      "[vault] Writing to secure storage...",
      "OK Stored in org:prod-team (row_id: 7f2a)",
      "[rls] Policy check passed for user:admin",
      "validate(provider_key: openai-prod)",
      "OK OpenAI GPT-4: 200 OK - 42ms",
      "OK Anthropic Sonnet: 200 OK - 89ms",
      "WARN Gemini Pro: 429 - quota exceeded",
      "[alert] Owner notified via Slack webhook",
      "All checks complete. 2 healthy, 1 warning.",
    ];
    logs.forEach((log, i) => {
      setTimeout(() => {
        setDemoLogs((prev) => [...prev, log]);
        if (i === logs.length - 1) setDemoRunning(false);
      }, (i + 1) * 400);
    });
  };

  const faqs = [
    { q: "What does One View Ai Monitor do?", a: "One View Ai Monitor is a secure API key management and monitoring platform. It helps developers and teams store API keys, validate provider health, track quota and credit metadata, organize keys by workspace, and receive alerts when credentials need attention." },
    { q: "Can One View Ai Monitor track API credits, quota, and usage?", a: "Yes, when a provider exposes quota, credit, usage, or reset-window data through official APIs. For providers that do not expose billing data, One View Ai Monitor still validates key health and stores the safest available provider metadata." },
    { q: "Which API providers are supported?", a: "The platform includes adapters and setup guides for providers such as OpenAI, Gemini, Anthropic Claude, ElevenLabs, SerpApi, Google Custom Search, Apify, Brave Search, Twilio, SendGrid, Cloudflare, GitHub, Deepgram, AssemblyAI, Replicate, Hugging Face, and more." },
    { q: "Is One View Ai Monitor free to use?", a: "Yes. The free workspace supports up to 30 stored API keys with no payment gateway or credit card requirement." },
    { q: "Does One View Ai Monitor support Slack and Discord alerts?", a: "Yes. Teams can configure a Slack or Discord webhook so failed validations, quota warnings, and security states can be routed to the channel where the team already works." },
    { q: "Can normal browser clients read stored API keys?", a: "No. The normal dashboard returns masked key data and safe metadata. Stored keys are encrypted at rest, protected by database rules, and only handled through authorized flows." },
  ];

  /* ─── Featured providers (top row with badges) ─── */
  const featured = [
    { name: "OpenAI", desc: "Models, usage, project health", badge: "Core Adapter", badgeColor: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400", icon: <Bot className="w-5 h-5" />, iconBg: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400" },
    { name: "Gemini", desc: "Google AI model checks", badge: "Quota Ready", badgeColor: "bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400", icon: <Brain className="w-5 h-5" />, iconBg: "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400" },
    { name: "ElevenLabs", desc: "Voice quota and account checks", badge: "Usage Aware", badgeColor: "bg-violet-100 text-violet-700 dark:bg-violet-500/10 dark:text-violet-400", icon: <Mic className="w-5 h-5" />, iconBg: "bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400" },
    { name: "SerpApi", desc: "Search quota monitoring", badge: "Search Adapter", badgeColor: "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400", icon: <Search className="w-5 h-5" />, iconBg: "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400" },
  ];

  /* ─── All providers grid ─── */
  const providers = [
    { name: "Anthropic", desc: "Claude API", icon: <Bot className="w-5 h-5" />, color: "text-slate-700 dark:text-neutral-300", iconBg: "bg-orange-50 text-orange-600 dark:bg-orange-500/10 dark:text-orange-400" },
    { name: "GitHub", desc: "Vault backup", icon: <Code className="w-5 h-5" />, color: "text-slate-700 dark:text-neutral-300", iconBg: "bg-slate-100 text-slate-700 dark:bg-neutral-800 dark:text-neutral-300" },
    { name: "Cloudflare", desc: "Account health", icon: <Cloud className="w-5 h-5" />, color: "text-slate-700 dark:text-neutral-300", iconBg: "bg-orange-50 text-orange-500 dark:bg-orange-500/10 dark:text-orange-400" },
    { name: "Brave Search", desc: "Search API", icon: <Shield className="w-5 h-5" />, color: "text-slate-700 dark:text-neutral-300", iconBg: "bg-red-50 text-red-500 dark:bg-red-500/10 dark:text-red-400" },
    { name: "Google Search", desc: "CX quota", icon: <Search className="w-5 h-5" />, color: "text-slate-700 dark:text-neutral-300", iconBg: "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400" },
    { name: "Google Maps", desc: "Maps platform", icon: <MapPin className="w-5 h-5" />, color: "text-slate-700 dark:text-neutral-300", iconBg: "bg-green-50 text-green-600 dark:bg-green-500/10 dark:text-green-400" },
    { name: "Twilio", desc: "Messaging", icon: <MessageSquare className="w-5 h-5" />, color: "text-slate-700 dark:text-neutral-300", iconBg: "bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400" },
    { name: "SendGrid", desc: "Email API", icon: <Mail className="w-5 h-5" />, color: "text-slate-700 dark:text-neutral-300", iconBg: "bg-blue-50 text-blue-500 dark:bg-blue-500/10 dark:text-blue-400" },
    { name: "Algolia", desc: "Search usage", icon: <Search className="w-5 h-5" />, color: "text-slate-700 dark:text-neutral-300", iconBg: "bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400" },
    { name: "PostHog", desc: "Product events", icon: <BarChart3 className="w-5 h-5" />, color: "text-slate-700 dark:text-neutral-300", iconBg: "bg-yellow-50 text-yellow-700 dark:bg-yellow-500/10 dark:text-yellow-400" },
    { name: "Replicate", desc: "Model runs", icon: <Cpu className="w-5 h-5" />, color: "text-slate-700 dark:text-neutral-300", iconBg: "bg-slate-100 text-slate-600 dark:bg-neutral-800 dark:text-neutral-400" },
    { name: "Hugging Face", desc: "Token health", icon: <Bot className="w-5 h-5" />, color: "text-slate-700 dark:text-neutral-300", iconBg: "bg-yellow-50 text-yellow-600 dark:bg-yellow-500/10 dark:text-yellow-400" },
    { name: "Auth0", desc: "Tenant keys", icon: <Fingerprint className="w-5 h-5" />, color: "text-slate-700 dark:text-neutral-300", iconBg: "bg-slate-100 text-slate-700 dark:bg-neutral-800 dark:text-neutral-300" },
    { name: "Deepgram", desc: "Speech API", icon: <Mic className="w-5 h-5" />, color: "text-slate-700 dark:text-neutral-300", iconBg: "bg-green-50 text-green-600 dark:bg-green-500/10 dark:text-green-400" },
    { name: "Cohere", desc: "Model API", icon: <Brain className="w-5 h-5" />, color: "text-slate-700 dark:text-neutral-300", iconBg: "bg-purple-50 text-purple-600 dark:bg-purple-500/10 dark:text-purple-400" },
    { name: "Groq", desc: "Fast inference", icon: <Zap className="w-5 h-5" />, color: "text-slate-700 dark:text-neutral-300", iconBg: "bg-orange-50 text-orange-600 dark:bg-orange-500/10 dark:text-orange-400" },
    { name: "Apify", desc: "Actor usage", icon: <Webhook className="w-5 h-5" />, color: "text-slate-700 dark:text-neutral-300", iconBg: "bg-teal-50 text-teal-600 dark:bg-teal-500/10 dark:text-teal-400" },
    { name: "Hunter.io", desc: "Email credits", icon: <Mail className="w-5 h-5" />, color: "text-slate-700 dark:text-neutral-300", iconBg: "bg-orange-50 text-orange-500 dark:bg-orange-500/10 dark:text-orange-400" },
    { name: "AssemblyAI", desc: "Transcription", icon: <Mic className="w-5 h-5" />, color: "text-slate-700 dark:text-neutral-300", iconBg: "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400" },
    { name: "Stability AI", desc: "Image credits", icon: <Eye className="w-5 h-5" />, color: "text-slate-700 dark:text-neutral-300", iconBg: "bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400" },
  ];

  return (
    <div className="bg-white text-slate-900 dark:bg-black dark:text-white selection:bg-blue-500/30">

      {/* ═══════════════════ HERO ═══════════════════ */}
      <section className="relative flex min-h-[calc(100svh-4rem)] flex-col items-center justify-center overflow-x-clip px-4 pb-14 pt-20 sm:px-6 lg:pb-16 lg:pt-24">
        <div className="absolute inset-0 pointer-events-none z-0 hidden dark:block">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.03)_1px,transparent_0)] bg-[size:40px_40px]" style={{ maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 70%)', WebkitMaskImage: 'radial-gradient(ellipse at center, black 30%, transparent 70%)' }}></div>
        </div>

        <div className="relative z-10 mx-auto w-full max-w-7xl">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">

            {/* Left */}
            <div className="text-center lg:text-left">
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:border-neutral-800 dark:bg-neutral-900/80 dark:text-neutral-400">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
                </span>
                Trusted by 1,000+ users running on provider APIs
              </div>

              <h1 className="mt-6 text-4xl font-bold leading-[1.08] text-slate-900 dark:text-white sm:text-5xl lg:text-6xl">
                Secure API key management for teams that{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-blue-600">run on APIs.</span>
              </h1>

              <p className="mt-6 mx-auto max-w-xl text-base leading-relaxed text-slate-500 dark:text-neutral-500 sm:text-lg lg:mx-0">
                Know where your wallet is leaking. Store API keys securely, validate provider health, track credits, quotas, usage, and reset windows where providers expose them, and send Slack or Discord alerts when credentials need attention.
              </p>

              {/* Live ticker */}
              <div className="mt-4 flex items-center justify-center lg:justify-start">
                <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-lg bg-slate-50 border border-slate-200 dark:bg-neutral-900/60 dark:border-neutral-800/60 max-w-lg overflow-hidden">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full shadow-[0_0_18px] bg-emerald-400 shadow-emerald-400/40"></span>
                  <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400 truncate animate-pulse">Gemini 2.0 Flash - model updated, health check passed</span>
                </div>
              </div>

              {/* CTAs */}
              <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row lg:items-start lg:justify-start">
                <button onClick={handleStartFree} className="group flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 text-white dark:bg-white dark:text-black px-6 py-3 text-sm font-semibold transition-all hover:bg-slate-700 dark:hover:bg-neutral-200 sm:w-auto">
                  Start Free <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </button>
                <Link to="/solutions" className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 dark:border-neutral-800 px-6 py-3 text-sm font-medium text-slate-600 dark:text-neutral-400 transition-all hover:border-slate-400 dark:hover:border-neutral-700 hover:text-slate-900 dark:hover:text-white sm:w-auto">
                  See Solutions <ChevronRight className="w-4 h-4" />
                </Link>
                <Link to="/why-trust-us" className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 dark:border-neutral-800 px-6 py-3 text-sm font-medium text-slate-600 dark:text-neutral-400 transition-all hover:border-slate-400 dark:hover:border-neutral-700 hover:text-slate-900 dark:hover:text-white sm:w-auto">
                  Trust Center <ChevronRight className="w-4 h-4" />
                </Link>
              </div>

              {/* Stats grid */}
              <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div><span className="text-2xl font-bold text-slate-900 dark:text-white">1,000+</span><br/><span className="text-xs text-slate-500 dark:text-neutral-500">users storing and monitoring API keys</span></div>
                <div><span className="text-2xl font-bold text-slate-900 dark:text-white">20+</span><br/><span className="text-xs text-slate-500 dark:text-neutral-500">provider adapters and setup guides</span></div>
                <div><span className="text-2xl font-bold text-slate-900 dark:text-white">30</span><br/><span className="text-xs text-slate-500 dark:text-neutral-500">API keys on the free workspace</span></div>
                <div><span className="text-2xl font-bold text-slate-900 dark:text-white">Alerts</span><br/><span className="text-xs text-slate-500 dark:text-neutral-500">Slack and Discord webhook routing</span></div>
              </div>

              {/* Trust badges */}
              <div className="mt-6 flex flex-wrap items-center justify-center gap-6 text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-neutral-600 lg:justify-start">
                <span className="flex items-center gap-1.5"><Lock className="h-3 w-3" /> AES-256</span>
                <span className="w-px h-3 bg-slate-200 dark:bg-neutral-800"></span>
                <span className="flex items-center gap-1.5"><Shield className="h-3 w-3" /> RBAC Workspaces</span>
                <span className="w-px h-3 bg-slate-200 dark:bg-neutral-800"></span>
                <span className="flex items-center gap-1.5"><Activity className="h-3 w-3" /> Provider Health Checks</span>
              </div>
            </div>

            {/* Right — API Health Monitor Preview (always dark) */}
            <div className="relative w-full min-h-[520px] lg:min-h-[650px] animate-slide-in-right">
              {/* Main Monitor Card */}
              <div className="absolute top-0 left-0 right-0 z-30 animate-hero-float">
                <div className="bg-[#0A0A0A] border border-neutral-800 rounded-2xl overflow-hidden shadow-2xl shadow-black/30 dark:shadow-black/60">
                  <div className="bg-neutral-900/80 border-b border-neutral-800 px-4 py-3 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="flex gap-1.5"><div className="w-2 h-2 rounded-full bg-[#ff5f57]"></div><div className="w-2 h-2 rounded-full bg-[#febc2e]"></div><div className="w-2 h-2 rounded-full bg-[#28c840]"></div></div>
                      <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest ml-2">API Health Monitor</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[10px] text-emerald-500 font-semibold"><div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-glow-pulse"></div>Live</div>
                  </div>
                  <div className="p-4 space-y-2.5">
                    {[
                      { abbr: "Op", name: "OpenAI", model: "GPT-4 Turbo", status: "Healthy", statusColor: "text-emerald-400", dotColor: "bg-emerald-500", ms: "42ms", bar: 78, barColor: "bg-emerald-500" },
                      { abbr: "An", name: "Anthropic", model: "Claude 3.5 Sonnet", status: "Healthy", statusColor: "text-emerald-400", dotColor: "bg-emerald-500", ms: "89ms", bar: 92, barColor: "bg-emerald-500" },
                      { abbr: "Go", name: "Google", model: "Gemini 1.5 Pro", status: "Degraded", statusColor: "text-amber-400", dotColor: "bg-amber-500", ms: "590ms", bar: 12, barColor: "bg-amber-500" },
                      { abbr: "Gr", name: "Groq", model: "Llama 3 70B", status: "Healthy", statusColor: "text-emerald-400", dotColor: "bg-emerald-500", ms: "8ms", bar: 100, barColor: "bg-emerald-500" },
                      { abbr: "El", name: "ElevenLabs", model: "Turbo v2.5", status: "Down", statusColor: "text-red-400", dotColor: "bg-red-500", ms: "N/A", bar: 0, barColor: "bg-red-500" },
                    ].map((p, i) => (
                      <div key={i} className="flex items-center gap-4 px-4 py-3 rounded-xl bg-neutral-900/50 border border-neutral-800/50 hover:border-neutral-700/50 transition-colors">
                        <div className="w-8 h-8 rounded-lg bg-neutral-800 flex items-center justify-center text-[9px] font-bold text-neutral-500 shrink-0 uppercase">{p.abbr}</div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-semibold text-neutral-200 truncate">{p.name}</div>
                          <div className="text-[10px] text-neutral-600 truncate">{p.model}</div>
                        </div>
                        <div className={`hidden sm:flex items-center gap-1.5 px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${p.statusColor} bg-neutral-800/80`}>
                          <div className={`w-1.5 h-1.5 rounded-full ${p.dotColor} ${p.status !== "Healthy" ? "animate-pulse" : ""}`}></div>{p.status}
                        </div>
                        <div className="text-[11px] font-mono text-neutral-500 w-12 text-right shrink-0">{p.ms}</div>
                        <div className="w-16 sm:w-24 shrink-0">
                          <div className="h-1.5 w-full bg-neutral-800 rounded-full overflow-hidden">
                            <div className={`h-full rounded-full ${p.barColor} transition-all duration-1000`} style={{ width: `${p.bar}%` }}></div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="bg-neutral-900/50 border-t border-neutral-800 px-4 py-2.5 flex items-center justify-between">
                    <span className="text-[10px] text-neutral-600 font-medium">Last scanned 4s ago</span>
                    <span className="text-[10px] text-neutral-500 font-semibold flex items-center gap-1.5"><Key className="w-3 h-3" /> 5 keys monitored</span>
                  </div>
                </div>
              </div>

              {/* Vault Health Runner */}
              <div className="absolute bottom-24 -left-4 sm:-left-8 z-20 w-[70%] animate-hero-float-slow">
                <div className="bg-[#080808] border border-neutral-800 rounded-xl overflow-hidden shadow-2xl shadow-black/40 dark:shadow-black/80">
                  <div className="bg-neutral-900/60 border-b border-neutral-800 px-3 py-2 flex items-center gap-2">
                    <div className="flex gap-1"><div className="w-1.5 h-1.5 rounded-full bg-neutral-700"></div><div className="w-1.5 h-1.5 rounded-full bg-neutral-700"></div><div className="w-1.5 h-1.5 rounded-full bg-neutral-700"></div></div>
                    <span className="text-[9px] font-bold text-neutral-600 uppercase tracking-widest"><Lock className="w-2.5 h-2.5 inline mr-1 -mt-0.5" />Vault Health Runner</span>
                  </div>
                  <div className="p-3 font-mono text-[10px] sm:text-[11px] h-[100px] overflow-hidden relative">
                    <div className="animate-scroll-logs space-y-1.5">
                      {/* First copy */}
                      <div className="text-neutral-600">[vault] Incoming key registration...</div>
                      <div className="text-neutral-400"><span className="text-blue-400">encrypt</span>(raw_key, AES-256-GCM)</div>
                      <div className="text-emerald-500">OK Encrypted: <span className="text-neutral-500">sk-**************3xQ</span></div>
                      <div className="text-neutral-600">[vault] Writing to secure storage...</div>
                      <div className="text-emerald-400">OK Stored in org:prod-team (row_id: 7f2a)</div>
                      <div className="text-neutral-600">[rls] Policy check passed for user:admin</div>
                      <div className="text-neutral-400"><span className="text-blue-400">validate</span>(provider_key: gemini-prod)</div>
                      <div className="text-emerald-500">OK Claude Sonnet: <span className="text-neutral-500">200 OK – 89ms</span></div>
                      <div className="text-amber-500">WARN Gemini Pro: <span className="text-neutral-400">429 – quota exceeded</span></div>
                      <div className="text-neutral-600">[alert] Owner notified before quota exhaustion</div>
                      {/* Duplicate copy for seamless loop */}
                      <div className="text-neutral-600">[vault] Incoming key registration...</div>
                      <div className="text-neutral-400"><span className="text-blue-400">encrypt</span>(raw_key, AES-256-GCM)</div>
                      <div className="text-emerald-500">OK Encrypted: <span className="text-neutral-500">sk-**************3xQ</span></div>
                      <div className="text-neutral-600">[vault] Writing to secure storage...</div>
                      <div className="text-emerald-400">OK Stored in org:prod-team (row_id: 7f2a)</div>
                      <div className="text-neutral-600">[rls] Policy check passed for user:admin</div>
                      <div className="text-neutral-400"><span className="text-blue-400">validate</span>(provider_key: gemini-prod)</div>
                      <div className="text-emerald-500">OK Claude Sonnet: <span className="text-neutral-500">200 OK – 89ms</span></div>
                      <div className="text-amber-500">WARN Gemini Pro: <span className="text-neutral-400">429 – quota exceeded</span></div>
                      <div className="text-neutral-600">[alert] Owner notified before quota exhaustion</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Quota Watchlist */}
              <div className="absolute bottom-4 -right-2 sm:-right-6 z-40 w-[52%] sm:w-[48%] animate-hero-float-alt">
                <div className="bg-[#0A0A0A] border border-neutral-800 rounded-xl overflow-hidden shadow-2xl shadow-black/40 dark:shadow-black/70 backdrop-blur-sm">
                  <div className="bg-neutral-900/60 border-b border-neutral-800 px-3 py-2 flex items-center justify-between">
                    <span className="text-[9px] font-bold text-neutral-500 uppercase tracking-widest flex items-center gap-1.5"><Activity className="w-2.5 h-2.5" /> Quota Watchlist</span>
                    <span className="text-[10px] font-bold text-white bg-neutral-800 px-2 py-0.5 rounded">$4,290</span>
                  </div>
                  <div className="p-3 space-y-3">
                    <div><div className="flex justify-between text-[10px] mb-1"><span className="text-neutral-400 font-medium">OpenAI</span><span className="text-neutral-500 font-mono">$2,100</span></div><div className="h-1.5 bg-neutral-800 rounded-full overflow-hidden"><div className="h-full bg-white rounded-full" style={{ width: '65%' }}></div></div></div>
                    <div><div className="flex justify-between text-[10px] mb-1"><span className="text-amber-400 font-medium">Anthropic <span className="text-[8px] bg-amber-500/10 text-amber-500 px-1 rounded uppercase font-bold">warn</span></span><span className="text-neutral-500 font-mono">$1,850</span></div><div className="h-1.5 bg-neutral-800 rounded-full overflow-hidden relative"><div className="absolute left-[80%] top-0 bottom-0 w-px bg-red-500 z-10 animate-pulse"></div><div className="h-full bg-neutral-500 rounded-full" style={{ width: '85%' }}></div></div></div>
                    <div><div className="flex justify-between text-[10px] mb-1"><span className="text-neutral-400 font-medium">Gemini</span><span className="text-neutral-500 font-mono">$340</span></div><div className="h-1.5 bg-neutral-800 rounded-full overflow-hidden"><div className="h-full bg-neutral-700 rounded-full" style={{ width: '15%' }}></div></div></div>
                    <div className="mt-2 bg-emerald-500/[0.06] border border-emerald-500/10 rounded-lg p-2 text-center">
                      <div className="text-lg font-bold text-amber-400 tracking-tight">2 <span className="text-xs text-neutral-400 font-medium">quota risks</span></div>
                      <div className="text-[9px] text-neutral-600 mt-0.5">alerts before teams hit limits</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating alerts */}
              <div className="absolute top-[42%] -left-2 sm:-left-6 z-50 animate-float-badge-1">
                <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-2.5 flex items-center gap-2 shadow-lg shadow-red-500/5 backdrop-blur-sm">
                  <div className="w-6 h-6 rounded-full bg-red-500/20 flex items-center justify-center shrink-0"><XCircle className="w-3.5 h-3.5 text-red-500" /></div>
                  <div><div className="text-[10px] font-bold text-red-400">Key Revoked</div><div className="text-[9px] text-neutral-500">ElevenLabs detected on GitHub</div></div>
                </div>
              </div>

              <div className="absolute top-[15%] -right-2 sm:-right-8 z-50 animate-float-badge-2">
                <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-2.5 flex items-center gap-2 shadow-lg shadow-emerald-500/5 backdrop-blur-sm">
                  <div className="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center shrink-0"><Shield className="w-3.5 h-3.5 text-emerald-500" /></div>
                  <div><div className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300">Vault Backup Ready</div><div className="text-[9px] text-neutral-500">Encrypted recovery package verified</div></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════ PLATFORM OVERVIEW ═══════════════════ */}
      <section className="relative border-y border-slate-200 dark:border-neutral-900 bg-slate-50 dark:bg-[#030303] px-4 py-20 sm:px-6 sm:py-28">
        <div className="mx-auto max-w-6xl grid gap-12 lg:grid-cols-[0.92fr_1.08fr] lg:items-center">
          <div>
            <span className="inline-block px-3 py-1 rounded-md border border-slate-200 bg-white text-xs font-semibold uppercase tracking-wider text-slate-500 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400 mb-6">One View Ai Monitor Platform</span>
            <h2 className="max-w-xl text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              Your API keys, owners, health states, and quota signals in one calm workspace.
            </h2>
            <div className="mt-7 space-y-4">
              {[
                { icon: <Lock className="h-4 w-4" />, title: "Store", sub: "Encrypted vault" },
                { icon: <Activity className="h-4 w-4" />, title: "Validate", sub: "Provider checks" },
                { icon: <Layers className="h-4 w-4" />, title: "Track", sub: "Quota context" },
                { icon: <Zap className="h-4 w-4" />, title: "Alert", sub: "Slack or Discord" },
              ].map((step, i) => (
                <div key={i} className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white dark:border-neutral-800 dark:bg-neutral-900/50 px-5 py-4 hover:border-slate-300 dark:hover:border-neutral-700 transition-colors">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-500 dark:bg-neutral-800 dark:text-neutral-400">{step.icon}</span>
                  <div className="flex-1"><p className="text-sm font-bold text-slate-900 dark:text-white">{step.title}</p><p className="text-xs text-slate-500 dark:text-neutral-500">{step.sub}</p></div>
                  <ArrowRight className="h-4 w-4 text-slate-400 dark:text-neutral-600" />
                </div>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              {["AES-256-GCM at rest", "Masked reveal controls", "20+ provider guides"].map((t, i) => (
                <span key={i} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-slate-200 dark:border-neutral-800 text-xs text-slate-500 dark:text-neutral-400 font-medium">
                  {i === 0 ? <Shield className="h-3.5 w-3.5" /> : i === 1 ? <Key className="h-3.5 w-3.5" /> : <Globe className="h-3.5 w-3.5" />} {t}
                </span>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-6">
            {[
              { icon: <Shield className="h-5 w-5" />, cat: "Vault", title: "Encrypted", desc: "Store credentials with masked display and optional recovery.", iconBg: "bg-emerald-50 text-emerald-600 dark:bg-neutral-800 dark:text-neutral-400" },
              { icon: <Activity className="h-5 w-5" />, cat: "Health", title: "Live checks", desc: "Turn invalid, rate-limited, or degraded provider responses into clear states.", iconBg: "bg-emerald-50 text-emerald-600 dark:bg-neutral-800 dark:text-neutral-400" },
              { icon: <Layers className="h-5 w-5" />, cat: "Quota", title: "Provider-aware", desc: "Show exact credits where APIs expose them and explain limits where they do not.", iconBg: "bg-blue-50 text-blue-600 dark:bg-neutral-800 dark:text-neutral-400" },
              { icon: <Server className="h-5 w-5" />, cat: "Teams", title: "Owner ready", desc: "Organize by workspace, assign access, and route alerts to Slack or Discord.", iconBg: "bg-violet-50 text-violet-600 dark:bg-neutral-800 dark:text-neutral-400" },
            ].map((card, i) => (
              <article key={i} className="rounded-2xl border border-slate-200 bg-white dark:border-neutral-800 dark:bg-neutral-900/30 p-6 hover:border-slate-300 dark:hover:border-neutral-700 transition-colors">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${card.iconBg}`}>{card.icon}</div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-neutral-500 mb-1">{card.cat}</p>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">{card.title}</h3>
                <p className="text-sm text-slate-500 dark:text-neutral-500">{card.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════ SUPPORTED PROVIDERS (matching screenshot) ═══════════════════ */}
      <section className="relative py-24 sm:py-32 px-4 sm:px-6 bg-gradient-to-b from-blue-50/50 to-slate-50 dark:from-[#050505] dark:to-black border-y border-slate-200 dark:border-neutral-900">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <span className="inline-block px-3 py-1 rounded-md border border-slate-200 bg-white dark:border-neutral-800 dark:bg-neutral-900 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-neutral-400 mb-6">Supported Provider Adapters</span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4 text-slate-900 dark:text-white">Real quota and health signals from 20+ providers</h2>
            <p className="text-slate-500 dark:text-neutral-500 max-w-2xl mx-auto text-base">Key storage is only useful when the platform can validate providers, surface quota data, and report degradation in real time.</p>
          </div>

          {/* Featured top row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {featured.map((p, i) => (
              <div key={i} className="rounded-xl border border-slate-200 bg-white dark:border-neutral-800 dark:bg-neutral-900/40 p-5 hover:border-slate-300 dark:hover:border-neutral-700 transition-colors">
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-base font-bold text-slate-900 dark:text-white">{p.name}</span>
                  <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${p.badgeColor}`}>{p.badge}</span>
                </div>
                <p className="text-xs text-slate-500 dark:text-neutral-500">{p.desc}</p>
              </div>
            ))}
          </div>

          {/* Main providers grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {providers.map((p, i) => (
              <div key={i} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white dark:border-neutral-800 dark:bg-neutral-900/30 px-4 py-3.5 hover:border-slate-300 dark:hover:border-neutral-700 transition-colors">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${p.iconBg}`}>{p.icon}</div>
                <div className="min-w-0">
                  <div className={`text-sm font-semibold truncate ${p.color}`}>{p.name}</div>
                  <div className="text-[10px] text-slate-400 dark:text-neutral-600 truncate">{p.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════ CORE INFRASTRUCTURE ═══════════════════ */}
      <section className="relative py-24 sm:py-32 px-4 sm:px-6 bg-white dark:bg-[#050505] border-y border-slate-200 dark:border-neutral-900">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16 sm:mb-20">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-white border border-slate-200 dark:bg-neutral-900 dark:border-neutral-800 text-xs font-semibold text-slate-600 dark:text-neutral-300 mb-6">
              <span className="w-2 h-2 rounded-full bg-blue-500"></span>Core Infrastructure
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4 text-slate-900 dark:text-white">Built for teams who ship fast</h2>
            <p className="text-slate-500 dark:text-neutral-500 max-w-2xl mx-auto text-base font-normal">Three foundational layers that keep your API credentials secure, monitored, and accessible to the right people.</p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Encrypted Key Vault */}
            <div className="group bg-slate-50 border border-slate-200 dark:bg-black dark:border-neutral-800 rounded-2xl overflow-hidden hover:border-slate-300 dark:hover:border-neutral-700 transition-colors">
              <div className="p-8">
                <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 dark:bg-blue-500/10 dark:border-blue-500/20 flex items-center justify-center mb-5"><Lock className="w-5 h-5 text-blue-500 dark:text-blue-400" /></div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Encrypted Key Vault</h3>
                <p className="text-sm text-slate-500 dark:text-neutral-500 leading-relaxed">Keys are encrypted at rest, masked in the dashboard, and only revealed through explicit user actions.</p>
              </div>
              <div className="px-6 pb-6">
                <div className="bg-white border border-slate-200 dark:bg-[#080808] dark:border-neutral-800 rounded-xl p-5 font-mono text-[11px] space-y-4 overflow-hidden">
                  <div className="flex items-center gap-3"><span className="text-[9px] uppercase tracking-widest text-slate-400 dark:text-neutral-600 w-12 shrink-0">Input</span><div className="flex-1 bg-red-50 border border-red-200 dark:bg-red-500/[0.05] dark:border-red-500/10 rounded-md px-3 py-2 text-red-500 dark:text-red-400 truncate">sk-proj-xK7mN2pL9qR4vB8w...</div></div>
                  <div className="flex items-center gap-3 pl-12"><div className="flex items-center gap-2 text-blue-500 dark:text-blue-400"><div className="w-5 h-5 rounded-full bg-blue-50 border border-blue-200 dark:bg-blue-500/10 dark:border-blue-500/20 flex items-center justify-center animate-pulse"><Lock className="w-2.5 h-2.5" /></div><span className="text-[10px] font-bold uppercase tracking-wider">AES-256-GCM</span></div><div className="flex-1 h-px bg-gradient-to-r from-blue-400/40 to-transparent"></div></div>
                  <div className="flex items-center gap-3"><span className="text-[9px] uppercase tracking-widest text-slate-400 dark:text-neutral-600 w-12 shrink-0">Stored</span><div className="flex-1 bg-emerald-50 border border-emerald-200 dark:bg-emerald-500/[0.05] dark:border-emerald-500/10 rounded-md px-3 py-2 text-emerald-600 dark:text-emerald-400 truncate">U2FsdGVkX1+****************</div></div>
                </div>
              </div>
            </div>

            {/* Real-Time Health Matrix */}
            <div className="group bg-slate-50 border border-slate-200 dark:bg-black dark:border-neutral-800 rounded-2xl overflow-hidden hover:border-slate-300 dark:hover:border-neutral-700 transition-colors">
              <div className="p-8">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 dark:bg-emerald-500/10 dark:border-emerald-500/20 flex items-center justify-center mb-5"><Activity className="w-5 h-5 text-emerald-500 dark:text-emerald-400" /></div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Real-Time Health Matrix</h3>
                <p className="text-sm text-slate-500 dark:text-neutral-500 leading-relaxed">Continuous heartbeat checks across every key. Detect degradation before your users do.</p>
              </div>
              <div className="px-6 pb-6">
                <div className="bg-white border border-slate-200 dark:bg-[#080808] dark:border-neutral-800 rounded-xl p-5 space-y-3 overflow-hidden">
                  <div className="flex items-center justify-between text-[9px] font-bold uppercase tracking-widest text-slate-400 dark:text-neutral-600 border-b border-slate-200 dark:border-neutral-800 pb-2">
                    <span>Provider</span>
                    <div className="flex gap-2"><span className="w-7 text-center">1h</span><span className="w-7 text-center">6h</span><span className="w-7 text-center">12h</span><span className="w-7 text-center">24h</span><span className="w-7 text-center">Now</span></div>
                  </div>
                  {[
                    { name: "OpenAI", cells: ["bg-emerald-500","bg-emerald-500","bg-emerald-500","bg-emerald-500","bg-emerald-500"] },
                    { name: "Anthropic", cells: ["bg-emerald-500","bg-emerald-500","bg-amber-500","bg-emerald-500","bg-emerald-500"] },
                    { name: "Gemini", cells: ["bg-emerald-500","bg-amber-500","bg-red-500","bg-red-500","bg-amber-500"] },
                    { name: "Groq", cells: ["bg-emerald-500","bg-emerald-500","bg-emerald-500","bg-emerald-500","bg-emerald-500"] },
                  ].map((r, i) => (
                    <div key={i} className="flex items-center justify-between">
                      <span className="text-[11px] font-medium text-slate-600 dark:text-neutral-400 w-20 truncate">{r.name}</span>
                      <div className="flex gap-2">
                        {r.cells.map((c, j) => (
                          <div key={j} className="w-7 flex justify-center">
                            <div className={`w-3 h-3 rounded-sm ${c}/70 ${!c.includes("emerald") ? "animate-pulse" : ""}`}></div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* RBAC */}
            <div className="group bg-slate-50 border border-slate-200 dark:bg-black dark:border-neutral-800 rounded-2xl overflow-hidden hover:border-slate-300 dark:hover:border-neutral-700 transition-colors">
              <div className="p-8">
                <div className="w-10 h-10 rounded-xl bg-violet-50 border border-violet-100 dark:bg-violet-500/10 dark:border-violet-500/20 flex items-center justify-center mb-5"><Server className="w-5 h-5 text-violet-500 dark:text-violet-400" /></div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Organization-Level RBAC</h3>
                <p className="text-sm text-slate-500 dark:text-neutral-500 leading-relaxed">Assign roles, scope actions, and audit visibility across your entire workspace.</p>
              </div>
              <div className="px-6 pb-6">
                <div className="bg-white border border-slate-200 dark:bg-[#080808] dark:border-neutral-800 rounded-xl p-4 overflow-hidden">
                  <table className="w-full text-[10px]">
                    <thead><tr className="text-slate-400 dark:text-neutral-600 uppercase tracking-widest"><th className="text-left py-1 font-semibold">Role</th><th className="text-center py-1 font-semibold">View</th><th className="text-center py-1 font-semibold">Add</th><th className="text-center py-1 font-semibold">Reveal</th><th className="text-center py-1 font-semibold">Delete</th></tr></thead>
                    <tbody className="text-slate-600 dark:text-neutral-400">
                      {[
                        { role: "Owner", perms: [true,true,true,true] },
                        { role: "Admin", perms: [true,true,true,false] },
                        { role: "Member", perms: [true,true,false,false] },
                        { role: "Viewer", perms: [true,false,false,false] },
                      ].map((r, i) => (
                        <tr key={i} className="border-t border-slate-100 dark:border-neutral-800/50">
                          <td className="py-2 font-medium text-slate-700 dark:text-neutral-300">{r.role}</td>
                          {r.perms.map((p, j) => (
                            <td key={j} className="text-center py-2">{p ? <CheckCircle className="w-3.5 h-3.5 text-emerald-500 mx-auto" /> : <span className="text-slate-300 dark:text-neutral-700">—</span>}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════ INTERACTIVE DEMO ═══════════════════ */}
      <section className="relative py-24 sm:py-32 px-4 sm:px-6 bg-slate-50 dark:bg-[#050505] border-y border-slate-200 dark:border-neutral-900">
        <div className="max-w-3xl mx-auto text-center">
          <span className="inline-block px-3 py-1 rounded-md border border-slate-200 bg-white dark:border-neutral-800 dark:bg-neutral-900 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-neutral-400 mb-6">Interactive Demo</span>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4 text-slate-900 dark:text-white">Run a Key Health Check</h2>
          <p className="text-slate-500 dark:text-neutral-500 max-w-xl mx-auto text-base mb-10">Click the button below to simulate a key health validation across all monitored providers.</p>

          <div className="bg-[#0A0A0A] border border-neutral-800 rounded-2xl overflow-hidden text-left">
            <div className="bg-neutral-900/80 border-b border-neutral-800 px-4 py-3 flex items-center justify-between">
              <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest">key-health-check.log</span>
              <button onClick={runDemo} disabled={demoRunning} className="px-4 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-500 disabled:opacity-50 transition-colors">
                {demoRunning ? "Running..." : "Run Check"}
              </button>
            </div>
            <div className="p-4 font-mono text-[11px] space-y-1 min-h-[200px] max-h-[300px] overflow-y-auto">
              {demoLogs.length === 0 && <div className="text-neutral-600">Waiting for check to start...</div>}
              {demoLogs.map((log, i) => (
                <div key={i} className={log.startsWith("OK") ? "text-emerald-400" : log.startsWith("WARN") ? "text-amber-500" : log.startsWith("[") ? "text-neutral-600" : "text-neutral-400"}>
                  {log}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════ FAQ ═══════════════════ */}
      <section className="relative py-24 sm:py-32 px-4 sm:px-6 bg-white dark:bg-black border-y border-slate-200 dark:border-neutral-900">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white mb-4">API key management FAQ</h2>
            <p className="text-slate-500 dark:text-neutral-500 text-base">Questions teams ask before trusting a key platform.</p>
          </div>
          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <div key={i} className="border border-slate-200 dark:border-neutral-800 rounded-xl overflow-hidden hover:border-slate-300 dark:hover:border-neutral-700 transition-colors">
                <button onClick={() => setOpenFaq(openFaq === i ? null : i)} className="w-full flex items-center justify-between px-6 py-4 text-left">
                  <span className="text-sm font-medium text-slate-900 dark:text-white pr-4">{faq.q}</span>
                  <ChevronDown className={`w-4 h-4 text-slate-400 dark:text-neutral-500 shrink-0 transition-transform ${openFaq === i ? "rotate-180" : ""}`} />
                </button>
                {openFaq === i && (
                  <div className="px-6 pb-4 text-sm text-slate-500 dark:text-neutral-400 leading-relaxed">{faq.a}</div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════ BOTTOM CTA ═══════════════════ */}
      <section className="relative py-20 sm:py-28 px-4 sm:px-6 bg-slate-50 dark:bg-[#050505]">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white mb-4">Start managing API keys with less guesswork.</h2>
          <p className="text-slate-500 dark:text-neutral-500 text-base mb-8">Keep credentials organized, monitored, and easier to rotate when something changes.</p>
          <button onClick={handleStartFree} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 text-white px-8 py-4 text-sm font-semibold transition-all hover:bg-blue-500">
            Start Managing Your Keys <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* ═══════════════════ FOOTER ═══════════════════ */}
      <footer className="border-t border-slate-200 dark:border-neutral-900 bg-white dark:bg-[#030303] py-16 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
            <div>
              <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-neutral-500 mb-4">Product</h4>
              <ul className="space-y-2 text-sm text-slate-500 dark:text-neutral-400">
                <li><Link to="/solutions" className="hover:text-slate-900 dark:hover:text-white transition-colors">Solutions</Link></li>
                <li><Link to="/blogs" className="hover:text-slate-900 dark:hover:text-white transition-colors">Blog</Link></li>
                <li><Link to="/why-trust-us" className="hover:text-slate-900 dark:hover:text-white transition-colors">Trust Center</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-neutral-500 mb-4">Trust</h4>
              <ul className="space-y-2 text-sm text-slate-500 dark:text-neutral-400">
                <li><Link to="/why-trust-us" className="hover:text-slate-900 dark:hover:text-white transition-colors">Security</Link></li>
                <li><Link to="/blogs" className="hover:text-slate-900 dark:hover:text-white transition-colors">Engineering Blog</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-neutral-500 mb-4">Support</h4>
              <ul className="space-y-2 text-sm text-slate-500 dark:text-neutral-400">
                <li><button onClick={handleStartFree} className="hover:text-slate-900 dark:hover:text-white transition-colors">Sign In</button></li>
                <li><button onClick={handleStartFree} className="hover:text-slate-900 dark:hover:text-white transition-colors">Start Free</button></li>
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-neutral-500 mb-4">Connect</h4>
              <ul className="space-y-2 text-sm text-slate-500 dark:text-neutral-400">
                <li><span>support@oneviewai.com</span></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-slate-200 dark:border-neutral-900 pt-8 text-center text-xs text-slate-400 dark:text-neutral-600">
            <p>&copy; {new Date().getFullYear()} One View Ai Monitor. Free for up to 30 API keys. No credit card required.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
