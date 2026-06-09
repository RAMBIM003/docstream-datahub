import { getToken } from "./auth";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function authHeaders() {
  return {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${getToken()}`,
  };
}

export async function fetchTables() {
  const res  = await fetch(`${BASE_URL}/api/tables`, { headers: authHeaders() });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to fetch tables");
  return data.tables;
}

export async function fetchStats() {
  const res  = await fetch(`${BASE_URL}/api/stats`, { headers: authHeaders() });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to fetch stats");
  return data.stats;
}

export async function generateReport({ tableName, limit, reportType }) {
  const res = await fetch(`${BASE_URL}/api/generate-report`, {
    method:  "POST",
    headers: authHeaders(),
    body:    JSON.stringify({ tableName, limit, reportType }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to generate report");
  return data;
}

export async function fetchCatalog() {
  const res  = await fetch(`${BASE_URL}/api/catalog`, { headers: authHeaders() });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to fetch catalog");
  return data;
}

export async function fetchTableDetail(schema, table) {
  const res  = await fetch(`${BASE_URL}/api/catalog/${schema}/${table}`, { headers: authHeaders() });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to fetch table detail");
  return data;
}

export async function fetchLineageTables() {
  const res  = await fetch(`${BASE_URL}/api/lineage/tables/all`, { headers: authHeaders() });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to fetch tables");
  return data.tables;
}

export async function fetchLineage(schema, table) {
  const res  = await fetch(`${BASE_URL}/api/lineage/${schema}/${table}`, { headers: authHeaders() });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to fetch lineage");
  return data;
}
