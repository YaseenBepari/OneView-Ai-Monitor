import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BreakdownList } from "../components/charts/breakdown-list";
import { CostTrendChart } from "../components/charts/cost-trend-chart";
import { BarChart } from "../components/charts/bar-chart";
import { TimeGranularitySwitcher, Granularity } from "../components/ui/time-granularity-switcher";
import { FilterBar } from "../components/shared/filter-bar";
import { MetricCard } from "../components/shared/metric-card";
import { PageHeader } from "../components/shared/page-header";
import { RankedTable } from "../components/shared/ranked-table";
import { Badge } from "../components/ui/badge";
import { Card } from "../components/ui/card";
import { api, type TeamSummary } from "../lib/api-client";
import { formatCurrency } from "../lib/formatters";
import { useDateFilter } from "../contexts/date-filter-context";

export function TeamExplorerPage() {
  const [teams, setTeams] = useState<TeamSummary[]>([]);
  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const { dateFrom, dateTo, granularity, setGranularity } = useDateFilter();
  const [mockSelectedTeam, setMockSelectedTeam] = useState("");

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
    api.getTeams({ dateFrom, dateTo, granularity }).then((d) => { 
      setTeams(d);
      if (d.length > 0 && !selectedTeamId) setSelectedTeamId(d[0].team_id);
      setLoading(false); 
    }).catch(() => setLoading(false));
  }, [dateFrom, dateTo, granularity]);

  if (loading) return <div className="grid min-h-[50vh] place-items-center text-sm text-slate-500">Loading teams…</div>;

  const topTeam = teams.find(t => t.team_id === selectedTeamId) || teams[0];
  const teamBreakdown = teams.map((t, i) => ({
    name: t.team_name,
    value: t.monthly_cost_usd,
    change: t.cost_trend_pct,
    color: ["#7c3aed", "#14b8a6", "#ec4899", "#3b82f6", "#f59e0b"][i % 5],
  }));

  const trendData = [
    { label: "Jan", cost: 182000, previous: 166000, usage: 61 },
    { label: "Feb", cost: 194000, previous: 171000, usage: 64 },
    { label: "Mar", cost: 207000, previous: 186000, usage: 67 },
    { label: "Apr", cost: 214000, previous: 196000, usage: 65 },
    { label: "May", cost: 219000, previous: 205000, usage: 69 },
    { label: "Jun", cost: 245900, previous: 218900, usage: 73 },
  ];

  return (
    <div className="space-y-6">
      <PageHeader 
        eyebrow="Allocation / Teams" 
        title={topTeam ? topTeam.team_name : "Teams"} 
        description="Application, provider, and resource spend for teams." 
        actions={
          <div className="flex items-center gap-4">
            <TimeGranularitySwitcher value={granularity as Granularity} onChange={setGranularity as any} />
            <div className="flex items-center gap-3">
              <select
                value={selectedTeamId ?? ""}
                onChange={(e) => setSelectedTeamId(e.target.value)}
                className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 shadow-sm outline-none hover:bg-slate-50 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                {teams.map((t) => (
                  <option key={t.team_id} value={t.team_id}>{t.team_name}</option>
                ))}
              </select>
              <Badge tone="info">{teams.length} teams loaded</Badge>
            </div>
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
            value={mockSelectedTeam}
            onChange={(e) => setMockSelectedTeam(e.target.value)}
            className="mt-1 block w-full max-w-xs rounded-md border-slate-300 py-2 pl-3 pr-10 text-base focus:border-blue-500 focus:outline-none focus:ring-blue-500 sm:text-sm dark:bg-slate-900 dark:border-slate-700"
          >
            <option value="">-- Select a Team --</option>
            {TEAMS.map((team) => (
              <option key={team} value={team}>{team}</option>
            ))}
          </select>
        </div>

        {mockSelectedTeam && (
          <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-lg font-medium">Projects for {mockSelectedTeam}</h3>
            <ul className="mt-4 list-disc pl-5 space-y-2 text-slate-600 dark:text-slate-400">
              {MOCK_PROJECTS[mockSelectedTeam]?.map((project) => (
                <li key={project}>
                  <Link to={`/applications/${encodeURIComponent(project)}`} className="text-blue-600 hover:text-blue-800 hover:underline dark:text-blue-400 dark:hover:text-blue-300 font-medium">
                    {project}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Top team spend" value={formatCurrency(topTeam?.monthly_cost_usd ?? 0)} trend={topTeam?.cost_trend_pct ?? 0} detail={`${topTeam?.cost_trend_pct ?? 0}% vs previous period`} accent="warning" />
        <MetricCard label="Total teams" value={String(teams.length)} detail="Active teams tracked" />
        <MetricCard label="Total resources" value={String(teams.reduce((s, t) => s + t.resource_count, 0))} detail="Across all teams" />
        <MetricCard label="Total applications" value={String(teams.reduce((s, t) => s + t.application_count, 0))} detail="Tracked applications" />
      </section>

      <section className="grid gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <CostTrendChart title="Organization cost trend" data={trendData} />
        </div>
        <Card className="p-5">
          <h2 className="font-semibold">Team cost ranking</h2>
          <p className="mt-1 text-xs text-slate-500">Sorted by monthly spend</p>
          <div className="mt-5 space-y-3">
            {teams.map((t, i) => (
              <div key={t.team_id} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <span className="flex size-6 items-center justify-center rounded-full bg-slate-100 text-xs font-bold dark:bg-slate-800">{i + 1}</span>
                  <span className="font-medium">{t.team_name}</span>
                </div>
                <span className="font-semibold tabular-nums">{formatCurrency(t.monthly_cost_usd)}</span>
              </div>
            ))}
          </div>
        </Card>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5 sm:p-6">
          <h2 className="font-semibold mb-1">Team spend comparison</h2>
          <p className="text-xs text-slate-500 mb-4">Monthly cost by team</p>
          <BarChart data={teamBreakdown} xKey="name" yKey="value" height={250} />
        </Card>
        <RankedTable title="Largest cost changes" items={teamBreakdown} />
      </section>
    </div>
  );
}
