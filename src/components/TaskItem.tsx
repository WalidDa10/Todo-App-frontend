import { useState } from "react";
import { CalendarBlank, NotePencil, Trash } from "@phosphor-icons/react";
import { useDeleteTask, useUpdateTask } from "../hooks/useTasks";
import { cx } from "../lib/cx";
import { isTaskOverdue, relativeDayLabel } from "../lib/utils";
import type { Task, TaskStatus } from "../types";
import { ConfirmDialog } from "./ui/ConfirmDialog";
import { Field } from "./ui/Field";
import { Input } from "./ui/Input";
import { Textarea } from "./ui/Textarea";
import { Select } from "./ui/Select";
import { Modal } from "./ui/Modal";
import { Button } from "./ui/Button";

const statusOptions: TaskStatus[] = ["todo", "in_progress", "done"];

export function TaskItem({ task }: { task: Task }) {
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const done = task.status === "done";

  const toggleDone = () => {
    updateTask.mutate({
      id: task.id,
      input: { status: done ? "todo" : "done" },
    });
  };

  return (
    <>
      <li
        className={cx(
          "group flex items-start gap-3 rounded-xl border border-border bg-card px-4 py-3 transition-colors",
          done && "opacity-70",
        )}
      >
        <input
          type="checkbox"
          checked={done}
          onChange={toggleDone}
          aria-label={done ? `Mark "${task.title}" as not done` : `Mark "${task.title}" as done`}
          className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-[--color-primary]"
        />

        <div className="min-w-0 flex-1">
          <p className={cx("text-sm font-medium text-card-foreground", done && "line-through")}>
            {task.title}
          </p>

          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            {task.dueDate && (
              <span
                className={cx(
                  "inline-flex items-center gap-1 font-medium",
                  task.status !== "done" && isTaskOverdue(task.dueDate) && "text-destructive",
                )}
              >
                <CalendarBlank className="h-3.5 w-3.5" />
                {isTaskOverdue(task.dueDate) && task.status !== "done" ? "Overdue · " : ""}
                {relativeDayLabel(task.dueDate)}
              </span>
            )}

            <Select
              value={task.status}
              onChange={(e) =>
                updateTask.mutate({ id: task.id, input: { status: e.target.value as TaskStatus } })
              }
              aria-label={`Status of "${task.title}"`}
              className="h-6 w-auto pl-2 pr-6 text-xs"
            >
              {statusOptions.map((s) => (
                <option key={s} value={s}>
                  {s.replace("_", " ")}
                </option>
              ))}
            </Select>

            {task.notes && (
              <span className="inline-flex max-w-[24rem] items-center gap-1 truncate">
                <NotePencil className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{task.notes}</span>
              </span>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
          <button
            type="button"
            onClick={() => setEditing(true)}
            aria-label={`Edit "${task.title}"`}
            className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
          >
            <NotePencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setConfirming(true)}
            aria-label={`Delete "${task.title}"`}
            className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-destructive cursor-pointer"
          >
            <Trash className="h-4 w-4" />
          </button>
        </div>
      </li>

      {editing && (
        <EditTaskDialog task={task} onClose={() => setEditing(false)} />
      )}

      <ConfirmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        onConfirm={() => {
          deleteTask.mutate(task.id, {
            onSettled: () => setConfirming(false),
          });
        }}
        loading={deleteTask.isPending}
        title="Delete task"
        description={`Are you sure you want to delete "${task.title}"? This cannot be undone.`}
      />
    </>
  );
}

function EditTaskDialog({ task, onClose }: { task: Task; onClose: () => void }) {
  const updateTask = useUpdateTask();
  const [title, setTitle] = useState(task.title);
  const [notes, setNotes] = useState(task.notes ?? "");
  const [dueDate, setDueDate] = useState(task.dueDate ?? "");
  const [status, setStatus] = useState<TaskStatus>(task.status);

  const submit = () => {
    if (!title.trim()) return;
    updateTask.mutate(
      {
        id: task.id,
        input: {
          title: title.trim(),
          notes: notes.trim() || null,
          dueDate: dueDate || null,
          status,
        },
      },
      { onSuccess: onClose },
    );
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Edit task"
      description="Update the task details below."
    >
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <Field label="Title" htmlFor={`task-title-${task.id}`}>
          <Input
            id={`task-title-${task.id}`}
            value={title}
            maxLength={200}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="What needs to be done?"
            autoFocus
          />
        </Field>

        <Field label="Notes" htmlFor={`task-notes-${task.id}`}>
          <Textarea
            id={`task-notes-${task.id}`}
            value={notes}
            maxLength={2000}
            rows={3}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Optional details…"
          />
        </Field>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Due date" htmlFor={`task-due-${task.id}`}>
            <Input
              id={`task-due-${task.id}`}
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </Field>
          <Field label="Status" htmlFor={`task-status-${task.id}`}>
            <Select
              id={`task-status-${task.id}`}
              value={status}
              onChange={(e) => setStatus(e.target.value as TaskStatus)}
            >
              {statusOptions.map((s) => (
                <option key={s} value={s}>
                  {s.replace("_", " ")}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <div className="flex justify-end gap-2 border-t border-border pt-4">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={updateTask.isPending}>
            Save changes
          </Button>
        </div>
      </form>
    </Modal>
  );
}