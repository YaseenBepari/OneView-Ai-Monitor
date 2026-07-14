import { Shield, Server, ShieldCheck, Database, Key, Lock, FileCheck2, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/auth-context";

export function MarketingTrustPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleStartFree = () => {
    login("demo@company.com", "demo");
    navigate("/overview");
  };

  return (
    <div className="bg-white text-slate-900 dark:bg-black dark:text-white selection:bg-blue-500/30 font-sans min-h-[calc(100svh-4rem)]">
      <main className="max-w-5xl mx-auto px-4 sm:px-6 pb-20 pt-16 sm:pb-32 sm:pt-24">
        
        {/* ═══════════════════ HEADER ═══════════════════ */}
        <div className="text-center mb-20">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-slate-50 border border-slate-200 dark:bg-neutral-900 dark:border-neutral-800 text-xs font-semibold text-slate-500 dark:text-neutral-300 mb-6">
            <span className="w-2 h-2 rounded-full bg-blue-500"></span>Security &amp; Trust Center
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight mb-6">
            Why Trust Us?
          </h1>
          <p className="text-lg text-slate-500 dark:text-neutral-400 leading-relaxed max-w-2xl mx-auto font-normal">
            Operations depend on API keys, and security demands rigorous control. We prioritize encrypted storage, role-based workspaces, safe provider validation, and zero logging of request bodies.
          </p>
        </div>

        {/* ═══════════════════ SECURITY ARCHITECTURE FLOW ═══════════════════ */}
        <div className="mb-24">
          <div className="flex items-center gap-3 mb-8 border-b border-slate-200 dark:border-neutral-900 pb-4">
            <Shield className="w-6 h-6 text-slate-400 dark:text-neutral-500" />
            <h2 className="text-2xl font-bold tracking-tight">Security Architecture Flow</h2>
          </div>
          
          <div className="overflow-x-auto overscroll-x-contain rounded-xl border border-slate-200 bg-slate-50/50 dark:border-neutral-800 dark:bg-neutral-900/10 p-6 sm:p-12" role="region" aria-label="Security architecture flow. Scroll horizontally to view every step." tabIndex={0}>
            <div className="min-w-[700px] flex items-center justify-between gap-4">
              
              {/* Step 1: Your App */}
              <div className="flex flex-col items-center w-32 shrink-0">
                <div className="w-16 h-16 rounded-xl bg-white border border-slate-200 dark:bg-neutral-900 dark:border-neutral-800 flex items-center justify-center mb-3 shadow-md z-10">
                  <Server className="w-6 h-6 text-slate-600 dark:text-neutral-300" />
                </div>
                <span className="font-semibold text-sm text-slate-900 dark:text-white">Your App</span>
                <span className="text-[10px] text-slate-400 dark:text-neutral-500 mt-1">SDK / API Call</span>
              </div>

              {/* Connector line 1 */}
              <div className="flex-1 flex flex-col items-center relative">
                <div className="w-full h-px bg-slate-300 dark:bg-neutral-800 relative">
                  <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 border-t border-r border-slate-400 dark:border-neutral-700 rotate-45"></div>
                </div>
                <span className="text-[10px] font-mono text-slate-500 dark:text-neutral-500 bg-white dark:bg-black px-2 -mt-2.5 mb-2 rounded-full border border-slate-200 dark:border-neutral-800">
                  TLS 1.3
                </span>
              </div>

              {/* Step 2: Control Panel Node */}
              <div className="flex flex-col items-center w-40 shrink-0">
                <div className="w-16 h-16 rounded-xl bg-white border border-slate-200 dark:bg-neutral-900 dark:border-neutral-800 flex items-center justify-center mb-3 relative z-10 shadow-md">
                  <ShieldCheck className="w-6 h-6 text-blue-500" />
                </div>
                <span className="font-semibold text-sm text-slate-900 dark:text-white">Control Panel Node</span>
                <span className="text-[10px] text-slate-400 dark:text-neutral-500 mt-1 text-center leading-normal">
                  Validates Auth Header<br />(No Body Logging)
                </span>
              </div>

              {/* Double connector branch */}
              <div className="flex-1 min-w-[100px] flex flex-col justify-center relative h-32">
                <div className="absolute top-[25%] left-0 w-full h-[50%] border-t border-r border-slate-300 dark:border-neutral-800 rounded-tr-lg"></div>
                <div className="absolute top-[25%] right-0 w-2 h-2 border-t border-r border-slate-400 dark:border-neutral-700 rotate-45 -mt-1 -mr-1"></div>
                <div className="absolute bottom-[25%] left-0 w-full h-[50%] border-b border-r border-slate-300 dark:border-neutral-800 rounded-br-lg"></div>
                <div className="absolute bottom-[25%] right-0 w-2 h-2 border-t border-r border-slate-400 dark:border-neutral-700 rotate-[135deg] -mb-1 -mr-1"></div>
              </div>

              {/* Targets */}
              <div className="flex flex-col gap-8 w-36 shrink-0 z-10">
                
                {/* Target A: Encrypted Vault */}
                <div className="flex flex-col items-center">
                  <div className="w-16 h-16 rounded-xl bg-white border border-slate-200 dark:bg-black dark:border-neutral-800 flex items-center justify-center mb-3 shadow-sm">
                    <Database className="w-6 h-6 text-slate-500 dark:text-neutral-400" />
                  </div>
                  <span className="font-semibold text-sm text-slate-900 dark:text-white">Encrypted Vault</span>
                  <span className="text-[10px] text-slate-400 dark:text-neutral-500 mt-1">AES-256 Decryption</span>
                </div>
                
                {/* Target B: Provider APIs */}
                <div className="flex flex-col items-center">
                  <div className="w-16 h-16 rounded-xl bg-white border border-slate-200 dark:bg-black dark:border-neutral-800 flex items-center justify-center mb-3 shadow-sm">
                    <Key className="w-5 h-5 text-emerald-500" />
                  </div>
                  <span className="font-semibold text-sm text-slate-900 dark:text-white">Target API</span>
                  <span className="text-[10px] text-slate-400 dark:text-neutral-500 mt-1">OpenAI, Gemini, etc.</span>
                </div>

              </div>

            </div>
          </div>
        </div>

        {/* ═══════════════════ FEATURES GRID ═══════════════════ */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 mb-24">
          
          {/* Card 1: Encryption at Rest */}
          <div className="p-6 sm:p-8 rounded-2xl border border-slate-200 bg-white dark:border-neutral-800 dark:bg-neutral-900/30 transition-all hover:border-slate-300 dark:hover:border-neutral-700">
            <div className="w-10 h-10 rounded-lg bg-slate-50 border border-slate-200 dark:bg-neutral-900 dark:border-neutral-800 flex items-center justify-center mb-5">
              <Lock className="w-5 h-5 text-slate-600 dark:text-neutral-300" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">AES-256 Encryption at Rest</h3>
            <p className="text-slate-500 dark:text-neutral-400 leading-relaxed text-sm font-normal">
              API keys stored in the standard vault are encrypted at rest with AES-256-GCM. Access is routed through authenticated server paths, workspace membership checks, and role-based permissions.
            </p>
          </div>

          {/* Card 2: Zero Data Logging */}
          <div className="p-6 sm:p-8 rounded-2xl border border-slate-200 bg-white dark:border-neutral-800 dark:bg-neutral-900/30 transition-all hover:border-slate-300 dark:hover:border-neutral-700">
            <div className="w-10 h-10 rounded-lg bg-slate-50 border border-slate-200 dark:bg-neutral-900 dark:border-neutral-800 flex items-center justify-center mb-5">
              <Server className="w-5 h-5 text-slate-600 dark:text-neutral-300" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Zero Data Logging</h3>
            <p className="text-slate-500 dark:text-neutral-400 leading-relaxed text-sm font-normal">
              We proxy your requests to monitor health and quota usage, but we never log the actual content of your prompts or bodies. Your data never touches our disks.
            </p>
          </div>

          {/* Card 3: Strict Audit Visibility */}
          <div className="p-6 sm:p-8 rounded-2xl border border-slate-200 bg-white dark:border-neutral-800 dark:bg-neutral-900/30 transition-all hover:border-slate-300 dark:hover:border-neutral-700">
            <div className="w-10 h-10 rounded-lg bg-slate-50 border border-slate-200 dark:bg-neutral-900 dark:border-neutral-800 flex items-center justify-center mb-5">
              <FileCheck2 className="w-5 h-5 text-slate-600 dark:text-neutral-300" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Strict Audit Visibility</h3>
            <p className="text-slate-500 dark:text-neutral-400 leading-relaxed text-sm font-normal">
              Key actions such as adding, validating, revealing, rotating, and relocating credentials are designed to produce audit visibility for owners and administrators.
            </p>
          </div>

        </div>

        {/* ═══════════════════ ENTERPRISE COMPLIANCE ═══════════════════ */}
        <div className="p-8 sm:p-12 rounded-2xl border border-slate-200 bg-slate-50 dark:border-neutral-800 dark:bg-neutral-900/30 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 dark:from-blue-500/10 to-transparent"></div>
          <div className="relative z-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-4">Enterprise Compliance</h2>
            <p className="text-slate-500 dark:text-neutral-400 max-w-xl mx-auto mb-8 font-normal leading-relaxed">
              Our infrastructure prioritizes data sovereignty and rigorous access controls across all layers, built to align with stringent compliance standards.
            </p>
            <button
              onClick={handleStartFree}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-slate-900 text-white dark:bg-white dark:text-black font-semibold rounded-lg hover:bg-slate-700 dark:hover:bg-neutral-200 transition-colors text-sm sm:text-base"
            >
              Secure Your Keys Now <ArrowRight className="w-4.5 h-4.5" />
            </button>
          </div>
        </div>

      </main>
    </div>
  );
}
