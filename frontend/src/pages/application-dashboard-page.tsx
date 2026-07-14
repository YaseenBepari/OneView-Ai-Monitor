import { useState } from "react";
import { Activity, Database, Server, Users, CheckCircle2 } from "lucide-react";
import { BreakdownList } from "../components/charts/breakdown-list";
import { CostTrendChart } from "../components/charts/cost-trend-chart";
import { DonutChart } from "../components/charts/donut-chart";
import { TimeGranularitySwitcher, Granularity } from "../components/ui/time-granularity-switcher";
import { useDateFilter } from "../contexts/date-filter-context";
import { FilterBar } from "../components/shared/filter-bar";
import { MetricCard } from "../components/shared/metric-card";
import { PageHeader } from "../components/shared/page-header";
import { RankedTable } from "../components/shared/ranked-table";
import { Badge } from "../components/ui/badge";
import { Card } from "../components/ui/card";
import { useParams } from "react-router-dom";

// Helper for generating deterministic mock numbers from a string
const seededRandom = (seed: string, index: number) => {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  return Math.abs(Math.sin(hash + index)) * 100;
};

// Helper to generate mock user emails deterministically
const generateMockUsers = (app: string, count: number) => {
  const users = [];
  const domains = ["@company.com", "@external-vendor.com", "@agency.com"];
  for (let i = 0; i < count; i++) {
    const isInternal = seededRandom(app, i * 2) > 20;
    const domain = isInternal ? domains[0] : domains[(i % 2) + 1];
    users.push({
      email: `user.${Math.floor(seededRandom(app, i * 3) * 1000)}${domain}`,
      lastLogin: `${Math.floor(seededRandom(app, i * 4) % 180) + 180} days ago`
    });
  }
  return users;
};

