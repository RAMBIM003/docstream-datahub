const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export function getToken() {
  return localStorage.getItem('docstream_token');
}

export function getUser() {
  const u = localStorage.getItem('docstream_user');
  return u ? JSON.parse(u) : null;
}

export function saveAuth(token, user) {
  localStorage.setItem('docstream_token', token);
  localStorage.setItem('docstream_user', JSON.stringify(user));
}

export function clearAuth() {
  localStorage.removeItem('docstream_token');
  localStorage.removeItem('docstream_user');
}

export function isLoggedIn() {
  return !!getToken();
}

export async function login(email, password) {
  const res  = await fetch(`${BASE_URL}/api/auth/login`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  saveAuth(data.token, data.user);
  return data.user;
}

export async function register(name, email, password) {
  const res  = await fetch(`${BASE_URL}/api/auth/register`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify({ name, email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  saveAuth(data.token, data.user);
  return data.user;
}

export function loginWithGoogle() {
  window.location.href = `${BASE_URL}/api/auth/google`;
}
