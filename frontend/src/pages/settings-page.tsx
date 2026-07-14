import { useState } from "react";
import { PageHeader } from "../components/shared/page-header";
import { User, Bell, Shield, CreditCard, CheckCircle2 } from "lucide-react";
import { Card } from "../components/ui/card";
import { useAuth } from "../contexts/auth-context";

export function SettingsPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("profile");
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6">
      <PageHeader 
        eyebrow="Configuration" 
        title="Settings" 
        description="Manage your account settings and preferences." 
      />

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar */}
        <div className="w-full lg:w-64 shrink-0 space-y-1">
          {[
            { id: "profile", label: "Profile", icon: User },
            { id: "notifications", label: "Notifications", icon: Bell },
            { id: "security", label: "Security", icon: Shield },
            { id: "billing", label: "Billing & Plans", icon: CreditCard },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                activeTab === tab.id 
                  ? "bg-blue-50 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300" 
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
              }`}
            >
              <tab.icon className="size-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1">
          {activeTab === "profile" && (
            <Card className="p-6">
              <h2 className="text-xl font-bold mb-4">Profile Information</h2>
              <div className="space-y-6 max-w-xl">
                <div className="flex items-center gap-6 pb-6 border-b border-slate-100 dark:border-slate-800">
                  <div className="size-20 rounded-full bg-blue-100 text-blue-600 dark:bg-blue-900/50 dark:text-blue-400 flex items-center justify-center text-3xl font-bold">
                    {user?.name?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <div>
                    <button className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-md shadow-sm hover:bg-slate-50 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-700">
                      Change Avatar
                    </button>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Full Name</label>
                    <input type="text" defaultValue={user?.name || "Demo User"} className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-900" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Email Address</label>
                    <input type="email" defaultValue={user?.email || "demo@company.com"} disabled className="w-full rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-800" />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Job Title</label>
                  <input type="text" defaultValue="Cloud Engineer" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-900" />
                </div>
              </div>
            </Card>
          )}

          {activeTab === "notifications" && (
            <Card className="p-6">
              <h2 className="text-xl font-bold mb-4">Notification Preferences</h2>
              <div className="space-y-6 max-w-xl">
                {[
                  { title: "Cost Spike Alerts", desc: "Get notified when daily spend exceeds 15% of moving average.", defaultChecked: true },
                  { title: "Weekly Reports", desc: "Receive a summary of cloud spend every Monday morning.", defaultChecked: true },
                  { title: "New Recommendations", desc: "Alert me when new high-priority optimization opportunities are found.", defaultChecked: false },
                  { title: "Budget Thresholds", desc: "Notify when any team exceeds 80% of their allocated budget.", defaultChecked: true },
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-3 pb-4 border-b border-slate-100 dark:border-slate-800 last:border-0">
                    <div className="pt-1">
                      <input type="checkbox" defaultChecked={item.defaultChecked} className="size-4 rounded text-blue-600 focus:ring-blue-500" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-900 dark:text-white">{item.title}</p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {activeTab === "security" && (
            <Card className="p-6">
              <h2 className="text-xl font-bold mb-4">Security</h2>
              <div className="space-y-6 max-w-xl">
                <div>
                  <h3 className="text-sm font-medium text-slate-900 dark:text-white mb-3">Change Password</h3>
                  <div className="space-y-4">
                    <input type="password" placeholder="Current password" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-900" />
                    <input type="password" placeholder="New password" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-900" />
                  </div>
                </div>
                <div className="pt-6 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-900 dark:text-white">Two-Factor Authentication</p>
                      <p className="text-sm text-slate-500">Add an extra layer of security to your account.</p>
                    </div>
                    <button className="px-3 py-1.5 text-sm font-medium text-blue-600 bg-blue-50 rounded-md hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400 dark:hover:bg-blue-900/50">
                      Enable 2FA
                    </button>
                  </div>
                </div>
              </div>
            </Card>
          )}

          {activeTab === "billing" && (
            <Card className="p-6">
              <h2 className="text-xl font-bold mb-4">Billing & Plans</h2>
              <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-blue-900/50 dark:bg-blue-900/20 mb-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-blue-900 dark:text-blue-100">Enterprise Plan</h3>
                    <p className="text-sm text-blue-700 mt-1 dark:text-blue-300">Unlimited resources, custom integrations, advanced AI insights.</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">$2,499<span className="text-sm font-normal">/mo</span></p>
                  </div>
                </div>
              </div>
              
              <h3 className="text-sm font-medium text-slate-900 dark:text-white mb-3">Payment Method</h3>
              <div className="flex items-center gap-4 p-4 border border-slate-200 rounded-lg dark:border-slate-700 max-w-sm">
                <div className="h-8 w-12 bg-slate-200 rounded flex items-center justify-center text-xs font-bold text-slate-600 dark:bg-slate-700 dark:text-slate-300">VISA</div>
                <div className="flex-1">
                  <p className="text-sm font-medium">Visa ending in 4242</p>
                  <p className="text-xs text-slate-500">Expires 12/2028</p>
                </div>
                <button className="text-sm text-blue-600 font-medium hover:underline">Edit</button>
              </div>
            </Card>
          )}

          <div className="mt-6 flex items-center gap-4">
            <button 
              onClick={handleSave}
              className="px-6 py-2 bg-blue-600 text-white text-sm font-semibold rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
            >
              Save Changes
            </button>
            {saved && (
              <span className="flex items-center gap-2 text-sm font-medium text-emerald-600 dark:text-emerald-400 animate-in fade-in slide-in-from-left-2 duration-300">
                <CheckCircle2 className="size-4" /> Changes saved
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
