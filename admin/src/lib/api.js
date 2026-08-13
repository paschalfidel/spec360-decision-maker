/**
 * api.js
 * All admin API calls live here.
 *
 * In development: VITE_API_URL is empty, so BASE = ""
 *   → fetch("/api/...") goes through the Vite proxy to localhost:5001
 *
 * In production: VITE_API_URL = "https://your-backend.onrender.com"
 *   → fetch("https://your-backend.onrender.com/api/...")
 */

const BASE      = import.meta.env.VITE_API_URL ?? "";
const getToken  = () => sessionStorage.getItem("adminToken") ?? "";

const authHeaders = () => ({
  "Content-Type": "application/json",
  Authorization:  `Bearer ${getToken()}`,
});

const handle = async (res) => {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Server error (${res.status})`);
  return data;
};

// ── Auth ──────────────────────────────────────────────────────────────────
export const login = (password) =>
  fetch(`${BASE}/api/admin/login`, {
    method:  "POST",
    headers: { "Content-Type": "application/json" },
    body:    JSON.stringify({ password }),
  }).then(handle);

// ── Stats ─────────────────────────────────────────────────────────────────
export const fetchStats = () =>
  fetch(`${BASE}/api/admin/stats`, {
    headers: authHeaders(),
  }).then(handle);

// ── Phones ────────────────────────────────────────────────────────────────
export const fetchPhones = (params = {}) => {
  const clean = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== "" && v !== null && v !== undefined)
  );
  const qs = new URLSearchParams(clean).toString();
  return fetch(`${BASE}/api/admin/phones${qs ? `?${qs}` : ""}`, {
    headers: authHeaders(),
  }).then(handle);
};

export const createPhone = (body) =>
  fetch(`${BASE}/api/admin/phones`, {
    method:  "POST",
    headers: authHeaders(),
    body:    JSON.stringify(body),
  }).then(handle);

export const updatePhone = (id, body) =>
  fetch(`${BASE}/api/admin/phones/${id}`, {
    method:  "PUT",
    headers: authHeaders(),
    body:    JSON.stringify(body),
  }).then(handle);

export const patchPhone = (id, body) =>
  fetch(`${BASE}/api/admin/phones/${id}`, {
    method:  "PATCH",
    headers: authHeaders(),
    body:    JSON.stringify(body),
  }).then(handle);

export const togglePhone = (id) =>
  fetch(`${BASE}/api/admin/phones/${id}/toggle`, {
    method:  "PATCH",
    headers: authHeaders(),
  }).then(handle);

export const deletePhone = (id) =>
  fetch(`${BASE}/api/admin/phones/${id}`, {
    method:  "DELETE",
    headers: authHeaders(),
  }).then(handle);