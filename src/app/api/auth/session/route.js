import { NextResponse } from "next/server";
import { backendUrl } from "../../../../lib/backendProxy";

const COOKIE_NAME = "cabzii_token";
const MAX_AGE = 24 * 60 * 60;

export async function POST(req) {
  const { token } = await req.json();
  if (!token) {
    return NextResponse.json({ success: false, message: "Token required" }, { status: 400 });
  }

  let me;
  try {
    me = await fetch(backendUrl("/auth/me"), {
      headers: { authorization: `Bearer ${token}` },
      cache: "no-store"
    });
  } catch {
    return NextResponse.json({ success: false, message: "Could not verify session." }, { status: 503 });
  }

  if (!me.ok) {
    return NextResponse.json({ success: false, message: "Invalid session." }, { status: 401 });
  }

  const res = NextResponse.json({ success: true });
  res.cookies.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ success: true });
  res.cookies.set(COOKIE_NAME, "", { httpOnly: true, path: "/", maxAge: 0 });
  return res;
}
