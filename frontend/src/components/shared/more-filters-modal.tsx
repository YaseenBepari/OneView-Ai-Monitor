import { useState } from "react";
import { X, Search, Filter } from "lucide-react";

interface MoreFiltersModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function MoreFiltersModal({ isOpen, onClose }: MoreFiltersModalProps) {
  const [activeTab, setActiveTab] = useState("providers");

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-4xl max-h-[85vh] flex flex-col bg-white dark:bg-slate-900 rounded-xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-slate-200 dark:border-slate-800 px-6 py-4 bg-slate-50 dark:bg-slate-900/50">
          <div className="flex items-center gap-3">
            <div className="rounded-md bg-blue-100 p-2 dark:bg-blue-900/50">
              <Filter className="size-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Advanced Filters</h2>
              <p className="text-sm text-slate-500">Refine your cost and usage views across your infrastructure.</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-md hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-500 transition-colors"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar Tabs */}
          <div className="w-64 shrink-0 border-r border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/30 p-4 overflow-y-auto">
            <nav className="space-y-1">
              {[
                { id: "providers", label: "Cloud Providers" },
                { id: "accounts", label: "Accounts & Subscriptions" },
                { id: "regions", label: "Regions" },
                { id: "tags", label: "Tags & Labels" },
                { id: "services", label: "Services" },
                { id: "chargeType", label: "Charge Type" }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full text-left px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    activeTab === tab.id 
                      ? "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300" 
                      : "text-slate-700 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-800"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          {/* Main Filter Content */}
          <div className="flex-1 p-6 overflow-y-auto">
            
            {/* Search Box inside Tab */}
            <div className="relative mb-6">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
              <input 
                type="text" 
                placeholder={`Search ${activeTab}...`}
                className="w-full pl-9 pr-4 py-2 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Filter Options (Mock Data depending on tab) */}
            <div className="space-y-3">
              {activeTab === "providers" && (
                <>
                  <label className="flex items-center gap-3 p-2 rounded hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <input type="checkbox" defaultChecked className="rounded text-blue-600 size-4" />
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Amazon Web Services (AWS)</span>
                  </label>
                  <label className="flex items-center gap-3 p-2 rounded hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <input type="checkbox" defaultChecked className="rounded text-blue-600 size-4" />
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Microsoft Azure</span>
                  </label>
                  <label className="flex items-center gap-3 p-2 rounded hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <input type="checkbox" className="rounded text-blue-600 size-4" />
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Google Cloud Platform (GCP)</span>
                  </label>
                  <label className="flex items-center gap-3 p-2 rounded hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <input type="checkbox" defaultChecked className="rounded text-blue-600 size-4" />
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Snowflake</span>
                  </label>
                  <label className="flex items-center gap-3 p-2 rounded hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <input type="checkbox" className="rounded text-blue-600 size-4" />
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Datadog</span>
                  </label>
                </>
              )}

              {activeTab === "tags" && (
                <>
                  <label className="flex items-center gap-3 p-2 rounded hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <input type="checkbox" className="rounded text-blue-600 size-4" />
                    <div>
                      <div className="text-sm font-medium text-slate-700 dark:text-slate-300">Environment : Production</div>
                    </div>
                  </label>
                  <label className="flex items-center gap-3 p-2 rounded hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <input type="checkbox" className="rounded text-blue-600 size-4" />
                    <div>
                      <div className="text-sm font-medium text-slate-700 dark:text-slate-300">Environment : Staging</div>
                    </div>
                  </label>
                  <label className="flex items-center gap-3 p-2 rounded hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <input type="checkbox" className="rounded text-blue-600 size-4" />
                    <div>
                      <div className="text-sm font-medium text-slate-700 dark:text-slate-300">CostCenter : Engineering</div>
                    </div>
                  </label>
                  <label className="flex items-center gap-3 p-2 rounded hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <input type="checkbox" className="rounded text-blue-600 size-4" />
                    <div>
                      <div className="text-sm font-medium text-slate-700 dark:text-slate-300">CostCenter : Marketing</div>
                    </div>
                  </label>
                </>
              )}

              {activeTab === "chargeType" && (
                <>
                  <label className="flex items-center gap-3 p-2 rounded hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <input type="checkbox" defaultChecked className="rounded text-blue-600 size-4" />
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Amortized Cost</span>
                  </label>
                  <label className="flex items-center gap-3 p-2 rounded hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <input type="checkbox" className="rounded text-blue-600 size-4" />
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Unblended Cost</span>
                  </label>
                  <label className="flex items-center gap-3 p-2 rounded hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <input type="checkbox" className="rounded text-blue-600 size-4" />
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Blended Cost</span>
                  </label>
                </>
              )}
              
              {/* Fallback for other tabs */}
              {["accounts", "regions", "services"].includes(activeTab) && (
                <div className="text-sm text-slate-500 py-4 italic">
                  Select items from the list below... (Mock data for demo)
                </div>
              )}
            </div>

          </div>
        </div>
          
        {/* Footer Actions */}
        <div className="shrink-0 border-t border-slate-200 dark:border-slate-800 px-6 py-4 bg-slate-50 dark:bg-slate-900/50 flex justify-between items-center">
          <button 
            type="button"
            className="px-4 py-2 text-sm font-medium text-red-600 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors dark:text-red-400 dark:hover:bg-red-900/20"
          >
            Clear All Filters
          </button>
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
              onClick={onClose}
              className="px-6 py-2 text-sm font-bold rounded-md text-white bg-blue-600 hover:bg-blue-700 shadow-sm shadow-blue-500/30 transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Apply Filters
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
