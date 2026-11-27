import { toUserErrorMessage } from "@/lib/errors";

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); this.name = "ApiError"; }
}

let csrf: { headerName: string; token: string } | undefined;
async function csrfToken() {
  try {
    const response = await fetch("/api/portal-auth/auth/csrf", { credentials: "include", cache: "no-store" });
    if (!response.ok) throw new ApiError(response.status, toUserErrorMessage(undefined, response.status));
    const result = await response.json() as { headerName: string; token: string };
    if (!result.headerName || !result.token) throw new ApiError(502, "Não foi possível preparar o formulário. Atualize a página e tente novamente.");
    csrf = result;
    return result;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(0, toUserErrorMessage(error));
  }
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const headers = new Headers({ accept: "application/json" });
  if (body !== undefined) headers.set("content-type", "application/json");
  if (!["GET", "HEAD"].includes(method)) {
    const token = await csrfToken();
    headers.set(token.headerName, token.token);
  }
  try {
    const response = await fetch(`/api/portal-auth${path}`, {
      method, headers, credentials: "include", cache: "no-store",
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    if (response.status === 204) return undefined as T;
    const type = response.headers.get("content-type") ?? "";
    const payload = type.includes("application/json") ? await response.json() : await response.arrayBuffer();
    if (!response.ok) {
      const detail = typeof payload?.message === "string" ? payload.message : typeof payload?.error === "string" ? payload.error : "";
      throw new ApiError(response.status, toUserErrorMessage(detail, response.status));
    }
    return payload as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(0, toUserErrorMessage(error));
  }
}

export const api = {
  get: <T>(path: string) => request<T>("GET", path),
  post: <T>(path: string, body?: unknown) => request<T>("POST", path, body),
  put: <T>(path: string, body?: unknown) => request<T>("PUT", path, body),
  patch: <T>(path: string, body?: unknown) => request<T>("PATCH", path, body),
  delete: <T>(path: string) => request<T>("DELETE", path),
  invalidateCsrf: () => { csrf = undefined; },
};
