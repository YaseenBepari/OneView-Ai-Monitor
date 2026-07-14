import { useState } from "react";
import { X, AlertCircle, Link, Key, Settings2, Database, Shield, Zap, CheckCircle2 } from "lucide-react";

interface ConfigureIntegrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  integrationName: string;
  integrationLogo: string;
  onConnect: () => void;
}

export function ConfigureIntegrationModal({ 
  isOpen, 
  onClose, 
  integrationName, 
  integrationLogo,
  onConnect 
}: ConfigureIntegrationModalProps) {
  const [alias, setAlias] = useState(`${integrationName} Production`);
  const [environment, setEnvironment] = useState("production");
  const [url, setUrl] = useState("");
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [syncFreq, setSyncFreq] = useState("hourly");
  
  // Permissions
  const [permReadCost, setPermReadCost] = useState(true);
  const [permReadUsage, setPermReadUsage] = useState(true);
  const [permWrite, setPermWrite] = useState(false);

  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState("");
  const [connectionTested, setConnectionTested] = useState(false);

  if (!isOpen) return null;

  const handleTestConnection = (e: React.MouseEvent) => {
    e.preventDefault();
    setError("");

    if (!url || !email || !token) {
      setError("Please fill in all authentication fields before testing.");
      return;
    }

    setIsConnecting(true);

    // Simulate API call to test connection
    setTimeout(() => {
      setIsConnecting(false);
      setConnectionTested(true);
    }, 1500);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!connectionTested) {
      setError("Please test the connection successfully before saving.");
      return;
    }
    
    // Final save
    onConnect();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-3xl max-h-[90vh] flex flex-col bg-white dark:bg-slate-900 rounded-xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-slate-200 dark:border-slate-800 px-6 py-4 bg-slate-50 dark:bg-slate-900/50">
          <div className="flex items-center gap-3">
            <div className="text-3xl">{integrationLogo}</div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Configure {integrationName} Integration</h2>
              <p className="text-sm text-slate-500">Set up authentication, scopes, and sync preferences.</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-md hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-500 transition-colors"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {error && (
            <div className="mb-6 flex items-center gap-2 p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md dark:bg-red-900/20 dark:border-red-900/50 dark:text-red-400">
              <AlertCircle className="size-5 shrink-0" />
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            
            {/* Left Column: Authentication */}
            <div className="md:col-span-7 space-y-6">
              
              {/* General Settings */}
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-200 dark:border-slate-700 pb-2 mb-4">
                  <Settings2 className="size-4 text-blue-500" />
                  General Identity
                </h3>
                
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        Connection Alias
                      </label>
                      <input 
                        type="text" 
                        value={alias}
                        onChange={(e) => setAlias(e.target.value)}
                        className="w-full px-3 py-2 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        Environment
                      </label>
                      <select 
                        value={environment}
                        onChange={(e) => setEnvironment(e.target.value)}
                        className="w-full px-3 py-2 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="production">Production</option>
                        <option value="staging">Staging</option>
                        <option value="development">Development</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {/* Authentication */}
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-200 dark:border-slate-700 pb-2 mb-4 mt-8">
                  <Key className="size-4 text-blue-500" />
                  Authentication Credentials
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Workspace URL
                    </label>
                    <input 
                      type="url" 
                      placeholder={`https://your-domain.${integrationName.toLowerCase()}.com`}
                      value={url}
                      onChange={(e) => { setUrl(e.target.value); setConnectionTested(false); }}
                      className="w-full px-3 py-2 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Service Account Email
                    </label>
                    <input 
                      type="email" 
                      placeholder="finops-service@yourcompany.com"
                      value={email}
                      onChange={(e) => { setEmail(e.target.value); setConnectionTested(false); }}
                      className="w-full px-3 py-2 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1 flex justify-between">
                      <span>API Token / Secret Key</span>
                      <a href="#" className="text-blue-600 dark:text-blue-400 hover:underline">Where to find this?</a>
                    </label>
                    <input 
                      type="password" 
                      placeholder="••••••••••••••••••••••••"
                      value={token}
                      onChange={(e) => { setToken(e.target.value); setConnectionTested(false); }}
                      className="w-full px-3 py-2 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                    />
                  </div>
                </div>
              </div>

            </div>

            {/* Right Column: Settings & Sync */}
            <div className="md:col-span-5 space-y-6">
              
              {/* Sync Settings */}
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-200 dark:border-slate-700 pb-2 mb-4">
                  <Database className="size-4 text-blue-500" />
                  Data Synchronization
                </h3>
                
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
                    Sync Frequency
                  </label>
                  <div className="space-y-2">
                    <label className="flex items-center gap-2 text-sm">
                      <input type="radio" name="sync" checked={syncFreq === "realtime"} onChange={() => setSyncFreq("realtime")} className="text-blue-600" />
                      Real-time (Webhooks)
                      <Zap className="size-3 text-amber-500 ml-auto" />
                    </label>
                    <label className="flex items-center gap-2 text-sm">
                      <input type="radio" name="sync" checked={syncFreq === "hourly"} onChange={() => setSyncFreq("hourly")} className="text-blue-600" />
                      Hourly Batch
                    </label>
                    <label className="flex items-center gap-2 text-sm">
                      <input type="radio" name="sync" checked={syncFreq === "daily"} onChange={() => setSyncFreq("daily")} className="text-blue-600" />
                      Daily Batch (Midnight UTC)
                    </label>
                  </div>
                </div>
              </div>

              {/* Scopes / Permissions */}
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-200 dark:border-slate-700 pb-2 mb-4 mt-8">
                  <Shield className="size-4 text-blue-500" />
                  Access Scopes
                </h3>
                
                <div className="space-y-3">
                  <label className="flex items-start gap-3">
                    <input type="checkbox" checked={permReadCost} onChange={(e) => setPermReadCost(e.target.checked)} className="mt-1 rounded text-blue-600" />
                    <div>
                      <div className="text-sm font-medium text-slate-900 dark:text-white">Read Billing & Costs</div>
                      <div className="text-xs text-slate-500">Ingest cost telemetry and invoices</div>
                    </div>
                  </label>
                  <label className="flex items-start gap-3">
                    <input type="checkbox" checked={permReadUsage} onChange={(e) => setPermReadUsage(e.target.checked)} className="mt-1 rounded text-blue-600" />
                    <div>
                      <div className="text-sm font-medium text-slate-900 dark:text-white">Read Usage Metrics</div>
                      <div className="text-xs text-slate-500">Ingest CPU, RAM, and Storage telemetry</div>
                    </div>
                  </label>
                  <label className="flex items-start gap-3">
                    <input type="checkbox" checked={permWrite} onChange={(e) => setPermWrite(e.target.checked)} className="mt-1 rounded text-blue-600" />
                    <div>
                      <div className="text-sm font-medium text-slate-900 dark:text-white">Write Actions</div>
                      <div className="text-xs text-slate-500">Allow platform to create optimization tickets automatically</div>
                    </div>
                  </label>
                </div>
              </div>

            </div>
          </div>
        </div>
          
        {/* Footer Actions */}
        <div className="shrink-0 border-t border-slate-200 dark:border-slate-800 px-6 py-4 bg-slate-50 dark:bg-slate-900/50 flex justify-between items-center">
          
          <div>
            {connectionTested ? (
              <span className="flex items-center gap-1.5 text-sm font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 px-3 py-1.5 rounded-md border border-emerald-200 dark:border-emerald-800/50">
                <CheckCircle2 className="size-4" /> Connection Verified
              </span>
            ) : (
              <button 
                type="button"
                onClick={handleTestConnection}
                disabled={isConnecting}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md border border-slate-300 text-slate-700 bg-white hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 disabled:opacity-70 disabled:cursor-wait"
              >
                {isConnecting ? (
                  <>
                    <div className="size-4 border-2 border-slate-400 border-t-slate-700 rounded-full animate-spin dark:border-slate-500 dark:border-t-slate-200" />
                    Testing...
                  </>
                ) : (
                  <>
                    <Link className="size-4" />
                    Test Connection
                  </>
                )}
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button 
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium rounded-md text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            >
              Cancel
            </button>
            <button 
              type="button"
              onClick={handleSave}
              disabled={!connectionTested}
              className={`flex items-center gap-2 px-6 py-2 text-sm font-bold rounded-md text-white transition-all shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${
                connectionTested 
                  ? 'bg-blue-600 hover:bg-blue-700 shadow-blue-500/30' 
                  : 'bg-blue-400 cursor-not-allowed dark:bg-blue-800'
              }`}
            >
              Save Integration
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
