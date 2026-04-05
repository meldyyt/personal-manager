const BASE = import.meta.env.VITE_API_URL || "";

function getToken() {
  return sessionStorage.getItem("pm_token");
}

export function setToken(token) {
  if (token) sessionStorage.setItem("pm_token", token);
  else sessionStorage.removeItem("pm_token");
}

export async function api(path, options = {}) {
  const headers = { "Content-Type": "application/json", ...options.headers };
  const t = getToken();
  if (t) headers.Authorization = `Bearer ${t}`;
  const res = await fetch(`${BASE}${path}`, { ...options, headers });
  if (res.status === 204) return null;
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    const msg = data?.error || res.statusText;
    throw new Error(msg);
  }
  return data;
}
