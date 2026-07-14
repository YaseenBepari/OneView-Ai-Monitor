import { useState, useRef } from "react";
import { Upload, FileSpreadsheet, CheckCircle, AlertTriangle, X, Loader2, DollarSign, BarChart3, TrendingUp, PieChart as PieChartIcon, Send } from "lucide-react";
import { toJpeg } from "html-to-image";
import { jsPDF } from "jspdf";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid, Area, AreaChart } from "recharts";
import { api, type UploadDashboardData, type CostMatrixRow, type PieSlice, type TimeSeriesPoint } from "../lib/api-client";
import { Card } from "../components/ui/card";

const formatCurrency = (n: number) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 });

export function UploadDataPage() {
  const [files, setFiles] = useState<{ name: string; size: string; status: "success" | "error" | "pending" }[]>([]);
  const [dragging, setDragging] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [dashboard, setDashboard] = useState<UploadDashboardData | null>(null);
  const [timeView, setTimeView] = useState<"daily" | "monthly" | "yearly">("monthly");
  const [matrixView, setMatrixView] = useState<"provider" | "department" | "service">("provider");
  
  // Email state
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [sendSuccess, setSendSuccess] = useState(false);
  const [sendError, setSendError] = useState("");
  
  const inputRef = useRef<HTMLInputElement>(null);

  function formatSize(bytes: number) {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  }

  async function handleFiles(fileList: FileList | null) {
    if (!fileList) return;
    const newFiles = Array.from(fileList).map((f) => ({
      name: f.name, size: formatSize(f.size), status: "pending" as const, fileObj: f,
    }));
    setFiles((prev) => [...prev, ...newFiles.map(f => ({ name: f.name, size: f.size, status: f.status }))]);
    for (const fileItem of newFiles) {
      const ext = fileItem.name.toLowerCase();
      if (ext.endsWith(".csv") || ext.endsWith(".xlsx") || ext.endsWith(".xls")) {
        try {
          await api.uploadFile(fileItem.fileObj);
          setFiles((prev) => prev.map(f => f.name === fileItem.name ? { ...f, status: "success" } : f));
        } catch {
          setFiles((prev) => prev.map(f => f.name === fileItem.name ? { ...f, status: "error" } : f));
        }
      } else {
        setFiles((prev) => prev.map(f => f.name === fileItem.name ? { ...f, status: "error" } : f));
      }
    }
  }

  async function handleProcess() {
    setProcessing(true);
    setDashboard(null);
    try {
      const data = await api.processUploads();
      setDashboard(data);
    } catch (e) {
      console.error(e);
      alert("Failed to process files. Check the console for details.");
    } finally {
      setProcessing(false);
    }
  }

  const getTimeData = (): TimeSeriesPoint[] => {
    if (!dashboard) return [];
    if (timeView === "daily") return dashboard.daily_trend;
    if (timeView === "yearly") return dashboard.yearly_trend;
    return dashboard.monthly_trend;
  };

  const getMatrixData = (): CostMatrixRow[] => {
    if (!dashboard) return [];
    if (matrixView === "department") return dashboard.cost_matrix_by_department;
    if (matrixView === "service") return dashboard.cost_matrix_by_service;
    return dashboard.cost_matrix_by_provider;
  };

  const handleSendReport = async () => {
    if (!email) return;
    setSending(true);
    setSendSuccess(false);
    setSendError("");
    
    try {
      const reportElement = document.getElementById("dashboard-report");
      if (!reportElement) throw new Error("Dashboard not found");
      
      const imgData = await toJpeg(reportElement, { quality: 0.95, backgroundColor: '#ffffff', pixelRatio: 2 });
      
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });
      
      const pdfWidth = pdf.internal.pageSize.getWidth();
      // Estimate height based on aspect ratio of the captured element
      const aspectRatio = reportElement.offsetHeight / reportElement.offsetWidth;
      const pdfHeight = pdfWidth * aspectRatio;
      
      let heightLeft = pdfHeight;
      let position = 0;
      
      pdf.addImage(imgData, "JPEG", 0, position, pdfWidth, pdfHeight);
      heightLeft -= pdf.internal.pageSize.getHeight();
      
      while (heightLeft > 0) {
        position = heightLeft - pdfHeight;
        pdf.addPage();
        pdf.addImage(imgData, "JPEG", 0, position, pdfWidth, pdfHeight);
        heightLeft -= pdf.internal.pageSize.getHeight();
      }
      
      const pdfBlob = pdf.output("blob");
      await api.sendReport(email, pdfBlob);
      setSendSuccess(true);
      setEmail("");
    } catch (e: any) {
      console.error(e);
      setSendError(e.message || "Failed to send report");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-blue-600">Data / Upload</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">Upload Your Data</h1>
        <p className="mt-2 text-sm text-slate-500 max-w-2xl">Import CSV or Excel files to auto-generate dashboards and cost analysis.</p>
      </div>

      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); handleFiles(e.dataTransfer.files); }}
        onClick={() => inputRef.current?.click()}
        className={`cursor-pointer rounded-xl border-2 border-dashed p-12 text-center transition-colors ${dragging ? "border-blue-400 bg-blue-50 dark:bg-blue-950/20" : "border-slate-200 bg-white hover:border-blue-300 dark:border-slate-700 dark:bg-slate-950"}`}
      >
        <input ref={inputRef} type="file" multiple accept=".csv,.xlsx,.xls" className="hidden" onChange={(e) => handleFiles(e.target.files)} />
        <Upload className="mx-auto size-10 text-slate-300 dark:text-slate-600 mb-4" />
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">Drop files here or click to browse</p>
        <p className="text-xs text-slate-400 mt-1">Supports CSV, XLSX (max 50MB)</p>
      </div>

      {/* File list */}
      {files.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
          <h2 className="text-lg font-bold mb-4">Uploaded Files</h2>
          <div className="space-y-2">
            {files.map((f, i) => (
              <div key={i} className="flex items-center justify-between rounded-lg border border-slate-100 p-3 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <FileSpreadsheet className="size-5 text-blue-500" />
                  <div>
                    <p className="text-sm font-medium">{f.name}</p>
                    <p className="text-xs text-slate-400">{f.size}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {f.status === "success" ? (
                    <span className="flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"><CheckCircle className="size-3" />Ready</span>
                  ) : f.status === "pending" ? (
                    <span className="flex items-center gap-1 rounded-md bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-700 dark:bg-blue-900/40 dark:text-blue-300"><Loader2 className="size-3 animate-spin" />Uploading</span>
                  ) : (
                    <span className="flex items-center gap-1 rounded-md bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-700 dark:bg-red-900/40 dark:text-red-300"><AlertTriangle className="size-3" />Failed</span>
                  )}
                  <button onClick={() => setFiles(files.filter((_, j) => j !== i))} className="rounded-md p-1 text-slate-400 hover:text-red-500"><X className="size-4" /></button>
                </div>
              </div>
            ))}
          </div>
          <button onClick={handleProcess} disabled={processing} className="mt-4 flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors disabled:opacity-50">
            {processing && <Loader2 className="size-4 animate-spin" />}
            {processing ? "Processing..." : "Process & Generate Dashboard"}
          </button>
        </div>
      )}

      {/* ═══ GENERATED DASHBOARD ═══ */}
      {dashboard && (
        <div className="space-y-6 pt-6 border-t border-slate-200 dark:border-slate-800">
          <div id="dashboard-report" className="space-y-6 bg-slate-50 p-4 dark:bg-slate-950 rounded-xl border border-transparent">
            <h2 className="text-2xl font-bold flex items-center gap-2"><BarChart3 className="size-6 text-blue-600" /> Generated Dashboard</h2>

          {/* ── Summary Metrics ── */}
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Card className="p-5">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-blue-100 p-2.5 dark:bg-blue-900/40"><DollarSign className="size-5 text-blue-600" /></div>
                <div>
                  <p className="text-xs text-slate-500">Total Cost</p>
                  <p className="text-xl font-bold">{formatCurrency(dashboard.total_cost)}</p>
                </div>
              </div>
            </Card>
            <Card className="p-5">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-emerald-100 p-2.5 dark:bg-emerald-900/40"><TrendingUp className="size-5 text-emerald-600" /></div>
                <div>
                  <p className="text-xs text-slate-500">Total Budget</p>
                  <p className="text-xl font-bold">{formatCurrency(dashboard.total_budget)}</p>
                </div>
              </div>
            </Card>
            <Card className="p-5">
              <div className="flex items-center gap-3">
                <div className={`rounded-lg p-2.5 ${dashboard.budget_variance < 0 ? "bg-emerald-100 dark:bg-emerald-900/40" : "bg-red-100 dark:bg-red-900/40"}`}>
                  <BarChart3 className={`size-5 ${dashboard.budget_variance < 0 ? "text-emerald-600" : "text-red-600"}`} />
                </div>
                <div>
                  <p className="text-xs text-slate-500">Budget Variance</p>
                  <p className="text-xl font-bold">{formatCurrency(dashboard.budget_variance)}</p>
                </div>
              </div>
            </Card>
            <Card className="p-5">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-violet-100 p-2.5 dark:bg-violet-900/40"><FileSpreadsheet className="size-5 text-violet-600" /></div>
                <div>
                  <p className="text-xs text-slate-500">Total Records</p>
                  <p className="text-xl font-bold">{dashboard.total_records.toLocaleString()}</p>
                </div>
              </div>
            </Card>
          </section>

          {/* ── Pie Charts ── */}
          <section className="grid gap-4 lg:grid-cols-3">
            <PieChartCard title="Spend by Provider" data={dashboard.provider_pie} />
            <PieChartCard title="Spend by Category" data={dashboard.category_pie} />
            <PieChartCard title="Spend by Department" data={dashboard.department_pie} />
          </section>

          {/* ── Cost Matrix ── */}
          <section>
            <Card className="p-5 sm:p-6">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="font-semibold flex items-center gap-2"><DollarSign className="size-4 text-blue-600" /> Spend / Total Cost Matrix</h2>
                  <p className="mt-1 text-xs text-slate-500">Breakdown of raw cost, discounts, actual spend, tax, total, budget & variance</p>
                </div>
                <div className="flex gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                  {(["provider", "department", "service"] as const).map((v) => (
                    <button key={v} onClick={() => setMatrixView(v)} className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${matrixView === v ? "bg-white shadow text-blue-700 dark:bg-slate-700 dark:text-blue-300" : "text-slate-500 hover:text-slate-700"}`}>
                      {v.charAt(0).toUpperCase() + v.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-700">
                      <th className="py-3 pr-4 text-left font-semibold text-slate-600 dark:text-slate-300">{matrixView.charAt(0).toUpperCase() + matrixView.slice(1)}</th>
                      <th className="py-3 px-3 text-right font-semibold text-slate-600 dark:text-slate-300">Raw Cost</th>
                      <th className="py-3 px-3 text-right font-semibold text-slate-600 dark:text-slate-300">Discount</th>
                      <th className="py-3 px-3 text-right font-semibold text-slate-600 dark:text-slate-300">Actual Spend</th>
                      <th className="py-3 px-3 text-right font-semibold text-slate-600 dark:text-slate-300">Tax</th>
                      <th className="py-3 px-3 text-right font-semibold text-blue-600 dark:text-blue-400">Total Cost</th>
                      <th className="py-3 px-3 text-right font-semibold text-slate-600 dark:text-slate-300">Budget</th>
                      <th className="py-3 pl-3 text-right font-semibold text-slate-600 dark:text-slate-300">Variance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {getMatrixData().map((row, i) => (
                      <tr key={i} className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors">
                        <td className="py-3 pr-4 font-medium">{row.label}</td>
                        <td className="py-3 px-3 text-right tabular-nums">{formatCurrency(row.raw_cost)}</td>
                        <td className="py-3 px-3 text-right tabular-nums text-red-600 dark:text-red-400">-{formatCurrency(Math.abs(row.discount))}</td>
                        <td className="py-3 px-3 text-right tabular-nums">{formatCurrency(row.actual_spend)}</td>
                        <td className="py-3 px-3 text-right tabular-nums">{formatCurrency(row.tax)}</td>
                        <td className="py-3 px-3 text-right tabular-nums font-semibold text-blue-700 dark:text-blue-300">{formatCurrency(row.total_cost)}</td>
                        <td className="py-3 px-3 text-right tabular-nums">{formatCurrency(row.budget)}</td>
                        <td className={`py-3 pl-3 text-right tabular-nums font-semibold ${row.variance < 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}`}>{formatCurrency(row.variance)}</td>
                      </tr>
                    ))}
                    {/* Totals row */}
                    {getMatrixData().length > 0 && (
                      <tr className="border-t-2 border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900/50 font-bold">
                        <td className="py-3 pr-4">Total</td>
                        <td className="py-3 px-3 text-right tabular-nums">{formatCurrency(getMatrixData().reduce((s, r) => s + r.raw_cost, 0))}</td>
                        <td className="py-3 px-3 text-right tabular-nums text-red-600 dark:text-red-400">-{formatCurrency(Math.abs(getMatrixData().reduce((s, r) => s + r.discount, 0)))}</td>
                        <td className="py-3 px-3 text-right tabular-nums">{formatCurrency(getMatrixData().reduce((s, r) => s + r.actual_spend, 0))}</td>
                        <td className="py-3 px-3 text-right tabular-nums">{formatCurrency(getMatrixData().reduce((s, r) => s + r.tax, 0))}</td>
                        <td className="py-3 px-3 text-right tabular-nums text-blue-700 dark:text-blue-300">{formatCurrency(getMatrixData().reduce((s, r) => s + r.total_cost, 0))}</td>
                        <td className="py-3 px-3 text-right tabular-nums">{formatCurrency(getMatrixData().reduce((s, r) => s + r.budget, 0))}</td>
                        <td className={`py-3 pl-3 text-right tabular-nums ${getMatrixData().reduce((s, r) => s + r.variance, 0) < 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}`}>{formatCurrency(getMatrixData().reduce((s, r) => s + r.variance, 0))}</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          </section>

          {/* ── Time-series Breakdown ── */}
          <section>
            <Card className="p-5 sm:p-6">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="font-semibold flex items-center gap-2"><TrendingUp className="size-4 text-blue-600" /> Spend Over Time</h2>
                  <p className="mt-1 text-xs text-slate-500">Cost breakdown by day, month, and year</p>
                </div>
                <div className="flex gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                  {(["daily", "monthly", "yearly"] as const).map((v) => (
                    <button key={v} onClick={() => setTimeView(v)} className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${timeView === v ? "bg-white shadow text-blue-700 dark:bg-slate-700 dark:text-blue-300" : "text-slate-500 hover:text-slate-700"}`}>
                      {v.charAt(0).toUpperCase() + v.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  {timeView === "daily" ? (
                    <AreaChart data={getTimeData()} margin={{ top: 8, right: 6, left: -8, bottom: 0 }}>
                      <defs>
                        <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.28} />
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid vertical={false} stroke="#cbd5e1" strokeOpacity={0.45} />
                      <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: "#64748b", fontSize: 11 }} angle={-45} textAnchor="end" height={60} interval={"preserveStartEnd"} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fill: "#64748b", fontSize: 12 }} tickFormatter={(v) => formatCurrency(v)} />
                      <Tooltip formatter={(v: number) => formatCurrency(v)} />
                      <Area type="monotone" dataKey="total_cost" name="Total Cost" stroke="#3b82f6" fill="url(#areaGrad)" strokeWidth={2.5} />
                    </AreaChart>
                  ) : (
                    <BarChart data={getTimeData()} margin={{ top: 8, right: 6, left: -8, bottom: 0 }}>
                      <CartesianGrid vertical={false} stroke="#cbd5e1" strokeOpacity={0.45} />
                      <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: "#64748b", fontSize: 12 }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fill: "#64748b", fontSize: 12 }} tickFormatter={(v) => formatCurrency(v)} />
                      <Tooltip formatter={(v: number) => formatCurrency(v)} />
                      <Bar dataKey="total_cost" name="Total Cost" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  )}
                </ResponsiveContainer>
              </div>
            </Card>
          </section>
          </div>
          
          {/* ── Send Report Section ── */}
          <section className="pt-6 border-t border-slate-200 dark:border-slate-800">
            <Card className="p-6 bg-blue-50/50 dark:bg-blue-950/20 border-blue-100 dark:border-blue-900/50">
              <div className="max-w-xl">
                <h3 className="text-lg font-bold flex items-center gap-2 text-blue-900 dark:text-blue-100">
                  <Send className="size-5 text-blue-600" /> Send Report via Email (PDF)
                </h3>
                <p className="mt-2 text-sm text-blue-700 dark:text-blue-300">
                  Generate a full-color PDF of this dashboard and send it directly to your inbox or stakeholders.
                </p>
                <div className="mt-5 flex items-center gap-3">
                  <input
                    type="email"
                    placeholder="Enter Gmail address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="flex-1 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-900"
                  />
                  <button
                    onClick={handleSendReport}
                    disabled={sending || !email}
                    className="flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
                  >
                    {sending && <Loader2 className="size-4 animate-spin" />}
                    {sending ? "Sending..." : "Send Report"}
                  </button>
                </div>
                {sendSuccess && <p className="mt-3 flex items-center gap-1 text-sm font-medium text-emerald-600"><CheckCircle className="size-4" /> Report sent successfully!</p>}
                {sendError && <p className="mt-3 flex items-center gap-1 text-sm font-medium text-red-600"><AlertTriangle className="size-4" /> {sendError}</p>}
              </div>
            </Card>
          </section>
        </div>
      )}
    </div>
  );
}

/* ─── Pie Chart Card Component ─── */
function PieChartCard({ title, data }: { title: string; data: PieSlice[] }) {
  if (!data || data.length === 0) return null;
  return (
    <Card className="p-5 sm:p-6">
      <h2 className="font-semibold flex items-center gap-2 mb-4"><PieChartIcon className="size-4 text-blue-600" /> {title}</h2>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={90} paddingAngle={2} strokeWidth={2} stroke="var(--color-white, #fff)">
              {data.map((entry, i) => (
                <Cell key={i} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip formatter={(v: number) => formatCurrency(v)} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-3 space-y-1.5">
        {data.slice(0, 5).map((s, i) => (
          <div key={i} className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="inline-block size-2.5 rounded-full" style={{ backgroundColor: s.color }} />
              <span className="text-slate-600 dark:text-slate-300">{s.name}</span>
            </div>
            <span className="font-semibold tabular-nums">{s.pct}%</span>
          </div>
        ))}
      </div>
    </Card>
  );
}
