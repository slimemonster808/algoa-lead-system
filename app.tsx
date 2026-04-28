import { Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { useAuth } from "@/lib/auth";
import {
  LayoutDashboard,
  Users,
  Plus,
  CalendarClock,
  MessageSquare,
  Settings,
  LogOut,
  ExternalLink,
  HelpCircle,
} from "lucide-react";

export const Route = createFileRoute("/app")({
  head: () => ({
    meta: [{ title: "Algoa Lead System" }],
  }),
  component: AppLayout,
});

type NavItem = {
  to: "/app" | "/app/leads" | "/app/leads/new" | "/app/follow-ups" | "/app/messages" | "/app/settings";
  label: string;
  icon: typeof LayoutDashboard;
  exact?: boolean;
};

const NAV: NavItem[] = [
  { to: "/app", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/app/leads", label: "Leads", icon: Users },
  { to: "/app/leads/new", label: "Add Lead", icon: Plus },
  { to: "/app/follow-ups", label: "Follow-Ups", icon: CalendarClock },
  { to: "/app/messages", label: "Messages", icon: MessageSquare },
  { to: "/app/settings", label: "Settings", icon: Settings },
];

function AppLayout() {
  const { user, loading, signOut } = useAuth();
  const navigate = useNavigate();
  const path = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/login" });
  }, [user, loading, navigate]);

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside className="hidden lg:flex w-64 flex-col border-r border-border/40 bg-sidebar p-4 sticky top-0 h-screen">
        <Link to="/" className="flex items-center gap-2 px-2 py-3 mb-4">
          <div className="w-8 h-8 rounded-md bg-primary/15 border border-primary/40 flex items-center justify-center">
            <span className="text-primary font-black text-sm">A</span>
          </div>
          <div className="leading-tight">
            <p className="font-extrabold text-sm tracking-tight">Algoa Lead System</p>
            <p className="text-[10px] text-muted-foreground">by Algoa Tech</p>
          </div>
        </Link>
        <nav className="flex-1 space-y-1">
          {NAV.map((n) => {
            const active = n.exact ? path === n.to : path.startsWith(n.to);
            const Icon = n.icon;
            return (
              <Link
                key={n.to}
                to={n.to}
                className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm transition ${
                  active
                    ? "bg-primary/10 text-primary border border-primary/30"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                }`}
              >
                <Icon className="w-4 h-4" />
                {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-4 space-y-2">
          <div className="rounded-lg border border-border bg-card p-3">
            <div className="flex items-center gap-2 text-xs font-semibold mb-1">
              <HelpCircle className="w-3.5 h-3.5 text-primary" /> Need Help?
            </div>
            <p className="text-[11px] text-muted-foreground mb-2">
              Upgrade to $5/month support for help and updates.
            </p>
            <a
              href="https://algoatech.com"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs text-primary font-semibold hover:underline"
            >
              Contact Support <ExternalLink className="w-3 h-3" />
            </a>
          </div>
          <div className="rounded-lg bg-secondary px-3 py-2 text-xs">
            <p className="font-medium truncate">{user.email}</p>
            <button
              onClick={() => signOut().then(() => navigate({ to: "/" }))}
              className="mt-1 text-muted-foreground hover:text-primary inline-flex items-center gap-1"
            >
              <LogOut className="w-3 h-3" /> Sign out
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile top nav */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-40 bg-background/90 backdrop-blur border-b border-border/40">
        <div className="flex items-center justify-between px-4 h-14">
          <Link to="/app" className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-md bg-primary/15 border border-primary/40 flex items-center justify-center">
              <span className="text-primary font-black text-xs">A</span>
            </div>
            <span className="font-extrabold text-sm">Algoa Lead System</span>
          </Link>
          <button
            onClick={() => signOut().then(() => navigate({ to: "/" }))}
            className="text-xs text-muted-foreground"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
        <div className="flex overflow-x-auto px-2 pb-2 gap-1 no-scrollbar">
          {NAV.map((n) => {
            const active = n.exact ? path === n.to : path.startsWith(n.to);
            const Icon = n.icon;
            return (
              <Link
                key={n.to}
                to={n.to}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs whitespace-nowrap ${
                  active ? "bg-primary/10 text-primary" : "text-muted-foreground"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {n.label}
              </Link>
            );
          })}
        </div>
      </div>

      <main className="flex-1 lg:p-8 p-4 pt-32 lg:pt-8 overflow-x-hidden">
        <Outlet />
      </main>
    </div>
  );
}
