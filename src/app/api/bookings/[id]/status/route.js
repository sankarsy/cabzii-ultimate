import { sessionTokenFromRequest } from "../../../../../lib/backendProxy";

const BACKEND_URL = process.env.BACKEND_URL || process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";

export async function PATCH(req, { params }) {
  const payload = await req.json();
  const token = sessionTokenFromRequest(req);
  const response = await fetch(`${BACKEND_URL}/api/v1/bookings/${params.id}/status`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { authorization: `Bearer ${token}` } : {})
    },
    body: JSON.stringify(payload)
  });
  const data = await response.json();
  return Response.json(data, { status: response.status });
}
