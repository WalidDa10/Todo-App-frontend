import { useMemo, useState, type FormEvent } from "react";
import { ListChecks, Plus } from "@phosphor-icons/react";
import { useCreateTask, useTasks } from "../hooks/useTasks";
import { PageHeader } from "../components/PageHeader";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Spinner } from "../components/ui/Spinner";
import { EmptyState } from "../components/ui/EmptyState";
import { TaskItem } from "../components/TaskItem";
import { cx } from "../lib/cx";
import type { TaskStatus } from "../types";

type Filter = "all" | TaskStatus;

const filters: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "todo", label: "Todo" },
  { value: "in_progress", label: "In progress" },
  { value: "done", label: "Done" },
];

export function TasksPage() {
  const [filter, setFilter] = useState<Filter>("all");
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [notes, setNotes] = useState("");

  const tasksQuery = useTasks();
  const createTask = useCreateTask();

  const tasks = useMemo(() => tasksQuery.data ?? [], [tasksQuery.data]);

  const filtered = useMemo(() => {
    if (filter === "all") return tasks;
    return tasks.filter((t) => t.status === filter);
  }, [tasks, filter]);

  const doneCount = tasks.filter((t) => t.status === "done").length;

  const addTask = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    createTask.mutate(
      {
        title: title.trim(),
        dueDate: dueDate || undefined,
        notes: notes.trim() || undefined,
      },
      {
        onSuccess: () => {
          setTitle("");
          setDueDate("");
          setNotes("");
        },
      },
    );
  };

  return (
    <div>
      <PageHeader
        title="Tasks"
        description={
          tasksQuery.isLoading
            ? "Loading tasks…"
            : `${doneCount} of ${tasks.length} complete`
        }
      />

      <form onSubmit={addTask} className="mb-6 flex flex-col gap-2 sm:flex-row">
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add a task…"
          maxLength={200}
          aria-label="New task title"
        />
        <Input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          aria-label="Due date (optional)"
          className="sm:w-44"
        />
        <Button type="submit" disabled={!title.trim()} loading={createTask.isPending}>
          <Plus className="h-4 w-4" weight="bold" />
          Add
        </Button>
      </form>

      <div className="mb-4 flex flex-wrap gap-2">
        {filters.map((f) => (
          <button
            key={f.value}
            type="button"
            onClick={() => setFilter(f.value)}
            aria-pressed={filter === f.value}
            className={cx(
              "rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
              filter === f.value
                ? "bg-primary text-primary-foreground"
                : "border border-border text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {f.label}
            <span className="ml-1.5 opacity-70">
              {f.value === "all"
                ? tasks.length
                : tasks.filter((t) => t.status === f.value).length}
            </span>
          </button>
        ))}
      </div>

      {tasksQuery.isLoading ? (
        <div className="flex justify-center py-16 text-primary">
          <Spinner className="h-6 w-6" />
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<ListChecks className="h-6 w-6" weight="regular" />}
          title={tasks.length === 0 ? "No tasks yet" : `No ${filter.replace("_", " ")} tasks`}
          description={
            tasks.length === 0
              ? "Create your first task above and it will appear here."
              : "Try a different filter."
          }
        />
      ) : (
        <ul className="space-y-2">
          {filtered.map((task) => (
            <TaskItem key={task.id} task={task} />
          ))}
        </ul>
      )}
    </div>
  );
}