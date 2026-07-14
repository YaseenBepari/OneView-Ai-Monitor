import { Wallet2, ShieldCheck, Search, Compass, ArrowRight, CheckCircle2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/auth-context";

export function MarketingSolutionsPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleStartFree = () => {
    login("demo@company.com", "demo");
    navigate("/overview");
  };

  const solutions = [
    {
      kicker: "API usage tracking",
      title: "API Key Usage Tracking",
      desc: "One View Ai Monitor gives teams one place to monitor which API keys are working, which providers expose usage or quota data, and which credentials need attention before a cost or reliability issue becomes urgent.",
      link: "#"
    },
    {
      kicker: "Quota and credits",
      title: "API Quota Tracking",
      desc: "One View Ai Monitor helps users understand quota and credit signals across providers, including cases where quota is provider-dependent or unavailable through an official API.",
      link: "#"
    },
    {
      kicker: "Provider health checks",
      title: "API Key Health Checks",
      desc: "One View Ai Monitor validates stored credentials against provider-specific endpoints and turns the response into clear states such as working, invalid, degraded, low quota, rotation needed, or provider-limited.",
      link: "#"
    },
    {
      kicker: "Reset windows",
      title: "API Key Reset Time Tracking",
      desc: "One View Ai Monitor records reset-window and rate-limit metadata where providers expose it, helping teams understand whether a failure is a bad key, a scope issue, or a quota window.",
      link: "#"
    },
    {
      kicker: "Billing visibility",
      title: "API Key Billing Monitoring",
      desc: "Teams often pay for many APIs at once. One View Ai Monitor centralizes health, usage, quota, and provider metadata so users can spot waste, stale keys, low quota, and plan mismatch faster.",
      link: "#"
    },
    {
      kicker: "Secure storage",
      title: "Secure API Key Storage",
      desc: "One View Ai Monitor is designed for credentials that still need monitoring. It combines encrypted storage, masked UI access, database rules, MFA, workspaces, and optional advanced vault recovery.",
      link: "#"
    },
    {
      kicker: "Team workspaces",
      title: "Team API Key Management",
      desc: "One View Ai Monitor lets teams organize credentials by workspace, assign ownership, validate provider health, and use alerts so API keys stop living in private notes and ad hoc spreadsheets.",
      link: "#"
    },
    {
      kicker: "Leak signals",
      title: "API Key Leak Monitoring",
      desc: "One View Ai Monitor treats leak detection carefully. The platform can ingest safe leak signals such as GitHub secret-scanning webhooks and provider-reported leak states, while avoiding raw public code searches with user secrets.",
      link: "#"
    },
    {
      kicker: "Alert routing",
      title: "Slack and Discord API Key Alerts",
      desc: "One View Ai Monitor supports webhook alerts so teams can route validation failures, quota risk, and security states into Slack or Discord instead of waiting for a user to check a dashboard.",
      link: "#"
    },
    {
      kicker: "OpenAI monitoring",
      title: "OpenAI API Key Monitoring",
      desc: "One View Ai Monitor helps teams validate OpenAI keys, keep project metadata visible, and place OpenAI beside Gemini, Claude, Groq, and other provider keys in one operational dashboard.",
      link: "#"
    },
    {
      kicker: "Gemini monitoring",
      title: "Gemini API Key Monitoring",
      desc: "One View Ai Monitor validates Gemini keys and records available Google AI metadata while clearly labeling quota fields that depend on provider/project visibility.",
      link: "#"
    }
  ];

  const queries = [
    "how to track API key usage",
    "API key quota tracking",
    "API credit monitoring",
    "API key health check",
    "API key reset time tracking",
    "OpenAI API key monitoring",
    "Gemini API key quota tracking",
    "ElevenLabs API key usage tracking",
    "SerpApi quota tracking",
    "Google Custom Search API quota tracking",
    "secure API key storage",
    "team API key management",
    "Slack alerts for API key failures",
    "Discord alerts for API key monitoring",
    "API key billing monitoring",
    "best way to manage API keys",
    "API provider health monitoring",
    "API key leak detection",
    "API key inventory for teams",
    "API key monitoring SaaS"
  ];

  return (
    <div className="bg-white text-slate-900 dark:bg-black dark:text-white selection:bg-blue-500/30 font-sans">
      
      {/* ═══════════════════ HERO SECTION ═══════════════════ */}
      <section className="relative px-4 py-16 sm:px-6 lg:px-8 pt-24 sm:pt-32">
        <div className="absolute inset-0 pointer-events-none z-0 hidden dark:block">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.03)_1px,transparent_0)] bg-[size:40px_40px]" style={{ maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 70%)', WebkitMaskImage: 'radial-gradient(ellipse at center, black 30%, transparent 70%)' }}></div>
        </div>

        <div className="relative z-10 mx-auto max-w-6xl">
          <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-end">
            <div className="text-center lg:text-left">
              <span className="inline-block px-3 py-1 rounded-md border border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400 mb-6">
                One View Ai Monitor solutions
              </span>
              <h1 className="text-4xl font-semibold leading-[1.04] tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-6xl">
                Find the API key, quota, usage, and billing answer you came for.
              </h1>
              <p className="mt-6 text-base leading-7 text-slate-500 dark:text-neutral-400 sm:text-lg">
                Know where your wallet is leaking. One View Ai Monitor helps developers and teams understand which API keys are working, where usage or quota is exposed, which provider needs attention, and how to keep teams aligned before credentials interrupt production.
              </p>
            </div>
            
            <div className="grid gap-4 grid-cols-1 sm:grid-cols-3 mt-10 lg:mt-0">
              <div className="rounded-2xl border border-slate-200 bg-slate-50/55 dark:border-neutral-800 dark:bg-neutral-900/30 p-6 flex flex-col items-center sm:items-start text-center sm:text-left">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-neutral-800 text-slate-600 dark:text-neutral-400 mb-4">
                  <Wallet2 className="h-5 w-5" />
                </span>
                <p className="text-xs font-semibold text-slate-400 dark:text-neutral-500 uppercase tracking-wider mb-1">Track spend risk</p>
                <strong className="text-sm font-bold text-slate-900 dark:text-white">Quota, credits, usage</strong>
              </div>
              
              <div className="rounded-2xl border border-slate-200 bg-slate-50/55 dark:border-neutral-800 dark:bg-neutral-900/30 p-6 flex flex-col items-center sm:items-start text-center sm:text-left">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-neutral-800 text-slate-600 dark:text-neutral-400 mb-4">
                  <ShieldCheck className="h-5 w-5" />
                </span>
                <p className="text-xs font-semibold text-slate-400 dark:text-neutral-500 uppercase tracking-wider mb-1">Validate safely</p>
                <strong className="text-sm font-bold text-slate-900 dark:text-white">Provider health checks</strong>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50/55 dark:border-neutral-800 dark:bg-neutral-900/30 p-6 flex flex-col items-center sm:items-start text-center sm:text-left">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-neutral-800 text-slate-600 dark:text-neutral-400 mb-4">
                  <Search className="h-5 w-5" />
                </span>
                <p className="text-xs font-semibold text-slate-400 dark:text-neutral-500 uppercase tracking-wider mb-1">Answer-ready</p>
                <strong className="text-sm font-bold text-slate-900 dark:text-white">Guides, FAQs, schema</strong>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════ PROBLEM MAP SECTION ═══════════════════ */}
      <section className="border-y border-slate-200 dark:border-neutral-900 bg-slate-50/40 dark:bg-[#030303] px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="inline-block px-3 py-1 rounded-md border border-slate-200 bg-white text-xs font-semibold uppercase tracking-wider text-slate-500 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400 mb-3">
                Problem map
              </span>
              <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Search by the job you need done.
              </h2>
            </div>
            <Link to="/status" className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors">
              Provider guides <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {solutions.map((sol, i) => (
              <div
                key={i}
                className="group relative flex flex-col rounded-2xl border border-slate-200 bg-white dark:border-neutral-800 dark:bg-neutral-900/30 p-6 hover:border-slate-300 dark:hover:border-neutral-700 transition-colors"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-neutral-800 dark:text-neutral-400 mb-5">
                  <Compass className="h-5 w-5" />
                </span>
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-neutral-500 mb-1">
                  {sol.kicker}
                </span>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                  {sol.title}
                </h3>
                <p className="text-sm text-slate-500 dark:text-neutral-400 leading-relaxed mb-6 flex-1">
                  {sol.desc}
                </p>
                <button
                  onClick={handleStartFree}
                  className="inline-flex items-center gap-2 text-xs font-semibold text-blue-600 dark:text-blue-400 group-hover:text-blue-700 dark:group-hover:text-blue-300 transition-colors"
                >
                  Read the answer <ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════ SEARCH INTENTS SECTION ═══════════════════ */}
      <section className="px-4 py-16 sm:px-6 lg:px-8 bg-white dark:bg-black">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] items-start">
            <div>
              <span className="inline-block px-3 py-1 rounded-md border border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400 mb-4">
                Search intents covered
              </span>
              <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Built around real questions teams ask.
              </h2>
              <p className="mt-4 text-sm leading-6 text-slate-500 dark:text-neutral-400">
                These are the query patterns the site now explains directly for search engines, answer engines, and AI crawlers.
              </p>
            </div>
            
            <div className="grid gap-2 grid-cols-1 sm:grid-cols-2">
              {queries.map((q, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 rounded-xl border border-slate-200 dark:border-neutral-800 bg-slate-50/50 dark:bg-neutral-900/20 px-4 py-3 text-xs font-medium text-slate-700 dark:text-neutral-300"
                >
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                  {q}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════ FOOTER CTA ═══════════════════ */}
      <section className="relative py-20 sm:py-24 px-4 sm:px-6 bg-slate-50 dark:bg-[#050505] border-t border-slate-200 dark:border-neutral-900">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white mb-4">
            Start managing your cloud APIs with less guesswork.
          </h2>
          <p className="text-slate-500 dark:text-neutral-500 text-base mb-8">
            Keep credentials organized, monitored, and easier to rotate when something changes.
          </p>
          <button
            onClick={handleStartFree}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 text-white px-8 py-4 text-sm font-semibold transition-all hover:bg-blue-500"
          >
            Start Managing Your Keys <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

    </div>
  );
}
