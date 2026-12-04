export type NavSection =
  | "overview"
  | "clients"
  | "projects"
  | "tasks"
  | "team"
  | "reports"
  | "settings";

export type ThemeMode = "light" | "dark";

export type ClientStatus = "Active" | "Onboarding" | "Inactive";

export type ProjectStatus = "In Progress" | "Completed" | "At Risk" | "Planned";

export interface Client {
  id: string;
  name: string;
  email: string;
  company: string;
  industry: string;
  role: string;
  activeProjects: number;
  status: ClientStatus;
  joinDate: string; // YYYY-MM-DD
  avatarInitials: string;
}

export interface Project {
  id: string;
  code: string;
  name: string;
  client: string;
  category: string;
  startDate: string; // YYYY-MM-DD
  deadline: string; // YYYY-MM-DD
  budget: number;
  progress: number; // 0 - 100
  status: ProjectStatus;
  description: string;
}

export interface MonthlyProjectMetric {
  month: string;
  fullMonth: string;
  quarter: "Q1" | "Q2" | "Q3" | "Q4";
  half: "H1" | "H2";
  completed: number;
  ongoing: number;
  velocity: number;
}

export interface MonthlyRevenueMetric {
  month: string;
  fullMonth: string;
  quarter: "Q1" | "Q2" | "Q3" | "Q4";
  half: "H1" | "H2";
  revenue: number;
  target: number;
  recurring: number;
}

export interface TaskItem {
  id: string;
  title: string;
  projectName: string;
  assignee: string;
  priority: "High" | "Medium" | "Low";
  dueDate: string;
  completed: boolean;
  category: "Engineering" | "Design" | "Security" | "Strategy";
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  department: "Engineering" | "Product & Design" | "Client Success" | "Architecture";
  email: string;
  activeProjects: number;
  utilization: number;
  status: "Available" | "In Focus" | "On Leave";
  initials: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  read: boolean;
  category: "project" | "client" | "revenue" | "system";
  targetSection: NavSection;
}

export type SortDirection = "asc" | "desc";

export interface SortConfig<T extends string = string> {
  key: T;
  direction: SortDirection;
}
