import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  FolderSearch,
  LayoutDashboard,
  LogOut,
  Settings,
  Shield,
  ShieldAlert,
  Users,
  X,
} from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useWorkbench } from '@/context/WorkbenchContext';
import { cn } from '@/utils/formatters';

interface NavGroup {
  label: string;
  items: {
    to: string;
    label: string;
    icon: typeof LayoutDashboard;
    badge?: string | number;
  }[];
}

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}) {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const { alerts, investigations } = useWorkbench();

  const openAlertsCount = alerts.filter(
    (a) => a.status === 'Open' || a.status === 'Under Review' || a.status === 'Escalated'
  ).length;
  const activeInvestigationsCount = investigations.filter(
    (i) => i.status === 'Open' || i.status === 'Under Review'
  ).length;

  const navGroups: NavGroup[] = [
    {
      label: 'Monitoring',
      items: [
        { to: '/', label: 'Dashboard', icon: LayoutDashboard },
        {
          to: '/threat-detection',
          label: 'Threat Detection',
          icon: ShieldAlert,
          badge: openAlertsCount,
        },
        { to: '/employee-behaviour', label: 'Employee Behaviour', icon: Users },
        { to: '/temporal-analysis', label: 'Temporal Analysis', icon: Clock },
      ],
    },
    {
      label: 'Operations',
      items: [
        {
          to: '/investigations',
          label: 'Investigations',
          icon: FolderSearch,
          badge: activeInvestigationsCount,
        },
        { to: '/model-performance', label: 'Model Performance', icon: BarChart3, badge: 'Pending' },
        { to: '/reports', label: 'Reports', icon: FileText },
      ],
    },
    {
      label: 'Administration',
      items: [{ to: '/settings', label: 'Settings', icon: Settings }],
    },
  ];

  const handleLogout = async () => {
    await signOut();
    onCloseMobile();
    navigate('/login', { replace: true });
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-sidebar text-foreground">
      {/* Brand Header */}
      <div className="flex h-12 items-center justify-between border-b border-border px-3">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-border bg-card text-primary">
            <Shield className="h-4 w-4" strokeWidth={1.85} />
          </div>
          {!collapsed ? (
            <div className="min-w-0">
              <span className="block truncate text-[13px] font-semibold tracking-tight text-foreground">
                InsiderLens
              </span>
              <span className="block truncate text-[10px] text-muted-foreground">
                Threat Investigation
              </span>
            </div>
          ) : null}
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded p-1 text-muted-foreground hover:bg-card/70 hover:text-foreground lg:hidden"
          aria-label="Close navigation menu"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 space-y-4 overflow-y-auto px-2 py-3" aria-label="Primary Navigation">
        {navGroups.map((group) => (
          <div key={group.label}>
            {!collapsed ? (
              <p className="mb-1 px-2.5 text-[11px] font-medium text-muted-foreground">
                {group.label}
              </p>
            ) : null}
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.to === '/'}
                      onClick={onCloseMobile}
                      title={collapsed ? item.label : undefined}
                      className={({ isActive }) =>
                        cn(
                          'flex items-center justify-between gap-2 rounded-sm border-l-2 px-2.5 py-1.5 text-xs font-medium transition-colors',
                          isActive
                            ? 'border-l-primary bg-card text-foreground shadow-[0_1px_0_0_rgba(0,0,0,0.03)]'
                            : 'border-l-transparent text-muted-foreground hover:bg-card/55 hover:text-foreground'
                        )
                      }
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                        {!collapsed ? <span className="truncate">{item.label}</span> : null}
                      </span>
                      {!collapsed && item.badge !== undefined ? (
                        <span
                          className={cn(
                            'rounded border px-1.5 py-0.2 font-mono text-[10px] tabular-nums',
                            item.badge === 'Pending'
                              ? 'border-border bg-secondary text-muted-foreground'
                              : 'border-border bg-card text-foreground'
                          )}
                        >
                          {item.badge}
                        </span>
                      ) : null}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Bottom Analyst Profile, Role, & Logout */}
      <div className="border-t border-border p-2.5 space-y-2">
        {!collapsed ? (
          <div className="rounded border border-border bg-card/85 p-2.5">
            <p className="truncate text-xs font-medium text-foreground">
              {user?.displayName ?? 'Security Analyst'}
            </p>
            <p className="truncate text-[11px] text-muted-foreground">
              {user?.roleLabel ?? 'Security Operations Analyst'}
            </p>
            <p className="mt-0.5 truncate font-mono text-[10px] text-muted-foreground">
              {user?.email}
            </p>
          </div>
        ) : null}

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleLogout}
            title="Sign out"
            className={cn(
              'flex flex-1 items-center justify-center gap-1.5 rounded border border-border bg-card px-2 py-1.5 text-xs font-medium text-foreground hover:bg-secondary transition-colors',
              collapsed && 'px-0'
            )}
          >
            <LogOut className="h-3.5 w-3.5 text-muted-foreground" />
            {!collapsed ? <span>Sign out</span> : null}
          </button>

          <button
            type="button"
            onClick={onToggleCollapse}
            className="hidden items-center justify-center rounded border border-border bg-card p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground lg:flex"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <ChevronRight className="h-3.5 w-3.5" />
            ) : (
              <ChevronLeft className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={cn(
          'hidden shrink-0 border-r border-border transition-[width] duration-150 lg:block',
          collapsed ? 'w-[60px]' : 'w-[228px]'
        )}
      >
        {sidebarContent}
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-foreground/25" onClick={onCloseMobile} />
          <aside className="relative z-10 w-64 border-r border-border">{sidebarContent}</aside>
        </div>
      ) : null}
    </>
  );
}
