import { AI_SEO_TASKS, runAiSeoTask } from "../../../../lib/aiSeo";
import { backendUrl } from "../../../../lib/backendProxy";

export const runtime = "nodejs";
export const maxDuration = 120;

const MAX_BODY_BYTES = 32 * 1024;
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX = 30;
const hits = new Map();

function readToken(req) {
  const auth = req.headers.get("authorization") || "";
  if (auth.startsWith("Bearer ") && auth.length > 20) return auth.slice(7).trim();
  const cookie = req.headers.get("cookie") || "";
  const match = cookie.match(/(?:^|;\s*)cabzii_token=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : "";
}

function rateLimited(userId) {
  const now = Date.now();
  const recent = (hits.get(userId) || []).filter((at) => now - at < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX) {
    hits.set(userId, recent);
    return true;
  }
  recent.push(now);
  hits.set(userId, recent);
  return false;
}

async function assertAdmin(req) {
  const token = readToken(req);
  if (!token) {
    return { ok: false, status: 401, message: "Admin authentication required" };
  }

  let response;
  try {
    response = await fetch(backendUrl("/auth/me"), {
      headers: { authorization: `Bearer ${token}` },
      cache: "no-store"
    });
  } catch {
    return { ok: false, status: 401, message: "Admin authentication required" };
  }

  if (response.status === 401 || response.status === 403) {
    return { ok: false, status: 401, message: "Admin authentication required" };
  }
  if (!response.ok) {
    return { ok: false, status: 401, message: "Admin authentication required" };
  }

  const payload = await response.json().catch(() => ({}));
  const user = payload?.data || payload?.user || {};
  const role = user.role || "";
  if (role !== "super_admin" && role !== "vendor_admin") {
    return { ok: false, status: 403, message: "Admin access required" };
  }

  const userId = String(user._id || user.id || user.mobileNumber || token.slice(-12));
  if (rateLimited(userId)) {
    return { ok: false, status: 429, message: "Too many AI requests. Please try again later." };
  }

  return { ok: true, user };
}

export async function POST(req, { params }) {
  try {
    const auth = await assertAdmin(req);
    if (!auth.ok) {
      return Response.json({ success: false, message: auth.message }, { status: auth.status });
    }

    const raw = await req.text();
    if (raw.length > MAX_BODY_BYTES) {
      return Response.json({ success: false, message: "Request body is too large." }, { status: 413 });
    }

    let body = {};
    if (raw) {
      try {
        body = JSON.parse(raw);
      } catch {
        return Response.json({ success: false, message: "Invalid JSON body." }, { status: 400 });
      }
    }

    const task = String(params?.task || "").trim();
    if (!AI_SEO_TASKS.includes(task)) {
      return Response.json(
        { success: false, message: `Unknown task. Allowed: ${AI_SEO_TASKS.join(", ")}` },
        { status: 400 }
      );
    }

    const data = await runAiSeoTask(task, body || {});

    return Response.json({
      success: true,
      task,
      data,
      openaiConfigured: Boolean(process.env.OPENAI_API_KEY?.trim())
    });
  } catch (error) {
    return Response.json(
      {
        success: false,
        message: error?.message || "AI SEO generation failed",
        openaiConfigured: Boolean(process.env.OPENAI_API_KEY?.trim())
      },
      { status: 500 }
    );
  }
}

export async function GET(req) {
  const auth = await assertAdmin(req);
  if (!auth.ok) {
    return Response.json({ success: false, message: auth.message }, { status: auth.status });
  }
  return Response.json({
    success: true,
    tasks: AI_SEO_TASKS,
    openaiConfigured: Boolean(process.env.OPENAI_API_KEY?.trim()),
    model: process.env.OPENAI_SEO_MODEL || "gpt-4o-mini"
  });
}
