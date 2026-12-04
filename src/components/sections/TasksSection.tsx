import React, { useState, useMemo } from "react";
import {
  Plus,
  CheckCircle2,
  Circle,
  Trash2,
  Calendar,
  User,
  FolderKanban,
} from "lucide-react";
import { TaskItem, Project } from "../../types/dashboard";
import { SearchInput } from "../ui/SearchInput";
import { FilterDropdown } from "../ui/FilterDropdown";
import { StatusBadge } from "../ui/StatusBadge";
import { Modal } from "../ui/Modal";
import { FormInput } from "../ui/FormInput";
import { EmptyState } from "../ui/EmptyState";

interface TasksSectionProps {
  tasks: TaskItem[];
  projects: Project[];
  onToggleTask: (taskId: string) => void;
  onAddTask: (task: Omit<TaskItem, "id">) => void;
  onDeleteTask: (taskId: string) => void;
}

export const TasksSection: React.FC<TasksSectionProps> = React.memo(
  ({ tasks, projects, onToggleTask, onAddTask, onDeleteTask }) => {
    const [searchQuery, setSearchQuery] = useState("");
    const [priorityFilter, setPriorityFilter] = useState("ALL");
    const [completionFilter, setCompletionFilter] = useState("ALL");

    const [isAddOpen, setIsAddOpen] = useState(false);
    const [title, setTitle] = useState("");
    const [projectName, setProjectName] = useState(
      projects[0]?.name || "Global Real-Time Ledger Migration"
    );
    const [assignee, setAssignee] = useState("Devon Brooks");
    const [priority, setPriority] = useState<"High" | "Medium" | "Low">("High");
    const [category, setCategory] = useState<
      "Engineering" | "Design" | "Security" | "Strategy"
    >("Engineering");
    const [dueDate, setDueDate] = useState("2025-03-01");
    const [titleError, setTitleError] = useState("");

    const filteredTasks = useMemo(() => {
      const q = searchQuery.trim().toLowerCase();
      return tasks.filter((t) => {
        const matchesPriority =
          priorityFilter === "ALL" || t.priority === priorityFilter;
        const matchesCompletion =
          completionFilter === "ALL" ||
          (completionFilter === "COMPLETED" && t.completed) ||
          (completionFilter === "PENDING" && !t.completed);
        const matchesSearch =
          !q ||
          t.title.toLowerCase().includes(q) ||
          t.projectName.toLowerCase().includes(q) ||
          t.assignee.toLowerCase().includes(q);
        return matchesPriority && matchesCompletion && matchesSearch;
      });
    }, [tasks, searchQuery, priorityFilter, completionFilter]);

    const handleCreateTask = (e: React.FormEvent) => {
      e.preventDefault();
      if (!title.trim()) {
        setTitleError("Task deliverable title is required.");
        return;
      }
      onAddTask({
        title: title.trim(),
        projectName,
        assignee: assignee.trim() || "Devon Brooks",
        priority,
        dueDate,
        completed: false,
        category,
      });
      setTitle("");
      setTitleError("");
      setIsAddOpen(false);
    };

    const completedCount = tasks.filter((t) => t.completed).length;

    return (
      <section
        aria-labelledby="tasks-heading"
        className="bg-white dark:bg-[#111827] rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden"
      >
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h2
                id="tasks-heading"
                className="text-lg font-bold text-slate-900 dark:text-slate-50"
              >
                Sprint Tasks &amp; Deliverables
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800 tabular-nums">
                {completedCount}/{tasks.length} completed
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Coordinate engineering, design, and security milestones across active client projects.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsAddOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-2xs transition-colors cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add Task</span>
          </button>
        </div>

        <div className="p-4 bg-slate-50/60 dark:bg-slate-900/40 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <SearchInput
            id="tasks-search-input"
            label="Search tasks by title, project, or assignee"
            placeholder="Search tasks, projects, or assignees..."
            value={searchQuery}
            onChange={setSearchQuery}
            className="w-full sm:max-w-sm"
          />

          <div className="flex flex-wrap items-center gap-3">
            <FilterDropdown
              id="tasks-status-filter"
              label="State"
              value={completionFilter}
              onChange={setCompletionFilter}
              options={[
                { label: "All Tasks", value: "ALL" },
                { label: "Pending", value: "PENDING" },
                { label: "Completed", value: "COMPLETED" },
              ]}
            />
            <FilterDropdown
              id="tasks-priority-filter"
              label="Priority"
              value={priorityFilter}
              onChange={setPriorityFilter}
              options={[
                { label: "All Priorities", value: "ALL" },
                { label: "High Priority", value: "High" },
                { label: "Medium Priority", value: "Medium" },
                { label: "Low Priority", value: "Low" },
              ]}
            />
          </div>
        </div>

        {filteredTasks.length === 0 ? (
          <EmptyState
            title="No tasks match your current filters"
            description="Clear your search filter or add a new sprint deliverable."
            actionLabel="Reset Task Filters"
            onAction={() => {
              setSearchQuery("");
              setPriorityFilter("ALL");
              setCompletionFilter("ALL");
            }}
          />
        ) : (
          <ul className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
            {filteredTasks.map((task) => (
              <li
                key={task.id}
                className="p-4 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => onToggleTask(task.id)}
                    aria-label={
                      task.completed
                        ? `Mark "${task.title}" as incomplete`
                        : `Mark "${task.title}" as complete`
                    }
                    aria-pressed={task.completed}
                    className="mt-0.5 text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 transition-colors cursor-pointer"
                  >
                    {task.completed ? (
                      <CheckCircle2
                        className="w-5 h-5 text-emerald-600 dark:text-emerald-400"
                        aria-hidden="true"
                      />
                    ) : (
                      <Circle className="w-5 h-5" aria-hidden="true" />
                    )}
                  </button>
                  <div>
                    <p
                      className={`text-sm font-semibold ${
                        task.completed
                          ? "line-through text-slate-500 dark:text-slate-400"
                          : "text-slate-900 dark:text-slate-100"
                      }`}
                    >
                      {task.title}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <FolderKanban
                          className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400"
                          aria-hidden="true"
                        />
                        {task.projectName}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <User className="w-3.5 h-3.5" aria-hidden="true" />
                        {task.assignee}
                      </span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                        Due {task.dueDate}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  <span className="px-2 py-0.5 text-xs font-medium rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                    {task.category}
                  </span>
                  <StatusBadge status={task.priority} />
                  <button
                    type="button"
                    onClick={() => onDeleteTask(task.id)}
                    aria-label={`Delete task ${task.title}`}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-red-700 hover:bg-red-50 dark:text-slate-400 dark:hover:text-red-300 dark:hover:bg-red-950/50 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        <Modal
          id="task-add"
          isOpen={isAddOpen}
          onClose={() => setIsAddOpen(false)}
          title="Add Sprint Task"
          description="Assign a new actionable milestone to a project and team member."
          footer={
            <>
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="px-4 py-2 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="add-task-form"
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white transition-colors cursor-pointer"
              >
                Create Task
              </button>
            </>
          }
        >
          <form
            id="add-task-form"
            onSubmit={handleCreateTask}
            noValidate
            className="space-y-4"
          >
            <FormInput
              id="new-task-title"
              label="Task Deliverable Title"
              required
              placeholder="e.g. Benchmark multi-region read replicas"
              value={title}
              onChange={(val) => {
                setTitle(val);
                if (titleError) setTitleError("");
              }}
              error={titleError}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormInput
                id="new-task-project"
                as="select"
                label="Associated Project"
                value={projectName}
                onChange={setProjectName}
                options={projects.map((p) => ({
                  label: p.name,
                  value: p.name,
                }))}
              />
              <FormInput
                id="new-task-assignee"
                label="Assignee"
                value={assignee}
                onChange={setAssignee}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <FormInput
                id="new-task-priority"
                as="select"
                label="Priority"
                value={priority}
                onChange={(val) =>
                  setPriority(val as "High" | "Medium" | "Low")
                }
                options={[
                  { label: "High", value: "High" },
                  { label: "Medium", value: "Medium" },
                  { label: "Low", value: "Low" },
                ]}
              />
              <FormInput
                id="new-task-category"
                as="select"
                label="Category"
                value={category}
                onChange={(val) =>
                  setCategory(
                    val as "Engineering" | "Design" | "Security" | "Strategy"
                  )
                }
                options={[
                  { label: "Engineering", value: "Engineering" },
                  { label: "Design", value: "Design" },
                  { label: "Security", value: "Security" },
                  { label: "Strategy", value: "Strategy" },
                ]}
              />
              <FormInput
                id="new-task-due"
                type="date"
                label="Due Date"
                value={dueDate}
                onChange={setDueDate}
              />
            </div>
          </form>
        </Modal>
      </section>
    );
  }
);

TasksSection.displayName = "TasksSection";