export function ApplicationDashboardPage() {
  const { applicationId } = useParams();
  const { granularity, setGranularity } = useDateFilter();
  const [selectedTeam, setSelectedTeam] = useState("");
  const [isActioning, setIsActioning] = useState(false);
  const [isActioned, setIsActioned] = useState(false);
  const [showUsers, setShowUsers] = useState(false);
  // By default, if there is an applicationId, we could use it, but since we require a team first, 
  // let's just use local state for both.
  const [selectedApp, setSelectedApp] = useState(applicationId && applicationId !== "snowflake" ? applicationId : "");

  const TEAMS = [
    "Data Engineer",
    "ISTM",
    "Commercial (Team Salesforce)",
    "IT Team",
    "Portfolio",
    "Marketing"
  ];
  
  const MOCK_PROJECTS: Record<string, string[]> = {
    "Data Engineer": ["Data Pipeline V2", "Analytics Dashboard", "ML Models Training", "Snowflake"],
    "Commercial (Team Salesforce)": ["Pricing Engine", "Billing API", "Sales CRM Integration"],
    "ISTM": ["ITSM Portal", "Workflow Automations", "CMDB Sync"],
    "IT Team": ["Network Automation", "Active Directory Sync", "VPN Gateway"],
    "Portfolio": ["Investment Tracker", "Asset Management", "Portfolio Analytics"],
    "Marketing": ["Campaign Manager", "Lead Gen Funnel", "SEO Optimizer"]
  };

  // Generate some dynamic mock values based on selected app name length to make it look "dynamic"
  const getDynamicCost = (str: string) => (str.length * 4.2).toFixed(1);
  const getDynamicTrend = (str: string) => (str.length * 1.5).toFixed(1);
  const getDynamicBudget = (str: string) => Math.min(100, str.length * 8.5).toFixed(1);
  const getInactiveUsers = (str: string) => Math.floor(str.length * 12.5);
  const getInactiveSavings = (str: string) => (str.length * 0.85).toFixed(1);

  // Dynamic Chart Data
  const monthlyTrend = selectedApp ? [
    { label: "Jan", cost: seededRandom(selectedApp, 1) },
    { label: "Feb", cost: seededRandom(selectedApp, 2) },
    { label: "Mar", cost: seededRandom(selectedApp, 3) },
    { label: "Apr", cost: seededRandom(selectedApp, 4) },
    { label: "May", cost: seededRandom(selectedApp, 5) },
    { label: "Jun", cost: seededRandom(selectedApp, 6) }
  ] : [];

  const providerBreakdown = selectedApp ? [
    { name: "AWS", value: seededRandom(selectedApp, 7), color: "#f59e0b", change: 2.1 },
    { name: "Snowflake", value: seededRandom(selectedApp, 8), color: "#3b82f6", change: -1.5 },
    { name: "Azure", value: seededRandom(selectedApp, 9), color: "#10b981", change: 5.4 }
  ] : [];

  const resourceBreakdown = selectedApp ? [
    { name: "prod-etl-warehouse", value: seededRandom(selectedApp, 10), change: 1.2, color: "#f59e0b", current_cost: seededRandom(selectedApp, 10) * 100 },
    { name: "data-lake-storage", value: seededRandom(selectedApp, 11), change: -0.5, color: "#3b82f6", current_cost: seededRandom(selectedApp, 11) * 100 },
    { name: "query-api-server", value: seededRandom(selectedApp, 12), change: 4.1, color: "#10b981", current_cost: seededRandom(selectedApp, 12) * 100 }
  ] : [];

  return (
    <div className="space-y-6">
      <PageHeader 
        eyebrow={`Applications / ${selectedTeam || 'Select a Team'}`} 
        title={selectedApp || "Application Explorer"} 
        description="Production analytics workload across AWS and Azure." 
        actions={
          <div className="flex items-center gap-4">
            <TimeGranularitySwitcher value={granularity as Granularity} onChange={setGranularity as any} />
            {selectedApp && (
              <div className="flex gap-2">
                <Badge tone="info">Production</Badge>
                <Badge tone="neutral">{selectedTeam}</Badge>
              </div>
            )}
          </div>
        } 
      />
      
      <FilterBar scope={selectedApp || "All"} showProviders={true} />

      <section className="flex flex-col gap-4 sm:flex-row">
        <div className="flex-1">
          <label htmlFor="app-team-select" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
            1. Select Team
          </label>
          <select
            id="app-team-select"
            value={selectedTeam}
            onChange={(e) => {
              setSelectedTeam(e.target.value);
              setSelectedApp(""); // Reset app when team changes
              setIsActioned(false);
              setShowUsers(false);
            }}
            className="mt-1 block w-full rounded-md border-slate-300 py-2 pl-3 pr-10 text-base focus:border-blue-500 focus:outline-none focus:ring-blue-500 sm:text-sm dark:bg-slate-900 dark:border-slate-700"
          >
            <option value="">-- Select a Team --</option>
            {TEAMS.map((team) => (
              <option key={team} value={team}>{team}</option>
            ))}
          </select>
        </div>

        <div className="flex-1">
          <label htmlFor="app-select" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
            2. Select Application
          </label>
          <select
            id="app-select"
            value={selectedApp}
            onChange={(e) => {
              setSelectedApp(e.target.value);
              setIsActioned(false);
              setShowUsers(false);
            }}
            disabled={!selectedTeam}
            className="mt-1 block w-full rounded-md border-slate-300 py-2 pl-3 pr-10 text-base focus:border-blue-500 focus:outline-none focus:ring-blue-500 sm:text-sm dark:bg-slate-900 dark:border-slate-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <option value="">-- Select an Application --</option>
            {selectedTeam && MOCK_PROJECTS[selectedTeam]?.map((app) => (
              <option key={app} value={app}>{app}</option>
            ))}
          </select>
        </div>
      </section>

      {selectedApp ? (
        <>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard label="Application spend" value={`$${getDynamicCost(selectedApp)}K`} trend={parseFloat(getDynamicTrend(selectedApp))} detail={`${getDynamicTrend(selectedApp)}% vs previous period`} accent="warning" />
            <MetricCard label="Budget utilization" value={`${getDynamicBudget(selectedApp)}%`} detail={`$${(100 - parseFloat(getDynamicBudget(selectedApp))).toFixed(1)}K remaining`} />
            <MetricCard label="Compute utilization" value="62%" detail="Peak utilization: 89%" />
            <MetricCard label="Potential savings" value={`$${(4.2 + parseFloat(getInactiveSavings(selectedApp))).toFixed(1)}K`} detail="Including inactive licenses" />
          </section>

          {/* New Feature: Inactive Users Savings */}
          <div className="rounded-lg border border-indigo-100 bg-indigo-50 p-5 sm:p-6 shadow-sm dark:border-indigo-900/50 dark:bg-indigo-900/20">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-4">
                <div className="rounded-full bg-indigo-100 p-3 dark:bg-indigo-900/50 shrink-0">
                  <Users className="size-6 text-indigo-600 dark:text-indigo-400" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Inactive User License Optimization</h3>
                  <p className="mt-1 text-sm sm:text-base text-slate-600 dark:text-slate-300">
                    <span className="font-bold text-slate-900 dark:text-white">{getInactiveUsers(selectedApp)} users</span> have not logged in for over 6 months. 
                    Revoking these licenses can save <span className="font-bold text-emerald-600 dark:text-emerald-400">${getInactiveSavings(selectedApp)}K</span> monthly.
                  </p>
                </div>
              </div>
              <div className="flex gap-2 shrink-0">
                <button
                  onClick={() => setShowUsers(!showUsers)}
                  className="rounded-md border border-indigo-200 bg-white px-4 py-2.5 text-sm font-medium text-indigo-700 hover:bg-indigo-50 transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:border-indigo-800 dark:bg-slate-900 dark:text-indigo-300 dark:hover:bg-indigo-900/50"
                >
                  {showUsers ? 'Hide Users' : 'View List'}
                </button>
                <button 
                  onClick={() => {
                    setIsActioning(true);
                    setTimeout(() => {
                      setIsActioning(false);
                      setIsActioned(true);
                    }, 1500);
                  }}
                  disabled={isActioned || isActioning}
                  className={`flex items-center justify-center gap-2 w-[140px] rounded-md px-5 py-2.5 text-sm font-medium text-white transition-all shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-slate-900 ${
                    isActioned 
                      ? 'bg-emerald-600 hover:bg-emerald-700 focus:ring-emerald-500 cursor-default' 
                      : 'bg-indigo-600 hover:bg-indigo-700 focus:ring-indigo-500'
                  } ${isActioning ? 'opacity-80 cursor-wait' : ''}`}
                >
                  {isActioning ? (
                    "Processing..."
                  ) : isActioned ? (
                    <>
                      <CheckCircle2 className="size-4" />
                      Actioned
                    </>
                  ) : (
                    "Action Savings"
                  )}
                </button>
              </div>
            </div>
            
            {showUsers && (
              <div className="mt-6 border-t border-indigo-100 pt-4 dark:border-indigo-900/50">
                <h4 className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">Inactive User Accounts ({getInactiveUsers(selectedApp)})</h4>
                <div className="max-h-48 overflow-y-auto rounded-md border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
                  <table className="min-w-full divide-y divide-slate-200 text-sm dark:divide-slate-800">
                    <thead className="bg-slate-50 dark:bg-slate-900/50">
                      <tr>
                        <th className="px-4 py-2 text-left font-medium text-slate-500">Email Address</th>
                        <th className="px-4 py-2 text-right font-medium text-slate-500">Last Login</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {generateMockUsers(selectedApp, Math.min(getInactiveUsers(selectedApp), 20)).map((u, i) => (
                        <tr key={i}>
                          <td className="px-4 py-2 text-slate-700 dark:text-slate-300">{u.email}</td>
                          <td className="px-4 py-2 text-right text-slate-500">{u.lastLogin}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {getInactiveUsers(selectedApp) > 20 && (
                  <p className="mt-2 text-xs text-slate-500 text-center">Showing first 20 users...</p>
                )}
              </div>
            )}
          </div>

          <section className="grid gap-4 xl:grid-cols-3">
            <div className="xl:col-span-2">
              <CostTrendChart title={`${selectedApp} cost and historical spend`} data={monthlyTrend} />
            </div>
            <BreakdownList title="Cost composition" subtitle="By provider for this application" items={providerBreakdown} />
          </section>

          <section className="grid gap-4 lg:grid-cols-3">
            <Card className="p-5">
              <Activity className="size-5 text-blue-600" />
              <h2 className="mt-4 font-semibold">Usage trend</h2>
              <p className="mt-2 text-3xl font-bold">73%</p>
              <p className="mt-2 text-sm text-slate-500">Warehouse credit usage is increasing with query volume.</p>
            </Card>
            <Card className="p-5">
              <Database className="size-5 text-violet-600" />
              <h2 className="mt-4 font-semibold">Storage growth</h2>
              <p className="mt-2 text-3xl font-bold">42.8 TB</p>
              <p className="mt-2 text-sm text-slate-500">+4.2 TB this month · $8.1K storage cost.</p>
            </Card>
            <Card className="p-5">
              <Server className="size-5 text-emerald-600" />
              <h2 className="mt-4 font-semibold">Compute status</h2>
              <p className="mt-2 text-3xl font-bold">Healthy</p>
              <p className="mt-2 text-sm text-slate-500">2 warehouses have optimization opportunities.</p>
            </Card>
          </section>

          <section className="grid gap-4 lg:grid-cols-2">
            <Card className="p-5 sm:p-6">
              <h2 className="font-semibold mb-1">Resource breakdown</h2>
              <p className="text-xs text-slate-500 mb-4">Cost by warehouse and storage resource</p>
              <DonutChart data={resourceBreakdown} height={250} />
            </Card>
            <RankedTable title="Top expensive resources" items={resourceBreakdown} />
          </section>
        </>
      ) : (
        <div className="flex flex-col items-center justify-center py-24 text-center rounded-xl border border-dashed border-slate-300 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/50">
          <Activity className="size-10 text-slate-400 mb-4" />
          <h2 className="text-xl font-semibold text-slate-700 dark:text-slate-300">No Application Selected</h2>
          <p className="mt-2 text-slate-500">Please select a team and then choose an application to view its dashboard.</p>
        </div>
      )}
    </div>
  );
}
