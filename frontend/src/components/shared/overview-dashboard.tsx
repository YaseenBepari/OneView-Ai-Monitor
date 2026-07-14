import { AlertTriangle, ArrowUpRight } from "lucide-react";
import { BreakdownList } from "../charts/breakdown-list";
import { CostTrendChart } from "../charts/cost-trend-chart";
import { DonutChart } from "../charts/donut-chart";
import { MetricCard } from "./metric-card";
import { RankedTable } from "./ranked-table";
import { Badge } from "../ui/badge";
import { Card } from "../ui/card";
import { type OverviewData } from "../../lib/api-client";
import { formatCurrency } from "../../lib/formatters";

export function OverviewDashboard({ data }: { data: OverviewData }) {
  const monthlyTrend = data.monthly_trend;
  const providerBreakdown = data.provider_breakdown;
  const teamBreakdown = data.team_breakdown;

  return (
    <>
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Total cloud spend" value={formatCurrency(data.current_month_cost)} trend={data.variance_pct} detail={`${data.variance_pct}% vs previous period`} accent="warning" />
        <MetricCard label="Budget status" value={`${data.budget_used_pct}% used`} trend={data.budget_used_pct > 90 ? data.budget_used_pct - 100 : 0} detail={`${formatCurrency(data.budget_remaining)} remaining`} />
        <MetricCard label="Forecasted spend" value={formatCurrency(data.forecast_cost)} detail="Next month projection" />
        <MetricCard label="Potential savings" value={formatCurrency(data.potential_savings)} detail={`${data.opportunity_count} open opportunities`} />
      </section>

      <section className="grid gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <CostTrendChart title="Cloud spend trend" data={monthlyTrend} />
        </div>
        <Card className="p-5 sm:p-6">
          <div className="flex justify-between">
            <div>
              <h2 className="font-semibold">Budget performance</h2>
              <p className="mt-1 text-xs text-slate-500">Monthly cloud budget</p>
            </div>
            <Badge tone={data.budget_used_pct > 90 ? "danger" : "warning"}>
              {data.budget_used_pct > 90 ? "Alert" : "Watch"}
            </Badge>
          </div>
          <p className="mt-8 text-3xl font-bold">
            {formatCurrency(data.current_month_cost)}{" "}
            <span className="text-base font-medium text-slate-500">of {formatCurrency(data.budget_total)}</span>
          </p>
          <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div className="h-full rounded-full bg-amber-500" style={{ width: `${Math.min(data.budget_used_pct, 100)}%` }} />
          </div>
          <div className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between"><span className="text-slate-500">Forecast</span><strong>{formatCurrency(data.forecast_cost)}</strong></div>
            <div className="flex justify-between"><span className="text-slate-500">Daily burn rate</span><strong>{formatCurrency(data.daily_burn_rate)}</strong></div>
          </div>
          <div className="mt-6 flex gap-2 rounded-lg bg-amber-50 p-3 text-xs leading-5 text-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />Spend accelerated this period. Review the top cost changes below.
          </div>
        </Card>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5 sm:p-6">
          <h2 className="font-semibold mb-1">Spend by cloud provider</h2>
          <p className="text-xs text-slate-500 mb-4">Current cost and period change</p>
          <DonutChart data={providerBreakdown} height={250} />
        </Card>
        <Card className="p-5 sm:p-6">
          <h2 className="font-semibold mb-1">Top spending teams</h2>
          <p className="text-xs text-slate-500 mb-4">Ownership view for the selected period</p>
          <DonutChart data={teamBreakdown} height={250} />
        </Card>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RankedTable title="Largest cost changes" items={[...teamBreakdown].sort((a, b) => b.change - a.change)} />
        </div>
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Executive insight</h2>
            <ArrowUpRight className="size-4 text-blue-600" />
          </div>
          <p className="mt-5 text-3xl font-bold">+{formatCurrency(data.current_month_cost - data.previous_month_cost)}</p>
          <p className="mt-2 text-sm font-medium">AWS Compute is the largest cost increase.</p>
          <p className="mt-2 text-xs leading-5 text-slate-500">Driven by Data Team production workloads. Open Cost Explorer to investigate the resource-level drivers.</p>
          <button className="mt-5 text-sm font-semibold text-blue-700 hover:text-blue-600 dark:text-blue-300">Investigate change →</button>
        </Card>
      </section>
    </>
  );
}
