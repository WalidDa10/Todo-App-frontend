import type {
  BrainDumpItem,
  DailyFocus,
  DailyReflection,
  Stats,
  Task,
  TaskStatus,
  TimeBlock,
  User,
} from "../types";

const BASE = "/api/v1";

export class ApiError extends Error {
  status: number;
  errors?: { path: string; message: string }[];

  constructor(status: number, message: string, errors?: { path: string; message: string }[]) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

interface Envelope<T> {
  status: string;
  data: T;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  if (init?.body) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers,
    credentials: "include",
  });

  if (!res.ok) {
    let body: unknown = null;
    try {
      body = await res.json();
    } catch {
      // non-JSON error body
    }
    const message =
      typeof body === "object" && body !== null && "message" in body
        ? String((body as Record<string, unknown>).message)
        : res.statusText;
    const errors =
      typeof body === "object" && body !== null && "errors" in body
        ? (body as Record<string, unknown>).errors as { path: string; message: string }[]
        : undefined;
    throw new ApiError(res.status, message, errors);
  }

  return (await res.json()) as T;
}

function handle<T>(promise: Promise<Envelope<T>>): Promise<T> {
  return promise.then((envelope) => envelope.data);
}

export const api = {
  // Auth
  me: () => handle(request<Envelope<User>>("/auth/me")),
  login: (input: { email: string; password: string }) =>
    handle(
      request<Envelope<User>>("/auth/login", {
        method: "POST",
        body: JSON.stringify(input),
      }),
    ),
  register: (input: { email: string; password: string; displayName?: string }) =>
    handle(
      request<Envelope<User>>("/auth/register", {
        method: "POST",
        body: JSON.stringify(input),
      }),
    ),
  logout: () =>
    handle(
      request<Envelope<Record<string, never>>>("/auth/logout", {
        method: "POST",
      }),
    ),

  // Tasks
  getTasks: (status?: TaskStatus) => {
    const query = status ? `?status=${encodeURIComponent(status)}` : "";
    return handle(request<Envelope<Task[]>>(`/tasks${query}`));
  },
  createTask: (input: {
    title: string;
    notes?: string;
    dueDate?: string;
    position?: number;
  }) =>
    handle(
      request<Envelope<Task>>("/tasks", {
        method: "POST",
        body: JSON.stringify(input),
      }),
    ),
  updateTask: (
    id: string,
    input: {
      title?: string;
      notes?: string | null;
      status?: TaskStatus;
      dueDate?: string | null;
      position?: number;
    },
  ) =>
    handle(
      request<Envelope<Task>>(`/tasks/${id}`, {
        method: "PATCH",
        body: JSON.stringify(input),
      }),
    ),
  deleteTask: (id: string) =>
    handle(
      request<Envelope<Record<string, never>>>(`/tasks/${id}`, {
        method: "DELETE",
      }),
    ),

  // Daily focus
  getFocus: (date: string) =>
    handle(request<Envelope<DailyFocus | null>>(`/focus/${date}`)),
  upsertFocus: (date: string, input: { p1Id?: string | null; p2Id?: string | null; p3Id?: string | null }) =>
    handle(
      request<Envelope<DailyFocus>>(`/focus/${date}`, {
        method: "PUT",
        body: JSON.stringify(input),
      }),
    ),

  // Time blocks
  getTimeBlocks: (date?: string) => {
    const query = date ? `?date=${encodeURIComponent(date)}` : "";
    return handle(request<Envelope<TimeBlock[]>>(`/time-blocks${query}`));
  },
  createTimeBlock: (input: {
    taskId?: string | null;
    startedAt: string;
    endedAt: string;
    note?: string;
  }) =>
    handle(
      request<Envelope<TimeBlock>>("/time-blocks", {
        method: "POST",
        body: JSON.stringify(input),
      }),
    ),

  // Brain dump
  getBrainDump: () =>
    handle(request<Envelope<BrainDumpItem[]>>("/brain-dump")),
  createBrainDumpItem: (input: { content: string }) =>
    handle(
      request<Envelope<BrainDumpItem>>("/brain-dump", {
        method: "POST",
        body: JSON.stringify(input),
      }),
    ),
  promoteBrainDumpItem: (id: string) =>
    handle(
      request<Envelope<{ item: BrainDumpItem; task: Task }>>(`/brain-dump/${id}/promote`, {
        method: "POST",
      }),
    ),
  deleteBrainDumpItem: (id: string) =>
    handle(
      request<Envelope<Record<string, never>>>(`/brain-dump/${id}`, {
        method: "DELETE",
      }),
    ),

  // Reflections
  getReflection: (date: string) =>
    handle(request<Envelope<DailyReflection | null>>(`/reflections/${date}`)),
  upsertReflection: (date: string, input: { wins?: string | null; improvements?: string | null; moodRating: number }) =>
    handle(
      request<Envelope<DailyReflection>>(`/reflections/${date}`, {
        method: "PUT",
        body: JSON.stringify(input),
      }),
    ),

  // Stats
  getStats: () => handle(request<Envelope<Stats>>("/stats")),
};