import React, { useState, useMemo, useCallback } from "react";
import {
  UserPlus,
  Pencil,
  Trash2,
  RefreshCw,
  Mail,
  Building2,
  FolderKanban,
  Calendar,
} from "lucide-react";
import { Client, ClientStatus, SortDirection } from "../../types/dashboard";
import { DataTable, TableColumn } from "../ui/DataTable";
import { SearchInput } from "../ui/SearchInput";
import { FilterDropdown } from "../ui/FilterDropdown";
import { Pagination } from "../ui/Pagination";
import { StatusBadge } from "../ui/StatusBadge";
import { Modal } from "../ui/Modal";
import { FormInput } from "../ui/FormInput";

interface ClientsSectionProps {
  clients: Client[];
  onAddClient: (client: Omit<Client, "id" | "avatarInitials">) => void;
  onUpdateClient: (client: Client) => void;
  onDeleteClient: (clientId: string) => void;
  externalSearchQuery?: string;
}

interface ClientFormState {
  name: string;
  email: string;
  company: string;
  industry: string;
  role: string;
  activeProjects: string;
  status: ClientStatus;
  joinDate: string;
}

const emptyForm: ClientFormState = {
  name: "",
  email: "",
  company: "",
  industry: "FinTech",
  role: "VP of Engineering",
  activeProjects: "1",
  status: "Active",
  joinDate: new Date().toISOString().slice(0, 10),
};

