import { useState } from "react";
import { X, Search, CheckCircle2, Plus } from "lucide-react";
import { ConfigureIntegrationModal } from "./configure-integration-modal";

interface IntegrationsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const INTEGRATIONS = [
  { name: "Snowflake", category: "Data Warehouse", connected: true, logo: "❄️" },
  { name: "AWS", category: "Cloud Provider", connected: true, logo: "☁️" },
  { name: "Azure", category: "Cloud Provider", connected: true, logo: "🔷" },
  { name: "Google Cloud", category: "Cloud Provider", connected: false, logo: "🌐" },
  { name: "Datadog", category: "Monitoring", connected: false, logo: "🐶" },
  { name: "Salesforce", category: "CRM", connected: false, logo: "☁️" },
  { name: "Slack", category: "Communication", connected: false, logo: "💬" },
  { name: "Jira", category: "Project Management", connected: false, logo: "📋" },
  { name: "GitHub", category: "Version Control", connected: false, logo: "🐙" },
  { name: "GitLab", category: "Version Control", connected: false, logo: "🦊" },
  { name: "New Relic", category: "Monitoring", connected: false, logo: "📈" },
  { name: "Splunk", category: "Security", connected: false, logo: "🔍" },
  { name: "PagerDuty", category: "Incident Management", connected: false, logo: "🚨" },
  { name: "Zendesk", category: "Customer Support", connected: false, logo: "🎧" },
  { name: "HubSpot", category: "Marketing", connected: false, logo: "🟠" },
  { name: "Twilio", category: "Communication", connected: false, logo: "📞" },
  { name: "Stripe", category: "Payments", connected: false, logo: "💳" },
  { name: "Shopify", category: "E-commerce", connected: false, logo: "🛍️" },
  { name: "Okta", category: "Identity", connected: false, logo: "🔵" },
  { name: "Auth0", category: "Identity", connected: false, logo: "🔐" },
  { name: "MongoDB", category: "Database", connected: false, logo: "🍃" },
  { name: "PostgreSQL", category: "Database", connected: false, logo: "🐘" },
  { name: "MySQL", category: "Database", connected: false, logo: "🐬" },
  { name: "Redis", category: "Database", connected: false, logo: "🔴" },
  { name: "Elasticsearch", category: "Search", connected: false, logo: "🔍" },
  { name: "Kafka", category: "Streaming", connected: false, logo: "🚀" },
  { name: "RabbitMQ", category: "Messaging", connected: false, logo: "🐰" },
  { name: "Docker", category: "Containers", connected: false, logo: "🐳" },
  { name: "Kubernetes", category: "Orchestration", connected: false, logo: "☸️" },
  { name: "Terraform", category: "Infrastructure", connected: false, logo: "🏗️" },
  { name: "Ansible", category: "Configuration", connected: false, logo: "⚙️" },
  { name: "Jenkins", category: "CI/CD", connected: false, logo: "👨‍🍳" },
  { name: "CircleCI", category: "CI/CD", connected: false, logo: "🔄" },
  { name: "Travis CI", category: "CI/CD", connected: false, logo: "🛠️" },
  { name: "Sentry", category: "Error Tracking", connected: false, logo: "👁️" },
  { name: "Zoom", category: "Communication", connected: false, logo: "📹" },
  { name: "Microsoft Teams", category: "Communication", connected: false, logo: "👥" },
  { name: "Google Workspace", category: "Productivity", connected: false, logo: "📁" },
  { name: "Notion", category: "Productivity", connected: false, logo: "📓" },
  { name: "Asana", category: "Project Management", connected: false, logo: "✅" },
  { name: "Trello", category: "Project Management", connected: false, logo: "📋" },
  { name: "Figma", category: "Design", connected: false, logo: "🎨" },
  { name: "Miro", category: "Collaboration", connected: false, logo: "📝" },
  { name: "Tableau", category: "Analytics", connected: false, logo: "📊" },
  { name: "Looker", category: "Analytics", connected: false, logo: "📈" },
  { name: "Power BI", category: "Analytics", connected: false, logo: "📉" },
  { name: "Snowplow", category: "Analytics", connected: false, logo: "🚜" },
  { name: "Segment", category: "Customer Data", connected: false, logo: "🧩" },
  { name: "Mixpanel", category: "Analytics", connected: false, logo: "🟣" },
  { name: "Amplitude", category: "Analytics", connected: false, logo: "📈" },
  { name: "Optimizely", category: "Experimentation", connected: false, logo: "🧪" },
  { name: "Vercel", category: "Hosting", connected: false, logo: "▲" },
  { name: "Netlify", category: "Hosting", connected: false, logo: "🌐" },
  { name: "Heroku", category: "Hosting", connected: false, logo: "☁️" }
];

