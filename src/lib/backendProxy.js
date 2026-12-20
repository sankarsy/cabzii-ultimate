const BACKEND_URL = (
  process.env.BACKEND_URL ||
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  "http://localhost:8000"
)
  .trim()
  .replace(/\/+$/, "");

export function backendUrl(path, searchParams) {
  const qs = searchParams?.toString();
  const base = `${BACKEND_URL}/api/v1${path}`;
  return qs ? `${base}?${qs}` : base;
}

async function parseResponseBody(response) {
  const text = await response.text();
  if (!text) return { success: response.ok, message: response.ok ? "OK" : "Empty response" };
  try {
    return JSON.parse(text);
  } catch {
    return { success: false, message: text.slice(0, 200) || "Invalid response from server" };
  }
}

export function sessionTokenFromRequest(req) {
  const cookie = req.headers.get("cookie") || "";
  const match = cookie.match(/(?:^|;\s*)cabzii_token=([^;]+)/);
  if (match) return decodeURIComponent(match[1]);
  const authHeader = req.headers.get("authorization") || "";
  if (authHeader.startsWith("Bearer ") && authHeader.length > 20 && !authHeader.includes("session")) {
    return authHeader.slice(7).trim();
  }
  return "";
}

export async function proxyRequest(req, path, options = {}) {
  const token = sessionTokenFromRequest(req);
  const url = options.url || backendUrl(path, req.nextUrl?.searchParams);
  const method = options.method || req.method;
  const headers = {
    ...(token ? { authorization: `Bearer ${token}` } : {}),
    ...options.headers
  };
  if (options.body) headers["Content-Type"] = "application/json";
  const forwarded = req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "";
  if (forwarded) headers["x-forwarded-for"] = forwarded;

  try {
    const response = await fetch(url, {
      method,
      headers,
      ...(options.body ? { body: options.body } : {}),
      cache: "no-store"
    });
    const data = await parseResponseBody(response);
    return Response.json(data, { status: response.status });
  } catch (error) {
    const message =
      error?.cause?.code === "ECONNREFUSED" || error?.code === "ECONNREFUSED"
        ? "Backend server is not running. Start cabzii-ultimate-backend on port 8000."
        : "Could not reach backend server. Check BACKEND_URL in .env.local.";

    return Response.json({ success: false, message, data: [] }, { status: 503 });
  }
}
