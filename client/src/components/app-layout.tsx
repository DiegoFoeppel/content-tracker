import { LibraryBigIcon, LogOutIcon } from "lucide-react";
import { cn } from "cn";
import { Link, NavLink, Outlet } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useLogout, useMe } from "@/features/auth/api";
import { ThemeToggle } from "@/features/theme/theme-toggle";

export function AppLayout() {
  const { data: user } = useMe();
  const logout = useLogout();

  return (
    <div className="min-h-svh">
      <header className="border-b">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-4 sm:gap-4">
          <Link to="/" className="flex items-center gap-2 font-semibold">
            <LibraryBigIcon className="size-5" />
            StudyHub
          </Link>
          <nav className="flex gap-1 text-sm">
            {[
              { to: "/", label: "Dashboard" },
              { to: "/types", label: "Tipos" },
            ].map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  cn(
                    "rounded-md px-2 py-1 text-muted-foreground hover:text-foreground",
                    isActive && "bg-muted text-foreground",
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
          <span className="ml-auto hidden truncate text-sm text-muted-foreground sm:block">
            {user?.name}
          </span>
          <ThemeToggle className="ml-auto sm:ml-0" />
          <Button
            variant="ghost"
            size="sm"
            disabled={logout.isPending}
            onClick={() =>
              logout.mutate(undefined, { onError: (error) => toast.error(error.message) })
            }
          >
            <LogOutIcon />
            <span className="sr-only sm:not-sr-only">Sair</span>
          </Button>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}
