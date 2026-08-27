import type { ReactNode } from "react";
import { cx } from "../../lib/cx";
import type { TaskStatus } from "../../types";

type BadgeTone =
  | "neutral"
  | "primary"
  | "accent"
  | "success"
  | "danger"
  | "muted";

interface BadgeProps {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
}

const tones: Record<BadgeTone, string> = {
  neutral: "bg-muted text-foreground",
  primary: "bg-primary/15 text-primary dark:bg-primary/20 dark:text-teal-300",
  accent: "bg-accent/15 text-accent dark:bg-accent/20 dark:text-orange-300",
  success: "bg-emerald-500/15 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300",
  danger: "bg-destructive/15 text-destructive dark:text-red-300",
  muted: "bg-muted text-muted-foreground",
};

const statusTone: Record<TaskStatus, BadgeTone> = {
  todo: "muted",
  in_progress: "accent",
  done: "success",
};

const statusLabel: Record<TaskStatus, string> = {
  todo: "Todo",
  in_progress: "In progress",
  done: "Done",
};

export function Badge({ tone = "neutral", children, className }: BadgeProps) {
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function StatusBadge({ status }: { status: TaskStatus }) {
  return <Badge tone={statusTone[status]}>{statusLabel[status]}</Badge>;
}