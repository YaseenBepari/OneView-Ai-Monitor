import { Link, Outlet, useNavigate } from "react-router-dom";
import { Moon, Sun, Menu, Activity } from "lucide-react";
import { useTheme } from "../app/theme-provider";
import { useAuth } from "../contexts/auth-context";

export function MarketingLayout() {
  const { resolvedTheme, setTheme } = useTheme();
  const { login } = useAuth();
  const navigate = useNavigate();
  const isDark = resolvedTheme === "dark";

  const handleSignIn = () => {
    login("demo@company.com", "demo");
    navigate("/overview");
  };

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900 dark:bg-black dark:text-white font-sans selection:bg-blue-500/30">
      <nav className="fixed inset-x-0 top-0 z-50 border-b border-slate-200 bg-white/80 backdrop-blur-md dark:border-neutral-900 dark:bg-black/50">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 bg-slate-100 text-slate-700 dark:border-neutral-700 dark:bg-neutral-900 dark:text-emerald-400">
              <Activity className="h-4 w-4" />
            </div>
            <span className="text-sm font-bold tracking-tight text-slate-900 group-hover:text-slate-600 dark:text-white dark:group-hover:text-neutral-200 transition-colors">
              One View Ai Monitor
            </span>
          </Link>
          
          <div className="hidden items-center gap-5 xl:flex">
            <Link to="/solutions" className="whitespace-nowrap text-sm font-medium text-slate-500 transition-colors hover:text-slate-900 dark:text-neutral-400 dark:hover:text-white">Solutions</Link>
            <Link to="/why-trust-us" className="whitespace-nowrap text-sm font-medium text-slate-500 transition-colors hover:text-slate-900 dark:text-neutral-400 dark:hover:text-white">Trust Center</Link>
            <Link to="/status" className="whitespace-nowrap text-sm font-medium text-slate-500 transition-colors hover:text-slate-900 dark:text-neutral-400 dark:hover:text-white">Provider Status</Link>
            <Link to="/blogs" className="whitespace-nowrap text-sm font-medium text-slate-500 transition-colors hover:text-slate-900 dark:text-neutral-400 dark:hover:text-white">Blog</Link>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <button onClick={handleSignIn} className="hidden whitespace-nowrap text-sm font-medium text-slate-500 transition-colors hover:text-slate-900 dark:text-neutral-400 dark:hover:text-white xl:block">
              Sign In
            </button>
            <button onClick={handleSignIn} className="hidden items-center whitespace-nowrap rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-slate-700 dark:bg-neutral-800 dark:hover:bg-neutral-700 xl:inline-flex">
              Start Free
            </button>
            
            <button 
              type="button" 
              onClick={() => setTheme(isDark ? "light" : "dark")} 
              className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:text-slate-900 dark:border-neutral-800 dark:text-neutral-400 dark:hover:text-white transition-colors"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button className="xl:hidden flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:text-slate-900 dark:border-neutral-800 dark:text-neutral-400 dark:hover:text-white transition-colors">
              <Menu className="h-4 w-4" />
            </button>
          </div>
        </div>
      </nav>
      
      <main className="flex-1 pt-16">
        <Outlet />
      </main>
    </div>
  );
}
