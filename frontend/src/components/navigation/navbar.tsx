import { Moon, Search, Sun, LogOut, Settings, User } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { useDateFilter } from "../../contexts/date-filter-context";
import { useTheme } from "../../app/theme-provider";
import { useAuth } from "../../contexts/auth-context";
import { Link } from "react-router-dom";

export function Navbar({ onMenuClick }: { onMenuClick: () => void }) {
  const { dateFrom, dateTo, setDateFrom, setDateTo } = useDateFilter();
  const { resolvedTheme, setTheme } = useTheme();
  const { user, logout } = useAuth();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  
  const isDark = resolvedTheme === "dark";

  // Close menu when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowProfileMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200 bg-slate-50/90 px-4 backdrop-blur dark:border-slate-800 dark:bg-[#0b1020]/90 sm:px-6 lg:px-8"><button type="button" className="rounded-md p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden" onClick={onMenuClick} aria-label="Open navigation"><Search className="hidden" /><span className="text-lg">☰</span></button><div className="relative hidden max-w-sm flex-1 sm:block"><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" /><input aria-label="Search resources, teams, or applications" placeholder="Search resources, teams, applications…" className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none transition focus:border-blue-400 dark:border-slate-700 dark:bg-slate-900" /></div><div className="ml-auto flex items-center gap-2"><div className="hidden items-center gap-2 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-600 sm:flex dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"><input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="bg-transparent outline-none cursor-pointer" /><span>-</span><input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="bg-transparent outline-none cursor-pointer" /></div><button type="button" onClick={() => setTheme(isDark ? "light" : "dark")} aria-label="Toggle color theme" className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">{isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}</button>
    
    <div className="relative" ref={menuRef}>
      <button 
        onClick={() => setShowProfileMenu(!showProfileMenu)}
        className="flex items-center gap-2 focus:outline-none"
      >
        <span className="grid size-8 place-items-center rounded-full bg-blue-100 text-xs font-bold text-blue-700 dark:bg-blue-900/50 dark:text-blue-300 transition hover:ring-2 hover:ring-blue-500 hover:ring-offset-1 dark:hover:ring-offset-slate-900">
          {user?.name?.charAt(0).toUpperCase() || 'U'}
        </span>
      </button>

      {showProfileMenu && (
        <div className="absolute right-0 mt-2 w-56 origin-top-right rounded-md bg-white py-1 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none dark:bg-slate-900 dark:ring-slate-800 animate-in fade-in slide-in-from-top-2">
          <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800">
            <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{user?.name}</p>
            <p className="text-xs text-slate-500 truncate">{user?.email}</p>
          </div>
          <div className="py-1">
            <Link to="/settings" onClick={() => setShowProfileMenu(false)} className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800">
              <Settings className="size-4" /> Settings
            </Link>
            <Link to="/settings" onClick={() => setShowProfileMenu(false)} className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800">
              <User className="size-4" /> Profile
            </Link>
          </div>
          <div className="py-1 border-t border-slate-100 dark:border-slate-800">
            <button
              onClick={() => {
                setShowProfileMenu(false);
                logout();
              }}
              className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
            >
              <LogOut className="size-4" /> Sign out
            </button>
          </div>
        </div>
      )}
    </div>
    
  </div></header>;
}