export function IntegrationsModal({ isOpen, onClose }: IntegrationsModalProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [integrations, setIntegrations] = useState(INTEGRATIONS);
  
  // State for configure modal
  const [configuringApp, setConfiguringApp] = useState<{name: string, logo: string} | null>(null);
  
  if (!isOpen) return null;

  const filteredIntegrations = integrations.filter(i => 
    i.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    i.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleConnect = (name: string, logo: string) => {
    setConfiguringApp({ name, logo });
  };

  const finalizeConnection = () => {
    if (configuringApp) {
      setIntegrations(prev => prev.map(i => i.name === configuringApp.name ? { ...i, connected: true } : i));
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 sm:p-6">
      <div className="w-full max-w-5xl h-[85vh] flex flex-col bg-white dark:bg-slate-900 rounded-xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-6 py-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Integration Connectors</h2>
            <p className="text-sm text-slate-500 mt-1">Connect 50+ third-party tools to ingest cost, usage, and user data.</p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-colors"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Toolbar */}
        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-800 flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search integrations by name or category..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="text-sm text-slate-500 font-medium">
            {filteredIntegrations.length} connectors available
          </div>
        </div>

        {/* Grid */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50 dark:bg-slate-950">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredIntegrations.map((integration) => (
              <div 
                key={integration.name}
                className={`relative flex flex-col p-5 rounded-lg border transition-all ${
                  integration.connected 
                    ? 'border-blue-200 bg-blue-50/50 dark:border-blue-900/50 dark:bg-blue-900/10' 
                    : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 hover:border-blue-300 hover:shadow-md'
                }`}
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="text-3xl">{integration.logo}</div>
                  {integration.connected ? (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300">
                      <CheckCircle2 className="size-3" /> Connected
                    </span>
                  ) : null}
                </div>
                
                <div className="mt-auto">
                  <h3 className="font-semibold text-slate-900 dark:text-white truncate" title={integration.name}>{integration.name}</h3>
                  <p className="text-xs text-slate-500 mb-4">{integration.category}</p>
                  
                  {!integration.connected ? (
                    <button 
                      onClick={() => handleConnect(integration.name, integration.logo)}
                      className="w-full flex items-center justify-center gap-1.5 py-1.5 px-3 text-sm font-medium rounded border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                      <Plus className="size-4" /> Connect
                    </button>
                  ) : (
                    <button 
                      onClick={() => handleConnect(integration.name, integration.logo)}
                      className="w-full py-1.5 px-3 text-sm font-medium rounded border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors"
                    >
                      Configure
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
          
          {filteredIntegrations.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-slate-500">
              <Search className="size-12 text-slate-300 mb-4" />
              <h3 className="text-lg font-medium text-slate-700 dark:text-slate-300">No integrations found</h3>
              <p className="text-sm">Try adjusting your search query.</p>
            </div>
          )}
        </div>
      </div>
    </div>
    
    <ConfigureIntegrationModal 
      isOpen={configuringApp !== null}
      onClose={() => setConfiguringApp(null)}
      integrationName={configuringApp?.name || ""}
      integrationLogo={configuringApp?.logo || ""}
      onConnect={finalizeConnection}
    />
    </>
  );
}