export const ClientsSection: React.FC<ClientsSectionProps> = React.memo(
  ({
    clients,
    onAddClient,
    onUpdateClient,
    onDeleteClient,
    externalSearchQuery = "",
  }) => {
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState<string>("ALL");
    const [sortKey, setSortKey] = useState<string>("joinDate");
    const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [pageSize, setPageSize] = useState<number>(5);
    const [isLoading, setIsLoading] = useState<boolean>(false);

    // Modal states
    const [isFormModalOpen, setIsFormModalOpen] = useState(false);
    const [editingClient, setEditingClient] = useState<Client | null>(null);
    const [formState, setFormState] = useState<ClientFormState>(emptyForm);
    const [formErrors, setFormErrors] = useState<Record<string, string>>({});

    // Delete modal state
    const [clientToDelete, setClientToDelete] = useState<Client | null>(null);

    const effectiveQuery = (searchQuery || externalSearchQuery)
      .trim()
      .toLowerCase();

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

    const filteredAndSortedClients = useMemo(() => {
      const filtered = clients.filter((client) => {
        const matchesStatus =
          statusFilter === "ALL" || client.status === statusFilter;
        const matchesSearch =
          !effectiveQuery ||
          client.name.toLowerCase().includes(effectiveQuery) ||
          client.email.toLowerCase().includes(effectiveQuery) ||
          client.company.toLowerCase().includes(effectiveQuery) ||
          client.industry.toLowerCase().includes(effectiveQuery);
        return matchesStatus && matchesSearch;
      });

      return [...filtered].sort((a, b) => {
        let comparison = 0;
        switch (sortKey) {
          case "name":
            comparison = a.name.localeCompare(b.name);
            break;
          case "email":
            comparison = a.email.localeCompare(b.email);
            break;
          case "company":
            comparison = a.company.localeCompare(b.company);
            break;
          case "activeProjects":
            comparison = a.activeProjects - b.activeProjects;
            break;
          case "status":
            comparison = a.status.localeCompare(b.status);
            break;
          case "joinDate":
          default:
            comparison = a.joinDate.localeCompare(b.joinDate);
            break;
        }
        return sortDirection === "asc" ? comparison : -comparison;
      });
    }, [clients, statusFilter, effectiveQuery, sortKey, sortDirection]);

    const totalPages = Math.max(
      1,
      Math.ceil(filteredAndSortedClients.length / pageSize)
    );
    const safePage = Math.min(currentPage, totalPages);

    const paginatedClients = useMemo(() => {
      const start = (safePage - 1) * pageSize;
      return filteredAndSortedClients.slice(start, start + pageSize);
    }, [filteredAndSortedClients, safePage, pageSize]);

    const openAddModal = useCallback(() => {
      setEditingClient(null);
      setFormState({
        ...emptyForm,
        joinDate: new Date().toISOString().slice(0, 10),
      });
      setFormErrors({});
      setIsFormModalOpen(true);
    }, []);

    const openEditModal = useCallback((client: Client) => {
      setEditingClient(client);
      setFormState({
        name: client.name,
        email: client.email,
        company: client.company,
        industry: client.industry,
        role: client.role,
        activeProjects: String(client.activeProjects),
        status: client.status,
        joinDate: client.joinDate,
      });
      setFormErrors({});
      setIsFormModalOpen(true);
    }, []);

    const validateClientForm = (): boolean => {
      const errors: Record<string, string> = {};
      if (!formState.name.trim()) {
        errors.name = "Client full name is required.";
      }
      if (!formState.email.trim()) {
        errors.email = "Email address is required.";
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formState.email.trim())) {
        errors.email = "Please enter a valid corporate email address.";
      }
      if (!formState.company.trim()) {
        errors.company = "Company name is required.";
      }
      const projectsNum = Number(formState.activeProjects);
      if (Number.isNaN(projectsNum) || projectsNum < 0 || projectsNum > 99) {
        errors.activeProjects = "Active projects must be between 0 and 99.";
      }
      if (!formState.joinDate) {
        errors.joinDate = "Join date is required.";
      }
      setFormErrors(errors);
      return Object.keys(errors).length === 0;
    };

    const handleFormSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!validateClientForm()) return;

      const payload = {
        name: formState.name.trim(),
        email: formState.email.trim(),
        company: formState.company.trim(),
        industry: formState.industry.trim() || "Technology",
        role: formState.role.trim() || "Executive Sponsor",
        activeProjects: Math.max(0, Number(formState.activeProjects) || 0),
        status: formState.status,
        joinDate: formState.joinDate,
      };

      if (editingClient) {
        const initials = payload.name
          .split(" ")
          .map((n) => n[0])
          .join("")
          .toUpperCase()
          .slice(0, 2);
        onUpdateClient({
          ...editingClient,
          ...payload,
          avatarInitials: initials || "CL",
        });
      } else {
        onAddClient(payload);
      }

      setIsFormModalOpen(false);
    };

    const columns: TableColumn<Client>[] = useMemo(
      () => [
        {
          key: "name",
          header: "Client Name",
          sortable: true,
          render: (client) => (
            <div className="flex items-center gap-3">
              <div
                className="w-9 h-9 rounded-full bg-blue-50 dark:bg-blue-950/80 border border-blue-200 dark:border-blue-800 flex items-center justify-center text-xs font-bold text-blue-700 dark:text-blue-300 shrink-0"
                aria-hidden="true"
              >
                {client.avatarInitials}
              </div>
              <div>
                <p className="font-semibold text-slate-900 dark:text-slate-100">
                  {client.name}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {client.role}
                </p>
              </div>
            </div>
          ),
        },
        {
          key: "email",
          header: "Email",
          sortable: true,
          render: (client) => (
            <a
              href={`mailto:${client.email}`}
              className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              <Mail
                className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0"
                aria-hidden="true"
              />
              <span>{client.email}</span>
            </a>
          ),
        },
        {
          key: "company",
          header: "Company",
          sortable: true,
          render: (client) => (
            <div>
              <div className="flex items-center gap-1.5 font-medium text-slate-900 dark:text-slate-100">
                <Building2
                  className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0"
                  aria-hidden="true"
                />
                <span>{client.company}</span>
              </div>
              <span className="text-xs text-slate-600 dark:text-slate-400">
                {client.industry}
              </span>
            </div>
          ),
        },
        {
          key: "activeProjects",
          header: "Active Projects",
          sortable: true,
          align: "center",
          render: (client) => (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
              <FolderKanban
                className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400"
                aria-hidden="true"
              />
              <span>{client.activeProjects}</span>
            </span>
          ),
        },
        {
          key: "status",
          header: "Status",
          sortable: true,
          render: (client) => <StatusBadge status={client.status} />,
        },
        {
          key: "joinDate",
          header: "Join Date",
          sortable: true,
          render: (client) => (
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300 tabular-nums">
              <Calendar
                className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400"
                aria-hidden="true"
              />
              <span>{client.joinDate}</span>
            </span>
          ),
        },
        {
          key: "actions",
          header: "Actions",
          align: "right",
          render: (client) => (
            <div className="inline-flex items-center justify-end gap-1.5">
              <button
                type="button"
                onClick={() => openEditModal(client)}
                aria-label={`Edit client ${client.name}`}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => setClientToDelete(client)}
                aria-label={`Delete client ${client.name}`}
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
        all: clients.length,
        active: clients.filter((c) => c.status === "Active").length,
        onboarding: clients.filter((c) => c.status === "Onboarding").length,
        inactive: clients.filter((c) => c.status === "Inactive").length,
      };
    }, [clients]);

    return (
      <section
        aria-labelledby="clients-heading"
        className="bg-white dark:bg-[#111827] rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden"
      >
        {/* Header Bar */}
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h2
                id="clients-heading"
                className="text-lg font-bold text-slate-900 dark:text-slate-50"
              >
                Clients Management
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-800 border border-blue-200 dark:bg-blue-950/70 dark:text-blue-300 dark:border-blue-800 tabular-nums">
                {clients.length} total
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Search, filter, onboard, and manage enterprise accounts and active project allocations.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleRefresh}
              aria-label="Refresh clients data table"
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
              <UserPlus className="w-4 h-4" aria-hidden="true" />
              <span>Add Client</span>
            </button>
          </div>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="p-4 bg-slate-50/60 dark:bg-slate-900/40 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <SearchInput
            id="clients-search-input"
            label="Search clients by name, email, or company"
            placeholder="Search by client name, email, or company..."
            value={searchQuery}
            onChange={(val) => {
              setSearchQuery(val);
              setCurrentPage(1);
            }}
            className="w-full sm:max-w-sm"
          />

          <div className="flex flex-wrap items-center gap-3">
            <FilterDropdown
              id="clients-status-filter"
              label="Status"
              value={statusFilter}
              onChange={(val) => {
                setStatusFilter(val);
                setCurrentPage(1);
              }}
              options={[
                { label: `All Statuses (${statusCounts.all})`, value: "ALL" },
                { label: `Active (${statusCounts.active})`, value: "Active" },
                {
                  label: `Onboarding (${statusCounts.onboarding})`,
                  value: "Onboarding",
                },
                {
                  label: `Inactive (${statusCounts.inactive})`,
                  value: "Inactive",
                },
              ]}
            />
          </div>
        </div>

        {/* Data Table */}
        <DataTable
          caption="Enterprise Clients Directory"
          columns={columns}
          data={paginatedClients}
          rowKey={(c) => c.id}
          sortKey={sortKey}
          sortDirection={sortDirection}
          onSort={handleSort}
          isLoading={isLoading}
          emptyTitle="No clients match your filter criteria"
          emptyDescription="No client records were found matching your current search or status filter."
          emptyActionLabel="Reset Filters"
          onEmptyAction={() => {
            setSearchQuery("");
            setStatusFilter("ALL");
            setCurrentPage(1);
          }}
        />

        {/* Pagination */}
        <Pagination
          idPrefix="clients"
          currentPage={safePage}
          totalPages={totalPages}
          pageSize={pageSize}
          totalItems={filteredAndSortedClients.length}
          onPageChange={setCurrentPage}
          onPageSizeChange={(newSize) => {
            setPageSize(newSize);
            setCurrentPage(1);
          }}
        />

        {/* Add / Edit Client Modal */}
        <Modal
          id="client-form"
          isOpen={isFormModalOpen}
          onClose={() => setIsFormModalOpen(false)}
          title={editingClient ? "Edit Client Account" : "Add New Client"}
          description={
            editingClient
              ? `Update profile and status details for ${editingClient.name}.`
              : "Onboard a new enterprise client into the Vanguard workspace."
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
                form="client-modal-form"
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-2xs transition-colors cursor-pointer"
              >
                {editingClient ? "Save Changes" : "Create Client"}
              </button>
            </>
          }
        >
          <form
            id="client-modal-form"
            onSubmit={handleFormSubmit}
            noValidate
            className="space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormInput
                id="client-name"
                label="Client Full Name"
                required
                placeholder="e.g. Elena Rostova"
                value={formState.name}
                onChange={(val) =>
                  setFormState((prev) => ({ ...prev, name: val }))
                }
                error={formErrors.name}
              />
              <FormInput
                id="client-email"
                type="email"
                label="Corporate Email"
                required
                placeholder="e.g. elena@company.io"
                value={formState.email}
                onChange={(val) =>
                  setFormState((prev) => ({ ...prev, email: val }))
                }
                error={formErrors.email}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormInput
                id="client-company"
                label="Company Name"
                required
                placeholder="e.g. Atlas Financial Systems"
                value={formState.company}
                onChange={(val) =>
                  setFormState((prev) => ({ ...prev, company: val }))
                }
                error={formErrors.company}
              />
              <FormInput
                id="client-industry"
                label="Industry Vertical"
                placeholder="e.g. FinTech, Cloud, AI"
                value={formState.industry}
                onChange={(val) =>
                  setFormState((prev) => ({ ...prev, industry: val }))
                }
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <FormInput
                id="client-status"
                as="select"
                label="Account Status"
                required
                value={formState.status}
                onChange={(val) =>
                  setFormState((prev) => ({
                    ...prev,
                    status: val as ClientStatus,
                  }))
                }
                options={[
                  { label: "Active", value: "Active" },
                  { label: "Onboarding", value: "Onboarding" },
                  { label: "Inactive", value: "Inactive" },
                ]}
              />
              <FormInput
                id="client-projects"
                type="number"
                label="Active Projects"
                required
                min={0}
                max={99}
                value={formState.activeProjects}
                onChange={(val) =>
                  setFormState((prev) => ({ ...prev, activeProjects: val }))
                }
                error={formErrors.activeProjects}
              />
              <FormInput
                id="client-join-date"
                type="date"
                label="Join Date"
                required
                value={formState.joinDate}
                onChange={(val) =>
                  setFormState((prev) => ({ ...prev, joinDate: val }))
                }
                error={formErrors.joinDate}
              />
            </div>

            <FormInput
              id="client-role"
              label="Executive Role / Title"
              placeholder="e.g. VP of Engineering"
              value={formState.role}
              onChange={(val) =>
                setFormState((prev) => ({ ...prev, role: val }))
              }
            />
          </form>
        </Modal>

        {/* Delete Client Confirmation Modal */}
        <Modal
          id="client-delete"
          size="sm"
          isOpen={Boolean(clientToDelete)}
          onClose={() => setClientToDelete(null)}
          title="Delete Client Account"
          description="This action will permanently remove the client record from your workspace."
          footer={
            <>
              <button
                type="button"
                onClick={() => setClientToDelete(null)}
                className="px-4 py-2 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (clientToDelete) {
                    onDeleteClient(clientToDelete.id);
                    setClientToDelete(null);
                  }
                }}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-red-700 hover:bg-red-800 text-white shadow-2xs transition-colors cursor-pointer"
              >
                Confirm Delete
              </button>
            </>
          }
        >
          {clientToDelete && (
            <div className="p-3.5 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800/80 text-xs text-red-900 dark:text-red-200 space-y-1">
              <p className="font-semibold">
                Are you sure you want to delete {clientToDelete.name} (
                {clientToDelete.company})?
              </p>
              <p>
                Associated historical billing logs will remain archived, but active client access will be revoked immediately.
              </p>
            </div>
          )}
        </Modal>
      </section>
    );
  }
);

ClientsSection.displayName = "ClientsSection";
