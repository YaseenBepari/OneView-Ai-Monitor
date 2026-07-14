import { Clock3, MapPin, ServerCog, UserRound } from "lucide-react";
import { CostTrendChart } from "../components/charts/cost-trend-chart";
import { Sparkline } from "../components/charts/sparkline";
import { TimeGranularitySwitcher, Granularity } from "../components/ui/time-granularity-switcher";
import { FilterBar } from "../components/shared/filter-bar";
import { MetricCard } from "../components/shared/metric-card";
import { PageHeader } from "../components/shared/page-header";
import { RankedTable } from "../components/shared/ranked-table";
import { Badge } from "../components/ui/badge";
import { Card } from "../components/ui/card";
import { useDateFilter } from "../contexts/date-filter-context";

// Helper for generating deterministic mock numbers from a string
const seededRandom = (seed: string, index: number) => {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  return Math.abs(Math.sin(hash + index)) * 100;
};

const metadata = [
  [UserRound, "Owner", "Data Team"],
  [ServerCog, "Provider", "AWS · analytics-prod"],
  [MapPin, "Region", "us-east-1"],
  [Clock3, "Last updated", "Today, 09:30 UTC"]
] as const;

export function ResourceExplorerPage() {
  const { granularity, setGranularity } = useDateFilter();

  // Dynamic Chart Data based on hardcoded resource id for demo
  const resourceId = "prod-etl-warehouse";

  const monthlyTrend = [
    { label: "Jan", cost: seededRandom(resourceId, 1) },
    { label: "Feb", cost: seededRandom(resourceId, 2) },
    { label: "Mar", cost: seededRandom(resourceId, 3) },
    { label: "Apr", cost: seededRandom(resourceId, 4) },
    { label: "May", cost: seededRandom(resourceId, 5) },
    { label: "Jun", cost: seededRandom(resourceId, 6) }
  ];

  const resourceBreakdown = [
    { name: "Compute", value: seededRandom(resourceId, 10), change: 1.2, color: "#f59e0b", current_cost: seededRandom(resourceId, 10) * 100 },
    { name: "Storage", value: seededRandom(resourceId, 11), change: -0.5, color: "#3b82f6", current_cost: seededRandom(resourceId, 11) * 100 },
    { name: "Data Transfer", value: seededRandom(resourceId, 12), change: 4.1, color: "#10b981", current_cost: seededRandom(resourceId, 12) * 100 }
  ];

  return (
    <div className="space-y-6">
      <PageHeader 
        eyebrow="Resources / Snowflake" 
        title="prod-etl-warehouse" 
        description="Snowflake Warehouse · Production · Resource ID: wh-prod-etl-001" 
        actions={
          <div className="flex items-center gap-4">
            <TimeGranularitySwitcher value={granularity as Granularity} onChange={setGranularity as any} />
            <div className="flex gap-2">
              <Badge tone="success">Active</Badge>
              <Badge tone="info">Production</Badge>
            </div>
          </div>
        } 
      />
      <FilterBar scope="prod-etl-warehouse" />
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Current cost" value="$8.2K" detail="Selected period" />
        <MetricCard label="Cost change" value="+$1.9K" trend={31.1} detail="31.1% vs previous period" accent="warning" />
        <MetricCard label="Compute utilization" value="62%" detail="Peak utilization: 89%" />
        <MetricCard label="Potential savings" value="$1.6K" detail="Idle compute opportunity" />
      </section>
      <section className="grid gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <CostTrendChart title="Historical cost" data={monthlyTrend} />
        </div>
        <Card className="p-5">
          <h2 className="font-semibold">Resource context</h2>
          <dl className="mt-5 space-y-4">
            {metadata.map(([Icon, label, value]) => (
              <div key={label} className="flex gap-3">
                <Icon className="mt-0.5 size-4 text-slate-400" />
                <div>
                  <dt className="text-xs font-medium text-slate-500">{label as React.ReactNode}</dt>
                  <dd className="mt-0.5 text-sm font-semibold">{value as React.ReactNode}</dd>
                </div>
              </div>
            ))}
          </dl>
        </Card>
      </section>
      <section className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="font-semibold">Usage trend</h2>
          <p className="mt-2 text-sm text-slate-500">Compute use remains below the target range during weekends.</p>
          <div className="mt-6 flex h-28 items-end gap-2">
            {[42, 51, 35, 67, 58, 46, 32].map((value, index) => (
              <div key={index} className="flex flex-1 flex-col justify-end">
                <div className="rounded-t bg-blue-500 transition-all hover:bg-blue-600" style={{ height: `${value}%` }} />
              </div>
            ))}
          </div>
          <div className="mt-3 flex justify-between text-xs text-slate-500">
            <span>Mon</span>
            <span>Sun</span>
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex justify-between">
            <h2 className="font-semibold">Optimization evidence</h2>
            <Badge tone="warning">High priority</Badge>
          </div>
          <p className="mt-5 text-2xl font-bold">
            $1.6K <span className="text-sm font-medium text-slate-500">estimated monthly savings</span>
          </p>
          <ul className="mt-5 space-y-2 text-sm text-slate-600 dark:text-slate-400">
            <li>• Average utilization is 22% outside business hours.</li>
            <li>• Resource is active continuously.</li>
            <li>• Rightsizing evaluation is recommended.</li>
          </ul>
          <button className="mt-6 text-sm font-semibold text-blue-700 dark:text-blue-300">
            Review opportunity →
          </button>
        </Card>
      </section>
      <RankedTable title="Billing and cost detail" items={resourceBreakdown} />
    </div>
  );
}
