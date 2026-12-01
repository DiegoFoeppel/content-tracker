import { Navigate, Outlet, useLocation } from "react-router";
import { z } from "zod";
import { ErrorState, FullPageLoading } from "@/components/states";
import { useMe } from "./api";

const fromSchema = z.object({ from: z.string().startsWith("/") });

/** Rotas que exigem login. Guarda o destino para voltar depois. */
export function RequireSession() {
  const me = useMe();
  const location = useLocation();

  if (me.isPending) return <FullPageLoading />;
  if (me.isError) return <ErrorState error={me.error} onRetry={() => void me.refetch()} />;
  if (!me.data) {
    const from = location.pathname + location.search;
    return <Navigate to="/login" replace state={{ from }} />;
  }
  return <Outlet />;
}

/** Login e registro: quem já está logado vai direto para o destino. */
export function GuestOnly() {
  const me = useMe();
  const location = useLocation();

  if (me.isPending) return <FullPageLoading />;
  if (me.data) {
    const state = fromSchema.safeParse(location.state);
    return <Navigate to={state.success ? state.data.from : "/"} replace />;
  }
  return <Outlet />;
}
