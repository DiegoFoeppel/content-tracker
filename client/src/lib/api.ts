export type FieldErrors = Record<string, string[] | undefined>;

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly fieldErrors: FieldErrors = {},
  ) {
    super(message);
  }
}

type ErrorBody = { message?: string; fieldErrors?: FieldErrors };

type RequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  signal?: AbortSignal;
};

const OFFLINE_MESSAGE = "Não foi possível falar com o servidor. Verifique se a API está rodando.";

/** Chamada à API. O cookie de sessão vai junto porque a origem é a mesma. */
export async function api<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, signal } = options;

  const response = await fetch(`/api${path}`, {
    method,
    signal,
    headers: body === undefined ? undefined : { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  }).catch((error: unknown) => {
    if (signal?.aborted) throw error;
    throw new ApiError(0, OFFLINE_MESSAGE);
  });

  if (response.status === 204) return undefined as T;

  const data: unknown = await response.json().catch(() => null);

  if (!response.ok || data === null) {
    const error = (data ?? {}) as ErrorBody;
    throw new ApiError(response.status, error.message ?? OFFLINE_MESSAGE, error.fieldErrors);
  }

  return data as T;
}
