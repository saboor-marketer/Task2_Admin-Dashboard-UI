import React, { useEffect } from "react";
import {
  LayoutDashboard,
  Users,
  FolderKanban,
  CheckSquare,
  UserCheck,
  FileBarChart2,
  Settings,
  ChevronLeft,
  ChevronRight,
  X,
  ShieldCheck,
} from "lucide-react";
import { NavSection } from "../../types/dashboard";

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
  counts: {
    clients: number;
    projects: number;
    pendingTasks: number;
    team: number;
  };
}

interface NavItemConfig {
  id: NavSection;
  label: string;
  Icon: React.FC<{ className?: string; "aria-hidden"?: boolean }>;
  badge?: number;
}

export const Sidebar: React.FC<SidebarProps> = React.memo(
  ({
    activeSection,
    onSelectSection,
    isCollapsed,
    onToggleCollapse,
    isMobileOpen,
    onCloseMobile,
    counts,
  }) => {
    useEffect(() => {
      if (!isMobileOpen) return;
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          onCloseMobile();
        }
      };
      document.addEventListener("keydown", handleKeyDown);
      return () => document.removeEventListener("keydown", handleKeyDown);
    }, [isMobileOpen, onCloseMobile]);

    const navItems: NavItemConfig[] = [
      { id: "overview", label: "Overview", Icon: LayoutDashboard },
      { id: "clients", label: "Clients", Icon: Users, badge: counts.clients },
      {
        id: "projects",
        label: "Projects",
        Icon: FolderKanban,
        badge: counts.projects,
      },
      {
        id: "tasks",
        label: "Tasks",
        Icon: CheckSquare,
        badge: counts.pendingTasks,
      },
      {
        id: "team",
        label: "Team Members",
        Icon: UserCheck,
        badge: counts.team,
      },
      { id: "reports", label: "Reports", Icon: FileBarChart2 },
      { id: "settings", label: "Settings", Icon: Settings },
    ];

    const renderNavContent = (mobileMode: boolean) => {
      const collapsed = !mobileMode && isCollapsed;

      return (
        <div className="flex flex-col h-full bg-white dark:bg-[#0B0F19] border-r border-slate-200 dark:border-slate-800/90 select-none">
          {/* Brand Logo Header */}
          <div
            className={`h-16 flex items-center ${
              collapsed ? "justify-center px-2" : "justify-between px-4"
            } border-b border-slate-200 dark:border-slate-800/90 shrink-0`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold shadow-2xs shrink-0"
                aria-hidden="true"
              >
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 7L12 19L19 7" />
                </svg>
              </div>
              {!collapsed && (
                <div className="truncate">
                  <span className="text-sm font-bold tracking-tight text-slate-900 dark:text-slate-50 block leading-none">
                    Vanguard
                  </span>
                  <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400 block mt-0.5">
                    Enterprise Cloud OS
                  </span>
                </div>
              )}
            </div>

            {mobileMode && (
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation drawer"
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Primary Navigation Links */}
          <nav
            aria-label={
              mobileMode ? "Mobile Navigation" : "Sidebar Navigation"
            }
            className="flex-1 px-3 py-4 space-y-1 overflow-y-auto"
          >
            {!collapsed && (
              <p className="px-2.5 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                Workspace
              </p>
            )}

            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              const Icon = item.Icon;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectSection(item.id);
                    if (mobileMode) onCloseMobile();
                  }}
                  aria-current={isActive ? "page" : undefined}
                  aria-label={
                    collapsed
                      ? `${item.label}${
                          item.badge !== undefined ? ` (${item.badge})` : ""
                        }`
                      : undefined
                  }
                  title={collapsed ? item.label : undefined}
                  className={`relative w-full flex items-center ${
                    collapsed
                      ? "justify-center px-2 py-2.5"
                      : "justify-between px-3 py-2.5"
                  } rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? "bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300 font-semibold"
                      : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  {isActive && (
                    <span
                      className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r bg-blue-600 dark:bg-blue-400"
                      aria-hidden="true"
                    />
                  )}
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive
                          ? "text-blue-600 dark:text-blue-400"
                          : "text-slate-500 dark:text-slate-400"
                      }`}
                      aria-hidden={true}
                    />
                    {!collapsed && (
                      <span className="truncate">{item.label}</span>
                    )}
                  </div>

                  {!collapsed && item.badge !== undefined && (
                    <span
                      className={`ml-2 px-2 py-0.5 text-[11px] font-semibold rounded-full tabular-nums ${
                        isActive
                          ? "bg-blue-600 text-white"
                          : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Footer Status & Collapse Toggle */}
          <div className="p-3 border-t border-slate-200 dark:border-slate-800/90 space-y-2 shrink-0">
            {!collapsed && (
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 flex items-center gap-2.5">
                <ShieldCheck
                  className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                    All Systems Operational
                  </p>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 truncate">
                    99.99% SLA &bull; US-East
                  </p>
                </div>
              </div>
            )}

            {!mobileMode && (
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label={
                  collapsed ? "Expand sidebar navigation" : "Collapse sidebar navigation"
                }
                aria-expanded={!collapsed}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-800 transition-colors cursor-pointer"
              >
                {collapsed ? (
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <>
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    <span>Collapse Sidebar</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      );
    };

    return (
      <>
        {/* Desktop Persistent Sidebar */}
        <aside
          aria-label="Primary Sidebar"
          className={`hidden lg:block shrink-0 transition-[width] duration-200 ease-in-out ${
            isCollapsed ? "w-[68px]" : "w-64"
          }`}
        >
          <div
            className={`fixed top-0 left-0 bottom-0 z-30 transition-[width] duration-200 ease-in-out ${
              isCollapsed ? "w-[68px]" : "w-64"
            }`}
          >
            {renderNavContent(false)}
          </div>
        </aside>

        {/* Mobile Drawer Navigation */}
        {isMobileOpen && (
          <div
            className="fixed inset-0 z-50 lg:hidden flex"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation Drawer"
          >
            <div
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-[2px]"
              onClick={onCloseMobile}
              aria-hidden="true"
            />
            <div className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl">
              {renderNavContent(true)}
            </div>
          </div>
        )}
      </>
    );
  }
);

Sidebar.displayName = "Sidebar";
