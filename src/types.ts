export type TaskStatus = "todo" | "in_progress" | "done";

export interface User {
  id: string;
  email: string;
  displayName: string | null;
}

export interface Task {
  id: string;
  userId: string;
  title: string;
  notes: string | null;
  status: TaskStatus;
  position: number;
  dueDate: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DailyFocus {
  id: string;
  userId: string;
  date: string;
  p1Id: string | null;
  p2Id: string | null;
  p3Id: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TimeBlock {
  id: string;
  userId: string;
  taskId: string | null;
  startedAt: string;
  endedAt: string;
  durationSeconds: number;
  note: string | null;
  createdAt: string;
}

export interface BrainDumpItem {
  id: string;
  userId: string;
  content: string;
  promotedTaskId: string | null;
  createdAt: string;
}

export interface DailyReflection {
  id: string;
  userId: string;
  date: string;
  wins: string | null;
  improvements: string | null;
  moodRating: number;
  createdAt: string;
  updatedAt: string;
}

export interface Stats {
  tasks: {
    todo: number;
    inProgress: number;
    done: number;
  };
  focusMinutesToday: number;
  focusMinutesThisWeek: number;
  currentStreak: number;
  longestStreak: number;
  heatmap: Record<string, boolean>;
}

export interface ApiFieldError {
  path: string;
  message: string;
}