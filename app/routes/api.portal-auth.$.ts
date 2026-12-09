import type { ActionFunctionArgs, LoaderFunctionArgs } from "react-router";

const allowedPaths = [
  /^\/auth\/(?:me|csrf|login|logout|register\/(?:student|recruiter))$/,
  /^\/public\/recruiters\/\d+$/,
  /^\/catalogs\/(?:OPPORTUNITY_MODALITY|RECRUITER_TYPE)(?:\/[A-Z][A-Z0-9_]*)?$/,
  /^\/admin\/(?:opportunities(?:\/\d+\/moderation(?:\/close)?)?|users(?:\/\d+\/suspension)?|recruiters(?:\/pending|\/\d+\/authorization))$/,
  /^\/opportunities(?:\/\d+(?:\/applications)?)?$/,
  /^\/students\/\d+\/(?:notifications(?:\/(?:unread-count|read-all|\d+\/read))?|profile|resume|applications(?:\/\d+(?:\/(?:cancel|selection))?)?|following(?:\/\d+)?)$/,
  /^\/recruiters\/\d+\/profile$/,
  /^\/recruiters\/\d+\/opportunities(?:\/\d+(?:\/(?:applications(?:\/\d+(?:\/(?:candidate|status-history))?)?|selection(?:\/(?:preview|confirm|registrations\/close))?|publish|close))?)?$/,
];
const csrfHeader = "x-xsrf-token";

function backendBase() {
  const base = new URL(process.env.PORTAL_BACKEND_URL || "http://localhost:8080");
  if (!["http:", "https:"].includes(base.protocol) || base.username || base.password) {
    throw new Response("Backend URL configuration is invalid", { status: 500 });
  }
  return base;
}

function cookies(request: Request) {
  return (request.headers.get("cookie") ?? "")
    .split(";")
    .map((part) => part.trim())
    .filter((part) => /^(?:access_token|XSRF-TOKEN)=/.test(part))
    .join("; ");
}

async function proxy(request: Request, params: Record<string, string | undefined>) {
  const raw = params["*"] ?? "";
  const path = raw;
  const query = new URL(request.url).search;
  if (!allowedPaths.some((allowed) => allowed.test(`/${path}`))) return Response.json({ message: "Endpoint não permitido." }, { status: 404 });
  const method = request.method.toUpperCase();
  if (!["GET", "POST", "PUT", "PATCH", "DELETE"].includes(method)) {
    return Response.json({ message: "Método não permitido." }, { status: 405 });
  }
  if (method !== "GET" && method !== "DELETE") {
    if (!request.headers.get("content-type")?.startsWith("application/json")) {
      return Response.json({ message: "Content-Type inválido." }, { status: 415 });
    }
    const body = await request.clone().text();
    if (body.length > 1_000_000) return Response.json({ message: "Corpo muito grande." }, { status: 413 });
  }
  if (method !== "GET") {
    const origin = request.headers.get("origin");
    if (origin && new URL(origin).origin !== new URL(request.url).origin) {
      return Response.json({ message: "Origem inválida." }, { status: 403 });
    }
    const csrfCookie = cookies(request).match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/)?.[1];
    if (!request.headers.get(csrfHeader) || !csrfCookie) {
      return Response.json({ message: "Sua solicitação expirou ou não pôde ser validada. Atualize a página e tente novamente." }, { status: 403 });
    }
  }

  const upstream = new URL(`/api/${path}${query}`, backendBase());
  const headers = new Headers({ accept: request.headers.get("accept") ?? "application/json" });
  const cookie = cookies(request);
  if (cookie) headers.set("cookie", cookie);
  const token = request.headers.get(csrfHeader);
  if (token) headers.set(csrfHeader, token);
  if (request.headers.get("content-type")) headers.set("content-type", request.headers.get("content-type")!);

  let upstreamResponse: Response;
  try {
    upstreamResponse = await fetch(upstream, {
      method,
      headers,
      ...(method === "GET" || method === "DELETE" ? {} : { body: await request.text() }),
      redirect: "manual",
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    return Response.json({ message: "Não foi possível concluir agora. Tente novamente em instantes." }, { status: 502 });
  }
  const responseHeaders = new Headers();
  for (const name of ["content-type", "cache-control", "content-disposition"]) {
    const value = upstreamResponse.headers.get(name);
    if (value) responseHeaders.set(name, value);
  }
  for (const value of upstreamResponse.headers.getSetCookie?.() ?? []) {
    responseHeaders.append("set-cookie", value.replace(/;\s*path=\/api\/auth(?=;|$)/i, "; Path=/api/portal-auth"));
  }
  return new Response(upstreamResponse.body, { status: upstreamResponse.status, headers: responseHeaders });
}

export function loader({ request, params }: LoaderFunctionArgs) {
  return proxy(request, params);
}

export function action({ request, params }: ActionFunctionArgs) {
  return proxy(request, params);
}
