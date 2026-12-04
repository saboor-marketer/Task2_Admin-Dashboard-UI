import React, { useRef, useEffect } from "react";
import {
  Menu,
  Bell,
  Sun,
  Moon,
  Plus,
  CheckCheck,
  User,
  Settings,
  FileBarChart2,
  RotateCcw,
  LogOut,
  ChevronDown,
  FolderKanban,
  Users,
} from "lucide-react";
import {
  NavSection,
  ThemeMode,
  NotificationItem,
  Client,
  Project,
} from "../../types/dashboard";
import { SearchInput } from "../ui/SearchInput";
import { DropdownMenu } from "../ui/DropdownMenu";

interface HeaderProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  onToggleMobileSidebar: () => void;
  onToggleDesktopSidebar: () => void;
  globalSearch: string;
  onGlobalSearchChange: (val: string) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  notifications: NotificationItem[];
  onMarkNotificationRead: (id: string) => void;
  onMarkAllNotificationsRead: () => void;
  onQuickNewProject: () => void;
  onResetDemoData: () => void;
  clients: Client[];
  projects: Project[];
  onShowToast: (msg: string) => void;
}

const SECTION_TITLES: Record<NavSection, { title: string; subtitle: string }> = {
  overview: {
    title: "Executive Overview",
    subtitle: "Real-time client operations, project portfolio, and revenue analytics",
  },
  clients: {
    title: "Clients Management",
    subtitle: "Enterprise accounts directory, onboarding status, and allocations",
  },
  projects: {
    title: "Projects Management",
    subtitle: "Active deliverables, budgets, deadlines, and milestone progress",
  },
  tasks: {
    title: "Tasks & Milestones",
    subtitle: "Engineering, design, and security sprint deliverables",
  },
  team: {
    title: "Team Members",
    subtitle: "Specialist directory, utilization metrics, and availability",
  },
  reports: {
    title: "Executive Reports",
    subtitle: "Compliance exports, CSV spreadsheets, and audit snapshots",
  },
  settings: {
    title: "Workspace Settings",
    subtitle: "Organization profile, theme preferences, and alert governance",
  },
};

