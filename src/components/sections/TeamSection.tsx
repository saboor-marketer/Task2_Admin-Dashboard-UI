import React, { useState, useMemo } from "react";
import { UserPlus, Mail, FolderKanban, Briefcase } from "lucide-react";
import { TeamMember } from "../../types/dashboard";
import { SearchInput } from "../ui/SearchInput";
import { FilterDropdown } from "../ui/FilterDropdown";
import { StatusBadge } from "../ui/StatusBadge";
import { Modal } from "../ui/Modal";
import { FormInput } from "../ui/FormInput";
import { EmptyState } from "../ui/EmptyState";

interface TeamSectionProps {
  team: TeamMember[];
  onAddMember: (member: Omit<TeamMember, "id" | "initials">) => void;
  onUpdateStatus: (
    memberId: string,
    status: "Available" | "In Focus" | "On Leave"
  ) => void;
}

export const TeamSection: React.FC<TeamSectionProps> = React.memo(
  ({ team, onAddMember, onUpdateStatus }) => {
    const [searchQuery, setSearchQuery] = useState("");
    const [deptFilter, setDeptFilter] = useState("ALL");

    const [isInviteOpen, setIsInviteOpen] = useState(false);
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [role, setRole] = useState("");
    const [department, setDepartment] = useState<
      "Engineering" | "Product & Design" | "Client Success" | "Architecture"
    >("Engineering");
    const [error, setError] = useState("");

    const filteredTeam = useMemo(() => {
      const q = searchQuery.trim().toLowerCase();
      return team.filter((m) => {
        const matchesDept =
          deptFilter === "ALL" || m.department === deptFilter;
        const matchesSearch =
          !q ||
          m.name.toLowerCase().includes(q) ||
          m.role.toLowerCase().includes(q) ||
          m.email.toLowerCase().includes(q);
        return matchesDept && matchesSearch;
      });
    }, [team, searchQuery, deptFilter]);

    const handleInvite = (e: React.FormEvent) => {
      e.preventDefault();
      if (!name.trim() || !email.trim()) {
        setError("Name and corporate email are required.");
        return;
      }
      onAddMember({
        name: name.trim(),
        email: email.trim(),
        role: role.trim() || "Senior Delivery Specialist",
        department,
        activeProjects: 2,
        utilization: 80,
        status: "Available",
      });
      setName("");
      setEmail("");
      setRole("");
      setError("");
      setIsInviteOpen(false);
    };

    return (
      <section
        aria-labelledby="team-heading"
        className="bg-white dark:bg-[#111827] rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden"
      >
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h2
                id="team-heading"
                className="text-lg font-bold text-slate-900 dark:text-slate-50"
              >
                Team Members &amp; Capacity
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-800 border border-blue-200 dark:bg-blue-950/70 dark:text-blue-300 dark:border-blue-800 tabular-nums">
                {team.length} specialists
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Monitor engineering and delivery capacity, project allocations, and availability status.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsInviteOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-2xs transition-colors cursor-pointer self-start sm:self-auto"
          >
            <UserPlus className="w-4 h-4" aria-hidden="true" />
            <span>Invite Member</span>
          </button>
        </div>

        <div className="p-4 bg-slate-50/60 dark:bg-slate-900/40 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <SearchInput
            id="team-search-input"
            label="Search team members by name, role, or email"
            placeholder="Search by name, role, or email..."
            value={searchQuery}
            onChange={setSearchQuery}
            className="w-full sm:max-w-sm"
          />

          <FilterDropdown
            id="team-dept-filter"
            label="Department"
            value={deptFilter}
            onChange={setDeptFilter}
            options={[
              { label: "All Departments", value: "ALL" },
              { label: "Engineering", value: "Engineering" },
              { label: "Product & Design", value: "Product & Design" },
              { label: "Architecture", value: "Architecture" },
              { label: "Client Success", value: "Client Success" },
            ]}
          />
        </div>

        {filteredTeam.length === 0 ? (
          <EmptyState
            title="No team members match your filter"
            description="Reset department or search filters to view the full directory."
            actionLabel="Reset Filter"
            onAction={() => {
              setSearchQuery("");
              setDeptFilter("ALL");
            }}
          />
        ) : (
          <div className="p-5 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredTeam.map((member) => (
              <article
                key={member.id}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-full bg-indigo-50 dark:bg-indigo-950/80 border border-indigo-200 dark:border-indigo-800 flex items-center justify-center text-xs font-bold text-indigo-700 dark:text-indigo-300 shrink-0"
                      aria-hidden="true"
                    >
                      {member.initials}
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {member.name}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        {member.role}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={member.status} />
                </div>

                <div className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                      <Briefcase className="w-3.5 h-3.5" aria-hidden="true" />
                      {member.department}
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium tabular-nums">
                      <FolderKanban
                        className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400"
                        aria-hidden="true"
                      />
                      {member.activeProjects} active projects
                    </span>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-slate-600 dark:text-slate-400">
                        Capacity Utilization
                      </span>
                      <span className="font-semibold tabular-nums">
                        {member.utilization}%
                      </span>
                    </div>
                    <div
                      role="progressbar"
                      aria-label={`${member.name} capacity utilization`}
                      aria-valuenow={member.utilization}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden"
                    >
                      <div
                        className="h-full rounded-full bg-blue-600 dark:bg-blue-500"
                        style={{ width: `${member.utilization}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2">
                  <a
                    href={`mailto:${member.email}`}
                    className="inline-flex items-center gap-1 text-xs text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400"
                  >
                    <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{member.email}</span>
                  </a>

                  <label className="sr-only" htmlFor={`status-${member.id}`}>
                    Availability status for {member.name}
                  </label>
                  <select
                    id={`status-${member.id}`}
                    aria-label={`Change availability status for ${member.name}`}
                    value={member.status}
                    onChange={(e) =>
                      onUpdateStatus(
                        member.id,
                        e.target.value as "Available" | "In Focus" | "On Leave"
                      )
                    }
                    className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs font-medium text-slate-800 dark:text-slate-200 cursor-pointer"
                  >
                    <option value="Available">Set Available</option>
                    <option value="In Focus">Set In Focus</option>
                    <option value="On Leave">Set On Leave</option>
                  </select>
                </div>
              </article>
            ))}
          </div>
        )}

        <Modal
          id="team-invite"
          isOpen={isInviteOpen}
          onClose={() => setIsInviteOpen(false)}
          title="Invite Team Specialist"
          description="Add a new team member to your workspace delivery directory."
          footer={
            <>
              <button
                type="button"
                onClick={() => setIsInviteOpen(false)}
                className="px-4 py-2 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="team-invite-form"
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white transition-colors cursor-pointer"
              >
                Send Invitation
              </button>
            </>
          }
        >
          <form
            id="team-invite-form"
            onSubmit={handleInvite}
            noValidate
            className="space-y-4"
          >
            <FormInput
              id="invite-name"
              label="Full Name"
              required
              placeholder="e.g. Elena Vance"
              value={name}
              onChange={(v) => {
                setName(v);
                if (error) setError("");
              }}
              error={error}
            />
            <FormInput
              id="invite-email"
              type="email"
              label="Corporate Email"
              required
              placeholder="e.g. e.vance@vanguard.os"
              value={email}
              onChange={setEmail}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormInput
                id="invite-role"
                label="Role / Title"
                placeholder="e.g. Principal Cloud Architect"
                value={role}
                onChange={setRole}
              />
              <FormInput
                id="invite-dept"
                as="select"
                label="Department"
                value={department}
                onChange={(v) =>
                  setDepartment(
                    v as
                      | "Engineering"
                      | "Product & Design"
                      | "Client Success"
                      | "Architecture"
                  )
                }
                options={[
                  { label: "Engineering", value: "Engineering" },
                  { label: "Product & Design", value: "Product & Design" },
                  { label: "Architecture", value: "Architecture" },
                  { label: "Client Success", value: "Client Success" },
                ]}
              />
            </div>
          </form>
        </Modal>
      </section>
    );
  }
);

TeamSection.displayName = "TeamSection";
