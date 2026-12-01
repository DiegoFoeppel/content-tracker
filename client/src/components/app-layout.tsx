import { LibraryBigIcon, LogOutIcon } from "lucide-react";
import { Link, Outlet } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useLogout, useMe } from "@/features/auth/api";

export function AppLayout() {
  const { data: user } = useMe();
  const logout = useLogout();

  return (
    <div className="min-h-svh">
      <header className="border-b">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4">
          <Link to="/" className="flex items-center gap-2 font-semibold">
            <LibraryBigIcon className="size-5" />
            StudyHub
          </Link>
          <span className="ml-auto truncate text-sm text-muted-foreground">{user?.name}</span>
          <Button
            variant="ghost"
            size="sm"
            disabled={logout.isPending}
            onClick={() =>
              logout.mutate(undefined, { onError: (error) => toast.error(error.message) })
            }
          >
            <LogOutIcon />
            Sair
          </Button>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}
