import { useEffect, useState } from "react";
import { FilterBar } from "../components/shared/filter-bar";
import { PageHeader } from "../components/shared/page-header";
import { Badge } from "../components/ui/badge";
import { api, type OverviewData } from "../lib/api-client";
import { useDateFilter } from "../contexts/date-filter-context";
import { OverviewDashboard } from "../components/shared/overview-dashboard";
import { TimeGranularitySwitcher, Granularity } from "../components/ui/time-granularity-switcher";

export function ExecutiveOverviewPage() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const { dateFrom, dateTo, granularity, setGranularity } = useDateFilter();
  const [selectedTeam, setSelectedTeam] = useState("");

  const TEAMS = [
    "Data Engineer",
    "ISTM",
    "Commercial (Team Salesforce)",
    "IT Team",
    "Portfolio",
    "Marketing"
  ];
  
  const MOCK_PROJECTS: Record<string, string[]> = {
    "Data Engineer": ["Data Pipeline V2", "Analytics Dashboard", "ML Models Training"],
    "Commercial (Team Salesforce)": ["Pricing Engine", "Billing API", "Sales CRM Integration"],
    "ISTM": ["ITSM Portal", "Workflow Automations", "CMDB Sync"],
    "IT Team": ["Network Automation", "Active Directory Sync", "VPN Gateway"],
    "Portfolio": ["Investment Tracker", "Asset Management", "Portfolio Analytics"],
    "Marketing": ["Campaign Manager", "Lead Gen Funnel", "SEO Optimizer"]
  };

  useEffect(() => {
    setLoading(true);
    api.getOverview({ dateFrom, dateTo, granularity }).then((d) => { setData(d); setLoading(false); }).catch(() => setLoading(false));
  }, [dateFrom, dateTo, granularity]);

  if (loading) return <div className="grid min-h-[50vh] place-items-center text-sm text-slate-500">Loading overview…</div>;
  if (!data) return <div className="grid min-h-[50vh] place-items-center text-sm text-red-500">Failed to load data</div>;

  const monthlyTrend = data.monthly_trend;
  const providerBreakdown = data.provider_breakdown;
  const teamBreakdown = data.team_breakdown;

  return (
    <div className="space-y-6">
      <PageHeader 
        eyebrow="Executive view" 
        title="Cloud spend overview" 
        description="A concise view of spend, ownership, and optimization signals across your cloud estate." 
        actions={
          <div className="flex items-center gap-4">
            <TimeGranularitySwitcher value={granularity as Granularity} onChange={setGranularity as any} />
            <Badge tone="success">Live API data</Badge>
          </div>
        } 
      />
      <FilterBar />

      <section className="flex flex-col gap-4">
        <div>
          <label htmlFor="team-select" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
            Select Team to view Projects
          </label>
          <select
            id="team-select"
            value={selectedTeam}
            onChange={(e) => setSelectedTeam(e.target.value)}
            className="mt-1 block w-full max-w-xs rounded-md border-slate-300 py-2 pl-3 pr-10 text-base focus:border-blue-500 focus:outline-none focus:ring-blue-500 sm:text-sm dark:bg-slate-900 dark:border-slate-700"
          >
            <option value="">-- Select a Team --</option>
            {TEAMS.map((team) => (
              <option key={team} value={team}>{team}</option>
            ))}
          </select>
        </div>

        {selectedTeam && (
          <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-lg font-medium">Projects for {selectedTeam}</h3>
            <ul className="mt-4 list-disc pl-5 space-y-2 text-slate-600 dark:text-slate-400">
              {MOCK_PROJECTS[selectedTeam]?.map((project) => (
                <li key={project}>{project}</li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section>
        <OverviewDashboard data={data} />
      </section>
    </div>
  );
}
