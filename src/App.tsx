import {
  useState,
  useEffect,
  useCallback,
  useMemo,
  lazy,
  Suspense,
} from "react";
import {
  Users,
  FolderKanban,
  CheckCircle2,
  DollarSign,
  Check,
  X,
} from "lucide-react";
import {
  NavSection,
  ThemeMode,
  Client,
  Project,
  TaskItem,
  TeamMember,
  NotificationItem,
} from "./types/dashboard";
import {
  INITIAL_CLIENTS,
  INITIAL_PROJECTS,
  MONTHLY_PROJECT_ANALYTICS,
  MONTHLY_REVENUE_ANALYTICS,
  INITIAL_TASKS,
  INITIAL_TEAM,
  INITIAL_NOTIFICATIONS,
} from "./data/initialData";
import { Sidebar } from "./components/layout/Sidebar";
import { Header } from "./components/layout/Header";
import { StatCard } from "./components/ui/StatCard";
import { LoadingState } from "./components/ui/LoadingState";
import { ProjectAnalyticsChart } from "./components/charts/ProjectAnalyticsChart";
import { RevenueAnalyticsChart } from "./components/charts/RevenueAnalyticsChart";
import { ClientsSection } from "./components/sections/ClientsSection";
import { ProjectsSection } from "./components/sections/ProjectsSection";

const TasksSection = lazy(() =>
  import("./components/sections/TasksSection").then((m) => ({
    default: m.TasksSection,
  }))
);
const TeamSection = lazy(() =>
  import("./components/sections/TeamSection").then((m) => ({
    default: m.TeamSection,
  }))
);
const ReportsSection = lazy(() =>
  import("./components/sections/ReportsSection").then((m) => ({
    default: m.ReportsSection,
  }))
);
const SettingsSection = lazy(() =>
  import("./components/sections/SettingsSection").then((m) => ({
    default: m.SettingsSection,
  }))
);

