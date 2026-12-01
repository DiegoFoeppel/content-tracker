import { useMutation, useQuery } from "@tanstack/react-query";
import { api, ApiError } from "@/lib/api";
import { ME_KEY, queryClient } from "@/lib/query-client";

export type User = { id: number; name: string; email: string };

async function fetchMe(): Promise<User | null> {
  try {
    return (await api<{ user: User }>("/auth/me")).user;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
}

export const useMe = () => useQuery({ queryKey: ME_KEY, queryFn: fetchMe, staleTime: Infinity });

/** Troca de usuário: apaga tudo que estava em cache antes de guardar a nova sessão. */
function replaceSession(user: User | null) {
  queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== ME_KEY[0] });
  queryClient.setQueryData(ME_KEY, user);
}

export const useLogin = () =>
  useMutation({
    mutationFn: (body: { email: string; password: string }) =>
      api<{ user: User }>("/auth/login", { method: "POST", body }),
    onSuccess: ({ user }) => replaceSession(user),
  });

export const useRegister = () =>
  useMutation({
    mutationFn: (body: { name: string; email: string; password: string }) =>
      api<{ user: User }>("/auth/register", { method: "POST", body }),
    onSuccess: ({ user }) => replaceSession(user),
  });

export const useLogout = () =>
  useMutation({
    mutationFn: () => api<void>("/auth/logout", { method: "POST" }),
    onSuccess: () => replaceSession(null),
  });
