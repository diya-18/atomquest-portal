import { Link, NavLink, Outlet } from "react-router-dom";
import { BarChart3, ClipboardCheck, LogOut, Shield, Target } from "lucide-react";
import { useLogout } from "../hooks/useAuth";
import { useAuthStore } from "../store/auth";
import { Button } from "./ui";

const links = [
  { to: "/employee", label: "Goals", icon: Target, roles: ["EMPLOYEE", "MANAGER", "ADMIN"] },
  { to: "/manager", label: "Team", icon: ClipboardCheck, roles: ["MANAGER", "ADMIN"] },
  { to: "/admin", label: "Admin", icon: Shield, roles: ["ADMIN"] },
  { to: "/reports", label: "Reports", icon: BarChart3, roles: ["MANAGER", "ADMIN"] }
];

export function AppShell() {
  const user = useAuthStore((state) => state.user);
  const logout = useLogout();

  return (
    <div className="min-h-screen bg-[#f6f7fb]">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <Link to="/" className="flex items-center gap-3">
            <div className="grid h-9 w-9 place-items-center rounded-md bg-ink text-sm font-bold text-white">AQ</div>
            <div>
              <div className="text-base font-bold text-ink">AtomQuest</div>
              <div className="text-xs text-muted">Hackathon Performance Portal</div>
            </div>
          </Link>
          <div className="flex items-center gap-3">
            <div className="hidden text-right text-sm sm:block">
              <div className="font-semibold text-ink">{user?.name}</div>
              <div className="text-xs text-muted">{user?.role}</div>
            </div>
            <Button variant="secondary" onClick={() => logout.mutate()} title="Log out">
              <LogOut size={16} />
              <span className="hidden sm:inline">Log out</span>
            </Button>
          </div>
        </div>
      </header>
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-5 px-4 py-5 lg:grid-cols-[220px_1fr]">
        <nav className="flex gap-2 overflow-x-auto lg:block lg:space-y-2">
          {links
            .filter((link) => user && link.roles.includes(user.role))
            .map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  [
                    "flex min-w-fit items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold",
                    isActive ? "bg-ink text-white" : "text-ink hover:bg-oat"
                  ].join(" ")
                }
              >
                <link.icon size={17} />
                {link.label}
              </NavLink>
            ))}
        </nav>
        <main>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