const STORAGE_KEYS = {
  THEME: "vanguard_theme",
  SIDEBAR: "vanguard_sidebar_collapsed",
  CLIENTS: "vanguard_clients_v1",
  PROJECTS: "vanguard_projects_v1",
  TASKS: "vanguard_tasks_v1",
  TEAM: "vanguard_team_v1",
};

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function App() {
  // Theme state with localStorage persistence
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.THEME);
      if (saved === "dark" || saved === "light") return saved;
      if (
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-color-scheme: dark)").matches
      ) {
        return "dark";
      }
    } catch {
      // ignore storage errors
    }
    return "light";
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  }, []);

  // Navigation & layout state
  const [activeSection, setActiveSection] = useState<NavSection>("overview");
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(() =>
    loadFromStorage(STORAGE_KEYS.SIDEBAR, false)
  );
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] =
    useState<boolean>(false);
  const [globalSearch, setGlobalSearch] = useState<string>("");
  const [openCreateProjectSignal, setOpenCreateProjectSignal] =
    useState<number>(0);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.SIDEBAR,
        JSON.stringify(isSidebarCollapsed)
      );
    } catch {
      // ignore
    }
  }, [isSidebarCollapsed]);

  // Persistent domain entities
  const [clients, setClients] = useState<Client[]>(() =>
    loadFromStorage(STORAGE_KEYS.CLIENTS, INITIAL_CLIENTS)
  );
  const [projects, setProjects] = useState<Project[]>(() =>
    loadFromStorage(STORAGE_KEYS.PROJECTS, INITIAL_PROJECTS)
  );
  const [tasks, setTasks] = useState<TaskItem[]>(() =>
    loadFromStorage(STORAGE_KEYS.TASKS, INITIAL_TASKS)
  );
  const [team, setTeam] = useState<TeamMember[]>(() =>
    loadFromStorage(STORAGE_KEYS.TEAM, INITIAL_TEAM)
  );
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    INITIAL_NOTIFICATIONS
  );

  // Toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CLIENTS, JSON.stringify(clients));
    } catch {
      // ignore
    }
  }, [clients]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(projects));
    } catch {
      // ignore
    }
  }, [projects]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
    } catch {
      // ignore
    }
  }, [tasks]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.TEAM, JSON.stringify(team));
    } catch {
      // ignore
    }
  }, [team]);

  // Client CRUD handlers
  const handleAddClient = useCallback(
    (newClientData: Omit<Client, "id" | "avatarInitials">) => {
      const initials = newClientData.name
        .split(" ")
        .map((part) => part[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);
      const newClient: Client = {
        ...newClientData,
        id: `cli-${Date.now()}`,
        avatarInitials: initials || "CL",
      };
      setClients((prev) => [newClient, ...prev]);
      showToast(`Added client "${newClient.name}" (${newClient.company}).`);
    },
    [showToast]
  );

  const handleUpdateClient = useCallback(
    (updated: Client) => {
      setClients((prev) =>
        prev.map((c) => (c.id === updated.id ? updated : c))
      );
      showToast(`Updated client "${updated.name}".`);
    },
    [showToast]
  );

  const handleDeleteClient = useCallback(
    (clientId: string) => {
      setClients((prev) => {
        const target = prev.find((c) => c.id === clientId);
        if (target) {
          showToast(`Removed client "${target.name}".`);
        }
        return prev.filter((c) => c.id !== clientId);
      });
    },
    [showToast]
  );

  // Project CRUD handlers
  const handleAddProject = useCallback(
    (newProjectData: Omit<Project, "id" | "code">) => {
      const nextNum = 101 + projects.length + 1;
      const newProject: Project = {
        ...newProjectData,
        id: `prj-${Date.now()}`,
        code: `PRJ-${nextNum}`,
      };
      setProjects((prev) => [newProject, ...prev]);
      showToast(`Created project "${newProject.name}" (${newProject.code}).`);
    },
    [projects.length, showToast]
  );

  const handleUpdateProject = useCallback(
    (updated: Project) => {
      setProjects((prev) =>
        prev.map((p) => (p.id === updated.id ? updated : p))
      );
      showToast(`Updated project "${updated.name}".`);
    },
    [showToast]
  );

  const handleDeleteProject = useCallback(
    (projectId: string) => {
      setProjects((prev) => {
        const target = prev.find((p) => p.id === projectId);
        if (target) {
          showToast(`Deleted project "${target.name}".`);
        }
        return prev.filter((p) => p.id !== projectId);
      });
    },
    [showToast]
  );

  // Task handlers
  const handleToggleTask = useCallback((taskId: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId ? { ...t, completed: !t.completed } : t
      )
    );
  }, []);

  const handleAddTask = useCallback(
    (newTaskData: Omit<TaskItem, "id">) => {
      const created: TaskItem = {
        ...newTaskData,
        id: `tsk-${Date.now()}`,
      };
      setTasks((prev) => [created, ...prev]);
      showToast(`Added sprint task "${created.title}".`);
    },
    [showToast]
  );

  const handleDeleteTask = useCallback(
    (taskId: string) => {
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
      showToast("Task removed.");
    },
    [showToast]
  );

  // Team handlers
  const handleAddTeamMember = useCallback(
    (memberData: Omit<TeamMember, "id" | "initials">) => {
      const initials = memberData.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);
      const created: TeamMember = {
        ...memberData,
        id: `tm-${Date.now()}`,
        initials: initials || "TM",
      };
      setTeam((prev) => [created, ...prev]);
      showToast(`Invited ${created.name} to ${created.department}.`);
    },
    [showToast]
  );

  const handleUpdateTeamStatus = useCallback(
    (memberId: string, status: "Available" | "In Focus" | "On Leave") => {
      setTeam((prev) =>
        prev.map((m) => (m.id === memberId ? { ...m, status } : m))
      );
      showToast(`Updated team member availability to ${status}.`);
    },
    [showToast]
  );

  // Notifications handlers
  const handleMarkNotificationRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }, []);

  const handleMarkAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    showToast("All notifications marked as read.");
  }, [showToast]);

  // Reset demo data
  const handleResetDemoData = useCallback(() => {
    setClients(INITIAL_CLIENTS);
    setProjects(INITIAL_PROJECTS);
    setTasks(INITIAL_TASKS);
    setTeam(INITIAL_TEAM);
    setNotifications(INITIAL_NOTIFICATIONS);
  }, []);

  // Derived KPI metrics
  const kpiStats = useMemo(() => {
    const totalClientsCount = clients.length;
    const activeClientsCount = clients.filter(
      (c) => c.status === "Active"
    ).length;
    const activeProjectsCount = projects.filter(
      (p) => p.status === "In Progress" || p.status === "At Risk"
    ).length;
    const completedProjectsCount = projects.filter(
      (p) => p.status === "Completed"
    ).length;
    const portfolioRevenue = projects.reduce((sum, p) => sum + p.budget, 0);

    return {
      totalClientsCount,
      activeClientsCount,
      activeProjectsCount,
      completedProjectsCount,
      portfolioRevenue,
    };
  }, [clients, projects]);

  const sidebarCounts = useMemo(
    () => ({
      clients: clients.length,
      projects: projects.length,
      pendingTasks: tasks.filter((t) => !t.completed).length,
      team: team.length,
    }),
    [clients.length, projects.length, tasks, team.length]
  );

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-[#0B0F19] text-slate-900 dark:text-slate-100">
      {/* Accessible Skip Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-blue-600 focus:text-white focus:text-xs focus:font-semibold focus:shadow-lg"
      >
        Skip to main content
      </a>

      {/* Sidebar Navigation */}
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        counts={sidebarCounts}
      />

      {/* Main Content Column */}
      <div className="flex-1 flex flex-col min-w-0">
        <Header
          activeSection={activeSection}
          onSelectSection={setActiveSection}
          onToggleMobileSidebar={() => setIsMobileSidebarOpen(true)}
          onToggleDesktopSidebar={() => setIsSidebarCollapsed((prev) => !prev)}
          globalSearch={globalSearch}
          onGlobalSearchChange={setGlobalSearch}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          notifications={notifications}
          onMarkNotificationRead={handleMarkNotificationRead}
          onMarkAllNotificationsRead={handleMarkAllNotificationsRead}
          onQuickNewProject={() => {
            if (
              activeSection !== "overview" &&
              activeSection !== "projects"
            ) {
              setActiveSection("projects");
            }
            setOpenCreateProjectSignal((s) => s + 1);
          }}
          onResetDemoData={handleResetDemoData}
          clients={clients}
          projects={projects}
          onShowToast={showToast}
        />

        {/* Toast Notification Banner */}
        {toastMessage && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-slate-900 dark:bg-blue-950 text-white border border-slate-700 dark:border-blue-700 shadow-xl text-xs font-medium"
          >
            <Check
              className="w-4 h-4 text-emerald-400 shrink-0"
              aria-hidden="true"
            />
            <span>{toastMessage}</span>
            <button
              type="button"
              onClick={() => setToastMessage(null)}
              aria-label="Dismiss notification"
              className="ml-2 p-0.5 rounded hover:bg-white/10 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Main Workspace Landmark */}
        <main
          id="main-content"
          className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto space-y-6 sm:space-y-8"
        >
          {activeSection === "overview" && (
            <>
              {/* 4 Executive KPI Statistic Cards */}
              <section aria-labelledby="kpi-section-heading">
                <h2 id="kpi-section-heading" className="sr-only">
                  Key Performance Indicators
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
                  <StatCard
                    title="Total Clients"
                    value={String(kpiStats.totalClientsCount)}
                    changePercent="+14.2%"
                    isPositive={true}
                    comparisonText="vs. last month"
                    subtitle={`${kpiStats.activeClientsCount} active accounts`}
                    accentColor="blue"
                    icon={<Users className="w-5 h-5" />}
                    onClick={() => setActiveSection("clients")}
                  />

                  <StatCard
                    title="Active Projects"
                    value={String(kpiStats.activeProjectsCount)}
                    changePercent="+8.4%"
                    isPositive={true}
                    comparisonText="vs. last month"
                    subtitle="In active delivery"
                    accentColor="indigo"
                    icon={<FolderKanban className="w-5 h-5" />}
                    onClick={() => setActiveSection("projects")}
                  />

                  <StatCard
                    title="Completed Projects"
                    value={String(kpiStats.completedProjectsCount)}
                    changePercent="+19.6%"
                    isPositive={true}
                    comparisonText="vs. last month"
                    subtitle="98.4% on-time SLA"
                    accentColor="emerald"
                    icon={<CheckCircle2 className="w-5 h-5" />}
                    onClick={() => setActiveSection("projects")}
                  />

                  <StatCard
                    title="Total Revenue"
                    value={`$${kpiStats.portfolioRevenue.toLocaleString(
                      "en-US"
                    )}`}
                    changePercent="+22.8%"
                    isPositive={true}
                    comparisonText="vs. last month"
                    subtitle="Contracted value"
                    accentColor="amber"
                    icon={<DollarSign className="w-5 h-5" />}
                    onClick={() => setActiveSection("reports")}
                  />
                </div>
              </section>

              {/* Charts Row: Project Analytics & Revenue Analytics */}
              <section aria-labelledby="analytics-section-heading">
                <h2 id="analytics-section-heading" className="sr-only">
                  Project and Revenue Analytics
                </h2>
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                  <ProjectAnalyticsChart
                    data={MONTHLY_PROJECT_ANALYTICS}
                    theme={theme}
                  />
                  <RevenueAnalyticsChart
                    data={MONTHLY_REVENUE_ANALYTICS}
                    theme={theme}
                  />
                </div>
              </section>

              {/* Clients Management Table */}
              <ClientsSection
                clients={clients}
                onAddClient={handleAddClient}
                onUpdateClient={handleUpdateClient}
                onDeleteClient={handleDeleteClient}
                externalSearchQuery={globalSearch}
              />

              {/* Projects Management Table */}
              <ProjectsSection
                projects={projects}
                clients={clients}
                onAddProject={handleAddProject}
                onUpdateProject={handleUpdateProject}
                onDeleteProject={handleDeleteProject}
                externalSearchQuery={globalSearch}
                openCreateModalSignal={openCreateProjectSignal}
              />
            </>
          )}

          {activeSection === "clients" && (
            <ClientsSection
              clients={clients}
              onAddClient={handleAddClient}
              onUpdateClient={handleUpdateClient}
              onDeleteClient={handleDeleteClient}
              externalSearchQuery={globalSearch}
            />
          )}

          {activeSection === "projects" && (
            <ProjectsSection
              projects={projects}
              clients={clients}
              onAddProject={handleAddProject}
              onUpdateProject={handleUpdateProject}
              onDeleteProject={handleDeleteProject}
              externalSearchQuery={globalSearch}
              openCreateModalSignal={openCreateProjectSignal}
            />
          )}

          <Suspense
            fallback={<LoadingState rows={4} label="Loading workspace module..." />}
          >
            {activeSection === "tasks" && (
              <TasksSection
                tasks={tasks}
                projects={projects}
                onToggleTask={handleToggleTask}
                onAddTask={handleAddTask}
                onDeleteTask={handleDeleteTask}
              />
            )}

            {activeSection === "team" && (
              <TeamSection
                team={team}
                onAddMember={handleAddTeamMember}
                onUpdateStatus={handleUpdateTeamStatus}
              />
            )}

            {activeSection === "reports" && (
              <ReportsSection
                clients={clients}
                projects={projects}
                revenueData={MONTHLY_REVENUE_ANALYTICS}
              />
            )}

            {activeSection === "settings" && (
              <SettingsSection
                theme={theme}
                onThemeChange={setTheme}
                onResetDemoData={handleResetDemoData}
              />
            )}
          </Suspense>
        </main>

        {/* Subtle Enterprise Footer */}
        <footer className="px-4 sm:px-6 lg:px-8 py-4 border-t border-slate-200/80 dark:border-slate-800/80 text-xs text-slate-600 dark:text-slate-400 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>
            &copy; {new Date().getFullYear()} Vanguard Enterprise Cloud OS. WCAG 2.2 AA &amp; Core Web Vitals Optimized.
          </p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setActiveSection("reports")}
              className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer"
            >
              Export Data
            </button>
            <button
              type="button"
              onClick={() => setActiveSection("settings")}
              className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer"
            >
              Preferences
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default App;