export const Header: React.FC<HeaderProps> = React.memo(
  ({
    activeSection,
    onSelectSection,
    onToggleMobileSidebar,
    onToggleDesktopSidebar,
    globalSearch,
    onGlobalSearchChange,
    theme,
    onToggleTheme,
    notifications,
    onMarkNotificationRead,
    onMarkAllNotificationsRead,
    onQuickNewProject,
    onResetDemoData,
    clients,
    projects,
    onShowToast,
  }) => {
    const searchInputRef = useRef<HTMLInputElement | null>(null);

    useEffect(() => {
      const handleKeyDown = (e: KeyboardEvent) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
          e.preventDefault();
          searchInputRef.current?.focus();
        }
      };
      document.addEventListener("keydown", handleKeyDown);
      return () => document.removeEventListener("keydown", handleKeyDown);
    }, []);

    const unreadCount = notifications.filter((n) => !n.read).length;
    const { title, subtitle } = SECTION_TITLES[activeSection];

    const quickSearchMatches = React.useMemo(() => {
      const q = globalSearch.trim().toLowerCase();
      if (!q) return { matchedClients: [], matchedProjects: [] };
      return {
        matchedClients: clients
          .filter(
            (c) =>
              c.name.toLowerCase().includes(q) ||
              c.company.toLowerCase().includes(q) ||
              c.email.toLowerCase().includes(q)
          )
          .slice(0, 3),
        matchedProjects: projects
          .filter(
            (p) =>
              p.name.toLowerCase().includes(q) ||
              p.client.toLowerCase().includes(q) ||
              p.code.toLowerCase().includes(q)
          )
          .slice(0, 3),
      };
    }, [globalSearch, clients, projects]);

    const hasQuickMatches =
      quickSearchMatches.matchedClients.length > 0 ||
      quickSearchMatches.matchedProjects.length > 0;

    return (
      <header className="sticky top-0 z-20 h-16 bg-white/95 dark:bg-[#0B0F19]/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800/90 px-4 sm:px-6 flex items-center justify-between gap-3">
        {/* Left: Sidebar Toggle & Current Page Title */}
        <div className="flex items-center gap-3 min-w-0">
          {/* Mobile Drawer Toggle */}
          <button
            type="button"
            onClick={onToggleMobileSidebar}
            aria-label="Open navigation menu"
            className="lg:hidden p-2 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 cursor-pointer"
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>

          {/* Desktop Sidebar Toggle */}
          <button
            type="button"
            onClick={onToggleDesktopSidebar}
            aria-label="Toggle desktop sidebar"
            className="hidden lg:inline-flex p-2 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 cursor-pointer"
          >
            <Menu className="w-4 h-4" aria-hidden="true" />
          </button>

          <div className="min-w-0">
            <h1 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50 truncate">
              {title}
            </h1>
            <p className="hidden md:block text-xs text-slate-600 dark:text-slate-400 truncate">
              {subtitle}
            </p>
          </div>
        </div>

        {/* Center/Right: Global Search, Quick Action, Theme Toggle, Notifications, Profile */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Global Search Input */}
          <div className="relative w-40 sm:w-64 lg:w-72">
            <SearchInput
              id="global-workspace-search"
              inputRef={searchInputRef}
              label="Global workspace search across clients and projects"
              placeholder="Search workspace..."
              shortcutHint="⌘K"
              value={globalSearch}
              onChange={onGlobalSearchChange}
            />

            {globalSearch.trim().length > 0 && (
              <div
                role="region"
                aria-label="Global search quick results"
                className="absolute right-0 left-0 mt-1.5 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-xl p-2 z-50 max-h-80 overflow-y-auto"
              >
                {!hasQuickMatches ? (
                  <p className="px-3 py-2 text-xs text-slate-600 dark:text-slate-400">
                    No matching clients or projects for &ldquo;{globalSearch}&rdquo;.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {quickSearchMatches.matchedClients.length > 0 && (
                      <div>
                        <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Clients
                        </p>
                        {quickSearchMatches.matchedClients.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => {
                              onSelectSection("clients");
                            }}
                            className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between gap-2 text-xs cursor-pointer"
                          >
                            <span className="flex items-center gap-2 font-medium text-slate-900 dark:text-slate-100 truncate">
                              <Users
                                className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0"
                                aria-hidden="true"
                              />
                              <span className="truncate">
                                {c.name} &bull; {c.company}
                              </span>
                            </span>
                            <span className="text-[11px] text-slate-600 dark:text-slate-400 shrink-0">
                              View
                            </span>
                          </button>
                        ))}
                      </div>
                    )}

                    {quickSearchMatches.matchedProjects.length > 0 && (
                      <div>
                        <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Projects
                        </p>
                        {quickSearchMatches.matchedProjects.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => {
                              onSelectSection("projects");
                            }}
                            className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between gap-2 text-xs cursor-pointer"
                          >
                            <span className="flex items-center gap-2 font-medium text-slate-900 dark:text-slate-100 truncate">
                              <FolderKanban
                                className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0"
                                aria-hidden="true"
                              />
                              <span className="truncate">
                                {p.code}: {p.name}
                              </span>
                            </span>
                            <span className="text-[11px] text-slate-600 dark:text-slate-400 shrink-0">
                              View
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Quick New Project CTA */}
          <button
            type="button"
            onClick={onQuickNewProject}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-2xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>New Project</span>
          </button>

          {/* Theme Mode Toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={
              theme === "dark"
                ? "Switch to light color mode"
                : "Switch to dark color mode"
            }
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
          >
            {theme === "dark" ? (
              <Sun className="w-4 h-4 text-amber-400" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4 text-slate-700" aria-hidden="true" />
            )}
          </button>

          {/* Notifications Dropdown */}
          <DropdownMenu
            label="Workspace Notifications"
            widthClass="w-80 sm:w-96"
            trigger={({ toggle, ariaProps }) => (
              <button
                type="button"
                onClick={toggle}
                aria-label={`Notifications (${unreadCount} unread)`}
                {...ariaProps}
                className="relative p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
              >
                <Bell className="w-4 h-4" aria-hidden="true" />
                {unreadCount > 0 && (
                  <span
                    className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center tabular-nums"
                    aria-hidden="true"
                  >
                    {unreadCount}
                  </span>
                )}
              </button>
            )}
          >
            {({ close }) => (
              <div>
                <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <div>
                    <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100">
                      Notifications
                    </h2>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400">
                      {unreadCount} unread workspace updates
                    </p>
                  </div>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={onMarkAllNotificationsRead}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                    >
                      <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Mark all read</span>
                    </button>
                  )}
                </div>

                <ul className="divide-y divide-slate-100 dark:divide-slate-800 max-h-72 overflow-y-auto">
                  {notifications.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => {
                          onMarkNotificationRead(item.id);
                          onSelectSection(item.targetSection);
                          close();
                        }}
                        className={`w-full text-left px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors flex items-start justify-between gap-3 cursor-pointer ${
                          !item.read
                            ? "bg-blue-50/40 dark:bg-blue-950/20"
                            : ""
                        }`}
                      >
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            {!item.read && (
                              <span
                                className="w-2 h-2 rounded-full bg-blue-600 dark:bg-blue-400 shrink-0"
                                aria-hidden="true"
                              />
                            )}
                            <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                              {item.title}
                            </p>
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-400">
                            {item.description}
                          </p>
                        </div>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap tabular-nums">
                          {item.timestamp}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </DropdownMenu>

          {/* Profile Avatar & Dropdown */}
          <DropdownMenu
            label="User Profile Menu"
            widthClass="w-60"
            trigger={({ toggle, ariaProps }) => (
              <button
                type="button"
                onClick={toggle}
                aria-label="Alex Morgan VP Operations — open user profile menu"
                {...ariaProps}
                className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <div
                  className="w-7 h-7 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  AM
                </div>
                <div className="hidden xl:block text-left">
                  <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 leading-none">
                    Alex Morgan
                  </p>
                  <p className="text-[10px] text-slate-600 dark:text-slate-400 mt-0.5">
                    VP Operations
                  </p>
                </div>
                <ChevronDown
                  className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400"
                  aria-hidden="true"
                />
              </button>
            )}
          >
            {({ close }) => (
              <div className="py-1">
                <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-800">
                  <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                    Alex Morgan
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 truncate">
                    alex.morgan@vanguard.os
                  </p>
                </div>

                <div className="py-1">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectSection("settings");
                      close();
                    }}
                    className="w-full px-4 py-2 text-left text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2.5 cursor-pointer"
                  >
                    <User className="w-4 h-4 text-slate-500" aria-hidden="true" />
                    <span>Organization Profile</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onSelectSection("reports");
                      close();
                    }}
                    className="w-full px-4 py-2 text-left text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2.5 cursor-pointer"
                  >
                    <FileBarChart2
                      className="w-4 h-4 text-slate-500"
                      aria-hidden="true"
                    />
                    <span>Executive Reports</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onSelectSection("settings");
                      close();
                    }}
                    className="w-full px-4 py-2 text-left text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2.5 cursor-pointer"
                  >
                    <Settings
                      className="w-4 h-4 text-slate-500"
                      aria-hidden="true"
                    />
                    <span>Workspace Settings</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onResetDemoData();
                      onShowToast("Demo data restored to defaults.");
                      close();
                    }}
                    className="w-full px-4 py-2 text-left text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2.5 cursor-pointer"
                  >
                    <RotateCcw
                      className="w-4 h-4 text-slate-500"
                      aria-hidden="true"
                    />
                    <span>Reset Demo Data</span>
                  </button>
                </div>

                <div className="pt-1 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => {
                      onShowToast(
                        "Session locked. You are in Vanguard Enterprise Demo mode."
                      );
                      close();
                    }}
                    className="w-full px-4 py-2 text-left text-xs font-semibold text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 flex items-center gap-2.5 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" aria-hidden="true" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </DropdownMenu>
        </div>
      </header>
    );
  }
);

Header.displayName = "Header";
