import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  ChartBar,
  Crosshair,
  ListChecks,
  Lightning,
  List,
  Notebook,
  SignOut,
  Sun,
  Target,
  Timer,
  X,
} from "@phosphor-icons/react";
import { useAuth } from "../hooks/useAuth";
import { useStats } from "../hooks/useStats";
import { cx } from "../lib/cx";
import { formatLong, todayISO } from "../lib/utils";
import { ThemeToggle } from "./ThemeToggle";

interface NavItemDef {
  to: string;
  label: string;
  icon: typeof Sun;
  end?: boolean;
}

const navItems: NavItemDef[] = [
  { to: "/", label: "Today", icon: Sun, end: true },
  { to: "/tasks", label: "Tasks", icon: ListChecks },
  { to: "/focus", label: "Daily Focus", icon: Crosshair },
  { to: "/time-blocks", label: "Time Blocks", icon: Timer },
  { to: "/brain-dump", label: "Brain Dump", icon: Lightning },
  { to: "/reflections", label: "Reflections", icon: Notebook },
  { to: "/stats", label: "Stats", icon: ChartBar },
];

function Brand() {
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <Target weight="fill" className="h-5 w-5" />
      </span>
      <span className="text-base font-bold tracking-tight text-foreground">
        Daily Focus<span className="text-primary">.</span>
      </span>
    </div>
  );
}

interface SidebarContentProps {
  onNavigate?: () => void;
}

function SidebarContent({ onNavigate }: SidebarContentProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { data: stats } = useStats();

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="flex h-full flex-col">
      <div className="px-5 py-5">
        <Brand />
      </div>

      <nav className="flex-1 space-y-1 px-3" aria-label="Main">
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} onClick={onNavigate}>
            {({ isActive }) => (
              <span
                className={cx(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <Icon
                  className="h-5 w-5 shrink-0"
                  weight={isActive ? "fill" : "regular"}
                />
                {label}
                {to === "/tasks" && (stats?.tasks.todo ?? 0) > 0 && (
                  <span
                    className={cx(
                      "ml-auto rounded-full px-1.5 py-0.5 text-[10px] font-semibold",
                      isActive
                        ? "bg-primary-foreground/20 text-primary-foreground"
                        : "bg-primary/15 text-primary",
                    )}
                  >
                    {stats?.tasks.todo ?? 0}
                  </span>
                )}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-border p-3">
        <div className="flex items-center gap-3 rounded-lg px-2 py-2">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground text-sm font-bold">
            {(user?.displayName ?? user?.email ?? "?").charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-foreground">
              {user?.displayName ?? "User"}
            </p>
            <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Sign out"
            title="Sign out"
            className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-destructive cursor-pointer"
          >
            <SignOut className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function AppShell() {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="min-h-screen lg:pl-64">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-border bg-card lg:block">
        <SidebarContent />
      </aside>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm animate-fade-in"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 w-64 bg-card shadow-lg animate-slide-in">
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close navigation"
              className="absolute top-4 right-3 rounded-md p-1.5 text-muted-foreground hover:bg-muted cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
            <SidebarContent onNavigate={() => setDrawerOpen(false)} />
          </div>
        </div>
      )}

      <div className="flex min-h-screen flex-col">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur lg:px-8">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border text-foreground transition-colors hover:bg-muted lg:hidden cursor-pointer"
          >
            <List className="h-5 w-5" />
          </button>
          <div className="lg:hidden">
            <Brand />
          </div>
          <p className="hidden text-sm text-muted-foreground sm:block">
            {formatLong(todayISO())}
          </p>
          <div className="ml-auto">
            <ThemeToggle />
          </div>
        </header>

        <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}