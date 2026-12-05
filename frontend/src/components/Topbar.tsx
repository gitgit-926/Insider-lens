import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Bell, ChevronRight, LogOut, Menu, Search, Settings, User } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { SeverityBadge } from '@/components/SeverityBadge';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/context/AuthContext';
import { useWorkbench } from '@/context/WorkbenchContext';

const ROUTE_META: Record<string, { section: string; title: string }> = {
  '/': { section: 'Monitoring', title: 'Dashboard' },
  '/threat-detection': { section: 'Monitoring', title: 'Threat Detection' },
  '/employee-behaviour': { section: 'Monitoring', title: 'Employee Behaviour' },
  '/temporal-analysis': { section: 'Monitoring', title: 'Temporal Analysis' },
  '/investigations': { section: 'Operations', title: 'Investigations' },
  '/model-performance': { section: 'Operations', title: 'Model Performance' },
  '/reports': { section: 'Operations', title: 'Reports' },
  '/settings': { section: 'Administration', title: 'Settings' },
};

export function Topbar({ onOpenMobileNav }: { onOpenMobileNav: () => void }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const { alerts } = useWorkbench();

  const [quickQuery, setQuickQuery] = useState('');
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const meta = ROUTE_META[pathname] ?? ROUTE_META['/'];

  const priorityAlerts = alerts
    .filter((a) => a.severity === 'Critical' || a.severity === 'High')
    .slice(0, 4);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotificationsOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleQuickSearch = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = quickQuery.trim();
    if (!trimmed) {
      navigate('/threat-detection');
      return;
    }
    navigate(`/threat-detection?q=${encodeURIComponent(trimmed)}`);
  };

  return (
    <header className="sticky top-0 z-30 flex h-12 shrink-0 items-center justify-between gap-3 border-b border-border bg-card px-4">
      {/* Left: Mobile toggle + Breadcrumb & Page Title */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileNav}
          className="rounded border border-border p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
            <span>InsiderLens</span>
            <ChevronRight className="h-3 w-3" />
            <span>{meta.section}</span>
            <ChevronRight className="h-3 w-3" />
            <span className="font-medium text-foreground">{meta.title}</span>
          </div>
        </div>
      </div>

      {/* Right: Search, Demo telemetry tag, Notifications, User Profile Menu */}
      <div className="flex shrink-0 items-center gap-2">
        <form onSubmit={handleQuickSearch} className="relative hidden w-56 md:block lg:w-64">
          <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            value={quickQuery}
            onChange={(e) => setQuickQuery(e.target.value)}
            placeholder="Search alerts or employee ID..."
            className="h-7 bg-secondary/70 pl-8 text-xs"
            aria-label="Search alerts or employee ID"
          />
        </form>

        <span className="hidden rounded border border-border bg-secondary px-2 py-0.5 text-[11px] font-medium text-muted-foreground sm:inline-flex">
          Demonstration Data
        </span>

        {/* Notifications Popover */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setNotificationsOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            className="relative flex h-8 w-8 items-center justify-center rounded border border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground"
            aria-label="Security notifications"
          >
            <Bell className="h-4 w-4" />
            {priorityAlerts.length > 0 ? (
              <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-status-critical" />
            ) : null}
          </button>

          {notificationsOpen ? (
            <div className="absolute right-0 mt-1.5 w-80 rounded-md border border-border bg-popover p-2 shadow-md">
              <div className="flex items-center justify-between border-b border-border px-2 py-1.5">
                <span className="text-xs font-semibold text-foreground">
                  Priority Alert Queue
                </span>
                <span className="text-[11px] text-muted-foreground">
                  {priorityAlerts.length} items
                </span>
              </div>
              <ul className="divide-y divide-border/80">
                {priorityAlerts.map((alert) => (
                  <li key={alert.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setNotificationsOpen(false);
                        navigate(`/threat-detection?alert=${alert.id}`);
                      }}
                      className="w-full px-2 py-2 text-left hover:bg-secondary"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-medium text-primary">
                          {alert.id}
                        </span>
                        <SeverityBadge severity={alert.severity} />
                      </div>
                      <p className="mt-1 truncate text-xs text-foreground">{alert.title}</p>
                      <p className="text-[11px] text-muted-foreground">
                        Employee: <span className="font-mono">{alert.employeeId}</span>
                      </p>
                    </button>
                  </li>
                ))}
              </ul>
              <div className="border-t border-border pt-1.5">
                <Link
                  to="/threat-detection"
                  onClick={() => setNotificationsOpen(false)}
                  className="block rounded px-2 py-1 text-center text-xs font-medium text-primary hover:bg-secondary"
                >
                  Open Threat Detection Queue
                </Link>
              </div>
            </div>
          ) : null}
        </div>

        {/* User Profile Menu */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotificationsOpen(false);
            }}
            className="flex h-8 items-center gap-2 rounded border border-border bg-card px-2.5 text-xs text-foreground hover:bg-secondary"
            aria-label="User profile menu"
          >
            <User className="h-3.5 w-3.5 text-primary" />
            <span className="hidden max-w-[120px] truncate font-medium sm:inline">
              {user?.displayName ?? 'Analyst'}
            </span>
          </button>

          {profileOpen ? (
            <div className="absolute right-0 mt-1.5 w-56 rounded-md border border-border bg-popover p-1.5 shadow-md">
              <div className="border-b border-border px-2.5 py-2">
                <p className="truncate text-xs font-semibold text-foreground">
                  {user?.displayName ?? 'Security Analyst'}
                </p>
                <p className="truncate text-[11px] text-muted-foreground">{user?.roleLabel}</p>
                <p className="mt-0.5 truncate font-mono text-[10px] text-muted-foreground">
                  {user?.email}
                </p>
              </div>
              <div className="py-1">
                <Link
                  to="/settings"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2 rounded px-2.5 py-1.5 text-xs text-foreground hover:bg-secondary"
                >
                  <Settings className="h-3.5 w-3.5 text-muted-foreground" />
                  Settings &amp; Profile
                </Link>
                <button
                  type="button"
                  onClick={async () => {
                    setProfileOpen(false);
                    await signOut();
                    navigate('/login', { replace: true });
                  }}
                  className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-left text-xs text-status-critical hover:bg-secondary"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign out
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
