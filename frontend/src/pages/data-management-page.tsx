import { useState } from "react";
import { PageHeader } from "../components/shared/page-header";
import { Card } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Database, Activity, RefreshCw, Plus, HardDrive, Clock, CheckCircle2, XCircle } from "lucide-react";

export function DataManagementPage() {
  const [isSyncing, setIsSyncing] = useState(false);

  const handleManualSync = () => {
    setIsSyncing(true);
    setTimeout(() => setIsSyncing(false), 3000);
  };

  const dataSources = [
    { id: 1, name: "AWS CUR Data", type: "Amazon Web Services", status: "Healthy", lastSync: "10 mins ago", records: "1.2M", icon: Database, color: "text-[#FF9900]" },
    { id: 2, name: "Azure Billing API", type: "Microsoft Azure", status: "Healthy", lastSync: "1 hour ago", records: "850K", icon: Database, color: "text-[#0089D6]" },
    { id: 3, name: "Datadog Usage", type: "Datadog", status: "Warning", lastSync: "12 hours ago", records: "15K", icon: Activity, color: "text-[#632CA6]" },
    { id: 4, name: "Snowflake Metadata", type: "Snowflake", status: "Healthy", lastSync: "5 mins ago", records: "42K", icon: HardDrive, color: "text-[#29B5E8]" }
  ];

  const syncHistory = [
    { id: "sync-1029", source: "AWS CUR Data", time: "10:00 AM, Today", duration: "45s", rows: "12,500", status: "Success" },
    { id: "sync-1028", source: "Snowflake Metadata", time: "09:55 AM, Today", duration: "12s", rows: "340", status: "Success" },
    { id: "sync-1027", source: "Azure Billing API", time: "09:00 AM, Today", duration: "1m 15s", rows: "8,900", status: "Success" },
    { id: "sync-1026", source: "Datadog Usage", time: "10:00 PM, Yesterday", duration: "5s", rows: "0", status: "Failed" },
    { id: "sync-1025", source: "AWS CUR Data", time: "10:00 AM, Yesterday", duration: "42s", rows: "11,200", status: "Success" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader 
        eyebrow="Integration" 
        title="Data Management" 
        description="Monitor ETL pipelines, manage data sources, and check integration health." 
        actions={
          <div className="flex gap-3">
            <button 
              onClick={handleManualSync}
              disabled={isSyncing}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 text-sm font-semibold rounded-md shadow-sm hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`size-4 ${isSyncing ? "animate-spin text-blue-600" : ""}`} /> 
              {isSyncing ? "Syncing Data..." : "Run Manual Sync"}
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-md shadow-sm hover:bg-blue-700 transition-colors">
              <Plus className="size-4" /> Add Source
            </button>
          </div>
        }
      />

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5 flex items-start gap-4">
          <div className="p-3 bg-blue-100 text-blue-600 rounded-lg dark:bg-blue-900/50 dark:text-blue-400"><Database className="size-5" /></div>
          <div><p className="text-sm font-medium text-slate-500">Active Sources</p><p className="text-2xl font-bold">4</p></div>
        </Card>
        <Card className="p-5 flex items-start gap-4">
          <div className="p-3 bg-emerald-100 text-emerald-600 rounded-lg dark:bg-emerald-900/50 dark:text-emerald-400"><RefreshCw className="size-5" /></div>
          <div><p className="text-sm font-medium text-slate-500">Syncs Today</p><p className="text-2xl font-bold">24</p></div>
        </Card>
        <Card className="p-5 flex items-start gap-4">
          <div className="p-3 bg-purple-100 text-purple-600 rounded-lg dark:bg-purple-900/50 dark:text-purple-400"><HardDrive className="size-5" /></div>
          <div><p className="text-sm font-medium text-slate-500">Total Records</p><p className="text-2xl font-bold">2.1M</p></div>
        </Card>
        <Card className="p-5 flex items-start gap-4">
          <div className="p-3 bg-red-100 text-red-600 rounded-lg dark:bg-red-900/50 dark:text-red-400"><XCircle className="size-5" /></div>
          <div><p className="text-sm font-medium text-slate-500">Failed Syncs (24h)</p><p className="text-2xl font-bold">1</p></div>
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Connected Sources */}
        <div className="xl:col-span-2 space-y-4">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Connected Sources</h2>
          <div className="grid gap-4">
            {dataSources.map((source) => (
              <Card key={source.id} className="p-5 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={`p-3 bg-slate-100 rounded-lg dark:bg-slate-800 ${source.color}`}>
                    <source.icon className="size-6" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white">{source.name}</h3>
                    <p className="text-sm text-slate-500">{source.type} • {source.records} records</p>
                  </div>
                </div>
                <div className="flex items-center gap-6 text-sm">
                  <div className="text-right hidden sm:block">
                    <p className="font-medium text-slate-900 dark:text-slate-300">Last Sync</p>
                    <p className="text-slate-500 flex items-center justify-end gap-1"><Clock className="size-3" /> {source.lastSync}</p>
                  </div>
                  <Badge tone={source.status === "Healthy" ? "success" : "warning"}>{source.status}</Badge>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Sync History */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Recent Sync History</h2>
          <Card className="overflow-hidden">
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {syncHistory.map((job) => (
                <div key={job.id} className="p-4 hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-sm text-slate-900 dark:text-white">{job.source}</span>
                    {job.status === "Success" ? (
                      <CheckCircle2 className="size-4 text-emerald-500" />
                    ) : (
                      <XCircle className="size-4 text-red-500" />
                    )}
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>{job.time}</span>
                    <span>{job.duration} • {job.rows} rows</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="p-3 bg-slate-50 border-t border-slate-100 text-center dark:bg-slate-900/50 dark:border-slate-800">
              <button className="text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400">View All Logs</button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
