import React, { useState, useMemo, useCallback, useEffect } from "react";
import {
  FolderPlus,
  Pencil,
  Trash2,
  RefreshCw,
  Calendar,
  Building2,
  DollarSign,
} from "lucide-react";
import {
  Project,
  ProjectStatus,
  Client,
  SortDirection,
} from "../../types/dashboard";
import { DataTable, TableColumn } from "../ui/DataTable";
import { SearchInput } from "../ui/SearchInput";
import { FilterDropdown } from "../ui/FilterDropdown";
import { Pagination } from "../ui/Pagination";
import { StatusBadge } from "../ui/StatusBadge";
import { Modal } from "../ui/Modal";
import { FormInput } from "../ui/FormInput";

interface ProjectsSectionProps {
  projects: Project[];
  clients: Client[];
  onAddProject: (project: Omit<Project, "id" | "code">) => void;
  onUpdateProject: (project: Project) => void;
  onDeleteProject: (projectId: string) => void;
  externalSearchQuery?: string;
  openCreateModalSignal?: number;
}

interface ProjectFormState {
  name: string;
  client: string;
  category: string;
  startDate: string;
  deadline: string;
  budget: string;
  progress: string;
  status: ProjectStatus;
  description: string;
}

const formatBudget = (amount: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);

export const ProjectsSection: React.FC<ProjectsSectionProps> = React.memo(
  ({
    projects,
    clients,
    onAddProject,
    onUpdateProject,
    onDeleteProject,
    externalSearchQuery = "",
    openCreateModalSignal = 0,
  }) => {
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState<string>("ALL");
    const [sortKey, setSortKey] = useState<string>("deadline");
    const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [pageSize, setPageSize] = useState<number>(5);
    const [isLoading, setIsLoading] = useState<boolean>(false);

    const defaultClientCompany =
      clients[0]?.company || "Atlas Financial Systems";

    const getInitialFormState = useCallback(
      (): ProjectFormState => ({
        name: "",
        client: defaultClientCompany,
        category: "Core Infrastructure",
        startDate: new Date().toISOString().slice(0, 10),
        deadline: "2025-06-30",
        budget: "150000",
        progress: "25",
        status: "In Progress",
        description: "",
      }),
      [defaultClientCompany]
    );

    const [isFormModalOpen, setIsFormModalOpen] = useState(false);
    const [editingProject, setEditingProject] = useState<Project | null>(null);
    const [formState, setFormState] = useState<ProjectFormState>(
      getInitialFormState
    );
    const [formErrors, setFormErrors] = useState<Record<string, string>>({});
    const [projectToDelete, setProjectToDelete] = useState<Project | null>(
      null
    );

    const openAddModal = useCallback(() => {
      setEditingProject(null);
      setFormState(getInitialFormState());
      setFormErrors({});
      setIsFormModalOpen(true);
    }, [getInitialFormState]);

    useEffect(() => {
      if (openCreateModalSignal > 0) {
        openAddModal();
      }
    }, [openCreateModalSignal, openAddModal]);

    const openEditModal = useCallback((project: Project) => {
      setEditingProject(project);
      setFormState({
        name: project.name,
        client: project.client,
        category: project.category,
        startDate: project.startDate,
        deadline: project.deadline,
        budget: String(project.budget),
        progress: String(project.progress),
        status: project.status,
        description: project.description,
      });
      setFormErrors({});
      setIsFormModalOpen(true);
    }, []);

    const handleRefresh = useCallback(() => {
      setIsLoading(true);
      window.setTimeout(() => {
        setIsLoading(false);
      }, 350);
    }, []);

    const handleSort = useCallback(
      (key: string) => {
        if (sortKey === key) {
          setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
        } else {
          setSortKey(key);
          setSortDirection("asc");
        }
      },
      [sortKey]
    );

    const effectiveQuery = (searchQuery || externalSearchQuery)
      .trim()
      .toLowerCase();

    const filteredAndSortedProjects = useMemo(() => {
      const filtered = projects.filter((project) => {
        const matchesStatus =
          statusFilter === "ALL" || project.status === statusFilter;
        const matchesSearch =
          !effectiveQuery ||
          project.name.toLowerCase().includes(effectiveQuery) ||
          project.client.toLowerCase().includes(effectiveQuery) ||
          project.code.toLowerCase().includes(effectiveQuery) ||
          project.category.toLowerCase().includes(effectiveQuery);
        return matchesStatus && matchesSearch;
      });

      return [...filtered].sort((a, b) => {
        let comparison = 0;
        switch (sortKey) {
          case "name":
            comparison = a.name.localeCompare(b.name);
            break;
          case "client":
            comparison = a.client.localeCompare(b.client);
            break;
          case "startDate":
            comparison = a.startDate.localeCompare(b.startDate);
            break;
          case "deadline":
            comparison = a.deadline.localeCompare(b.deadline);
            break;
          case "budget":
            comparison = a.budget - b.budget;
            break;
          case "progress":
            comparison = a.progress - b.progress;
            break;
          case "status":
          default:
            comparison = a.status.localeCompare(b.status);
            break;
        }
        return sortDirection === "asc" ? comparison : -comparison;
      });
    }, [projects, statusFilter, effectiveQuery, sortKey, sortDirection]);

    const totalPages = Math.max(
      1,
      Math.ceil(filteredAndSortedProjects.length / pageSize)
    );
    const safePage = Math.min(currentPage, totalPages);

    const paginatedProjects = useMemo(() => {
      const start = (safePage - 1) * pageSize;
      return filteredAndSortedProjects.slice(start, start + pageSize);
    }, [filteredAndSortedProjects, safePage, pageSize]);

    const validateProjectForm = (): boolean => {
      const errors: Record<string, string> = {};
      if (!formState.name.trim()) {
        errors.name = "Project name is required.";
      }
      if (!formState.client.trim()) {
        errors.client = "Client organization is required.";
      }
      if (!formState.startDate) {
        errors.startDate = "Start date is required.";
      }
      if (!formState.deadline) {
        errors.deadline = "Deadline date is required.";
      } else if (
        formState.startDate &&
        formState.deadline < formState.startDate
      ) {
        errors.deadline = "Deadline cannot be earlier than start date.";
      }
      const budgetNum = Number(formState.budget);
      if (Number.isNaN(budgetNum) || budgetNum <= 0) {
        errors.budget = "Budget must be a positive amount.";
      }
      const progressNum = Number(formState.progress);
      if (
        Number.isNaN(progressNum) ||
        progressNum < 0 ||
        progressNum > 100
      ) {
        errors.progress = "Progress must be between 0% and 100%.";
      }
      setFormErrors(errors);
      return Object.keys(errors).length === 0;
    };

    const handleFormSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!validateProjectForm()) return;

      const progressVal = Math.min(
        100,
        Math.max(0, Math.round(Number(formState.progress) || 0))
      );

      const payload = {
        name: formState.name.trim(),
        client: formState.client.trim(),
        category: formState.category.trim() || "Enterprise Delivery",
        startDate: formState.startDate,
        deadline: formState.deadline,
        budget: Math.round(Number(formState.budget) || 0),
        progress: formState.status === "Completed" ? 100 : progressVal,
        status: formState.status,
        description:
          formState.description.trim() ||
          "Enterprise client milestone deliverable.",
      };

      if (editingProject) {
        onUpdateProject({
          ...editingProject,
          ...payload,
        });
      } else {
        onAddProject(payload);
      }

      setIsFormModalOpen(false);
    };

    const clientOptions = useMemo(() => {
      const uniqueCompanies = Array.from(
        new Set([
          ...clients.map((c) => c.company),
          ...projects.map((p) => p.client),
        ])
      );
      return uniqueCompanies.map((company) => ({
        label: company,
        value: company,
      }));
    }, [clients, projects]);

    const columns: TableColumn<Project>[] = useMemo(
      () => [
        {
          key: "name",
          header: "Project Name",
          sortable: true,
          render: (project) => (
            <div>
              <div className="flex items-center gap-2">
                <span className="px-1.5 py-0.5 text-[11px] font-mono font-semibold rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                  {project.code}
                </span>
                <p className="font-semibold text-slate-900 dark:text-slate-100">
                  {project.name}
                </p>
              </div>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                {project.category}
              </p>
            </div>
          ),
        },
        {
          key: "client",
          header: "Client",
          sortable: true,
          render: (project) => (
            <div className="inline-flex items-center gap-1.5 font-medium text-slate-800 dark:text-slate-200">
              <Building2
                className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0"
                aria-hidden="true"
              />
              <span>{project.client}</span>
            </div>
          ),
        },
        {
          key: "startDate",
          header: "Start Date",
          sortable: true,
          render: (project) => (
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300 tabular-nums">
              <Calendar
                className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400"
                aria-hidden="true"
              />
              <span>{project.startDate}</span>
            </span>
          ),
        },
        {
          key: "deadline",
          header: "Deadline",
          sortable: true,
          render: (project) => (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-800 dark:text-slate-200 tabular-nums">
              <Calendar
                className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400"
                aria-hidden="true"
              />
              <span>{project.deadline}</span>
            </span>
          ),
        },
        {
          key: "budget",
          header: "Budget",
          sortable: true,
          align: "right",
          render: (project) => (
            <span className="inline-flex items-center justify-end gap-0.5 font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
              <DollarSign
                className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400"
                aria-hidden="true"
              />
              <span>{project.budget.toLocaleString("en-US")}</span>
            </span>
          ),
        },
        {
          key: "progress",
          header: "Progress",
          sortable: true,
          render: (project) => {
            const barColor =
              project.status === "Completed"
                ? "bg-emerald-600 dark:bg-emerald-500"
                : project.status === "At Risk"
                ? "bg-red-600 dark:bg-red-500"
                : "bg-blue-600 dark:bg-blue-500";
            return (
              <div className="w-32 sm:w-36">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                    {project.progress}%
                  </span>
                  <span className="text-[11px] text-slate-600 dark:text-slate-400">
                    {project.progress === 100
                      ? "Done"
                      : project.progress >= 70
                      ? "On Track"
                      : "Active"}
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-label={`${project.name} completion progress`}
                  aria-valuenow={project.progress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden"
                >
                  <div
                    className={`h-full rounded-full transition-all duration-200 ${barColor}`}
                    style={{ width: `${project.progress}%` }}
                  />
                </div>
              </div>
            );
          },
        },
        {
          key: "status",
          header: "Status",
          sortable: true,
          render: (project) => <StatusBadge status={project.status} />,
        },
        {
          key: "actions",
          header: "Actions",
          align: "right",
          render: (project) => (
            <div className="inline-flex items-center justify-end gap-1.5">
              <button
                type="button"
                onClick={() => openEditModal(project)}
                aria-label={`Edit project ${project.name}`}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => setProjectToDelete(project)}
                aria-label={`Delete project ${project.name}`}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-red-700 dark:text-red-300 bg-red-50 hover:bg-red-100 dark:bg-red-950/60 dark:hover:bg-red-900/60 border border-red-200 dark:border-red-800/70 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Delete</span>
              </button>
            </div>
          ),
        },
      ],
      [openEditModal]
    );

    const statusCounts = useMemo(() => {
      return {
        all: projects.length,
        inProgress: projects.filter((p) => p.status === "In Progress").length,
        completed: projects.filter((p) => p.status === "Completed").length,
        atRisk: projects.filter((p) => p.status === "At Risk").length,
        planned: projects.filter((p) => p.status === "Planned").length,
      };
    }, [projects]);

    const totalPortfolioBudget = useMemo(
      () => projects.reduce((sum, p) => sum + p.budget, 0),
      [projects]
    );

    return (
      <section
        aria-labelledby="projects-heading"
        className="bg-white dark:bg-[#111827] rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden"
      >
        {/* Header Bar */}
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2
                id="projects-heading"
                className="text-lg font-bold text-slate-900 dark:text-slate-50"
              >
                Projects Management
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-800 border border-indigo-200 dark:bg-indigo-950/70 dark:text-indigo-300 dark:border-indigo-800 tabular-nums">
                {projects.length} projects
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800 tabular-nums">
                {formatBudget(totalPortfolioBudget)} portfolio
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Track project timelines, client budgets, milestone completion rates, and delivery status.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleRefresh}
              aria-label="Refresh projects data table"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              <span>Refresh</span>
            </button>

            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-2xs transition-colors cursor-pointer"
            >
              <FolderPlus className="w-4 h-4" aria-hidden="true" />
              <span>Add Project</span>
            </button>
          </div>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="p-4 bg-slate-50/60 dark:bg-slate-900/40 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <SearchInput
            id="projects-search-input"
            label="Search projects by name, client, code, or category"
            placeholder="Search by project name, client, or code..."
            value={searchQuery}
            onChange={(val) => {
              setSearchQuery(val);
              setCurrentPage(1);
            }}
            className="w-full sm:max-w-sm"
          />

          <div className="flex flex-wrap items-center gap-3">
            <FilterDropdown
              id="projects-status-filter"
              label="Status"
              value={statusFilter}
              onChange={(val) => {
                setStatusFilter(val);
                setCurrentPage(1);
              }}
              options={[
                { label: `All Projects (${statusCounts.all})`, value: "ALL" },
                {
                  label: `In Progress (${statusCounts.inProgress})`,
                  value: "In Progress",
                },
                {
                  label: `Completed (${statusCounts.completed})`,
                  value: "Completed",
                },
                { label: `At Risk (${statusCounts.atRisk})`, value: "At Risk" },
                { label: `Planned (${statusCounts.planned})`, value: "Planned" },
              ]}
            />
          </div>
        </div>

        {/* Data Table */}
        <DataTable
          caption="Enterprise Projects Portfolio"
          columns={columns}
          data={paginatedProjects}
          rowKey={(p) => p.id}
          sortKey={sortKey}
          sortDirection={sortDirection}
          onSort={handleSort}
          isLoading={isLoading}
          emptyTitle="No projects match your filter criteria"
          emptyDescription="No projects were found matching your search query or status selection."
          emptyActionLabel="Reset Filters"
          onEmptyAction={() => {
            setSearchQuery("");
            setStatusFilter("ALL");
            setCurrentPage(1);
          }}
        />

        {/* Pagination */}
        <Pagination
          idPrefix="projects"
          currentPage={safePage}
          totalPages={totalPages}
          pageSize={pageSize}
          totalItems={filteredAndSortedProjects.length}
          onPageChange={setCurrentPage}
          onPageSizeChange={(newSize) => {
            setPageSize(newSize);
            setCurrentPage(1);
          }}
        />

        {/* Add / Edit Project Modal */}
        <Modal
          id="project-form"
          size="lg"
          isOpen={isFormModalOpen}
          onClose={() => setIsFormModalOpen(false)}
          title={editingProject ? "Edit Project" : "Add New Project"}
          description={
            editingProject
              ? `Update scope, budget, progress, or status for ${editingProject.code}.`
              : "Launch a new client project with defined timeline, budget, and tracking milestones."
          }
          footer={
            <>
              <button
                type="button"
                onClick={() => setIsFormModalOpen(false)}
                className="px-4 py-2 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="project-modal-form"
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-2xs transition-colors cursor-pointer"
              >
                {editingProject ? "Save Project" : "Create Project"}
              </button>
            </>
          }
        >
          <form
            id="project-modal-form"
            onSubmit={handleFormSubmit}
            noValidate
            className="space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormInput
                id="project-name"
                label="Project Name"
                required
                placeholder="e.g. Global Real-Time Ledger Migration"
                value={formState.name}
                onChange={(val) =>
                  setFormState((prev) => ({ ...prev, name: val }))
                }
                error={formErrors.name}
              />
              <FormInput
                id="project-client"
                as="select"
                label="Client Organization"
                required
                value={formState.client}
                onChange={(val) =>
                  setFormState((prev) => ({ ...prev, client: val }))
                }
                options={clientOptions}
                error={formErrors.client}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <FormInput
                id="project-start-date"
                type="date"
                label="Start Date"
                required
                value={formState.startDate}
                onChange={(val) =>
                  setFormState((prev) => ({ ...prev, startDate: val }))
                }
                error={formErrors.startDate}
              />
              <FormInput
                id="project-deadline"
                type="date"
                label="Deadline"
                required
                value={formState.deadline}
                onChange={(val) =>
                  setFormState((prev) => ({ ...prev, deadline: val }))
                }
                error={formErrors.deadline}
              />
              <FormInput
                id="project-budget"
                type="number"
                label="Budget (USD)"
                required
                min={1000}
                step={1000}
                value={formState.budget}
                onChange={(val) =>
                  setFormState((prev) => ({ ...prev, budget: val }))
                }
                error={formErrors.budget}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <FormInput
                id="project-status"
                as="select"
                label="Project Status"
                required
                value={formState.status}
                onChange={(val) => {
                  const nextStatus = val as ProjectStatus;
                  setFormState((prev) => ({
                    ...prev,
                    status: nextStatus,
                    progress:
                      nextStatus === "Completed" ? "100" : prev.progress,
                  }));
                }}
                options={[
                  { label: "In Progress", value: "In Progress" },
                  { label: "Completed", value: "Completed" },
                  { label: "At Risk", value: "At Risk" },
                  { label: "Planned", value: "Planned" },
                ]}
              />
              <FormInput
                id="project-progress"
                type="number"
                label="Completion Progress (%)"
                required
                min={0}
                max={100}
                value={formState.progress}
                onChange={(val) =>
                  setFormState((prev) => ({ ...prev, progress: val }))
                }
                error={formErrors.progress}
              />
              <FormInput
                id="project-category"
                label="Domain / Category"
                placeholder="e.g. Cloud Native, FinTech"
                value={formState.category}
                onChange={(val) =>
                  setFormState((prev) => ({ ...prev, category: val }))
                }
              />
            </div>

            <FormInput
              id="project-description"
              as="textarea"
              label="Executive Scope Summary"
              rows={2}
              placeholder="Summarize key deliverables, SLA goals, and technical architecture..."
              value={formState.description}
              onChange={(val) =>
                setFormState((prev) => ({ ...prev, description: val }))
              }
            />
          </form>
        </Modal>

        {/* Delete Project Confirmation Modal */}
        <Modal
          id="project-delete"
          size="sm"
          isOpen={Boolean(projectToDelete)}
          onClose={() => setProjectToDelete(null)}
          title="Delete Project"
          description="Confirm permanent deletion of this project from your active portfolio."
          footer={
            <>
              <button
                type="button"
                onClick={() => setProjectToDelete(null)}
                className="px-4 py-2 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (projectToDelete) {
                    onDeleteProject(projectToDelete.id);
                    setProjectToDelete(null);
                  }
                }}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-red-700 hover:bg-red-800 text-white shadow-2xs transition-colors cursor-pointer"
              >
                Delete Project
              </button>
            </>
          }
        >
          {projectToDelete && (
            <div className="p-3.5 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800/80 text-xs text-red-900 dark:text-red-200 space-y-1">
              <p className="font-semibold">
                Delete &ldquo;{projectToDelete.name}&rdquo; ({projectToDelete.code})?
              </p>
              <p>
                Client: <span className="font-medium">{projectToDelete.client}</span>{" "}
                &bull; Budget:{" "}
                <span className="font-medium">
                  {formatBudget(projectToDelete.budget)}
                </span>
              </p>
            </div>
          )}
        </Modal>
      </section>
    );
  }
);

ProjectsSection.displayName = "ProjectsSection";
