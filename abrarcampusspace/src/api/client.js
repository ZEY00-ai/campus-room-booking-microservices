const API = import.meta.env.VITE_API_URL ?? "http://localhost:8080";

export async function request(path, { method = "GET", body, token } = {}) {
  const res = await fetch(`${API}/api${path}`, {
    method,
    headers: {
      Accept: "application/json",
      ...(body && { "Content-Type": "application/json" }),
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  });
  const data = await res.json().catch(() => null);

  if (res.ok) return data;

  if (res.status === 401 && !path.startsWith("/auth/"))
    window.dispatchEvent(new Event("session-expired"));

  const detail = Array.isArray(data?.detail)
    ? data.detail[0]?.msg
    : data?.detail;
  const error = new Error(
    data?.message ?? detail ?? `Server bermasalah (${res.status}).`,
  );

  error.status = res.status;
  error.remaining = res.headers.get("X-RateLimit-Remaining");
  error.retryAfter = Number(res.headers.get("Retry-After"));
  error.errors = data?.errors;

  throw error;
}