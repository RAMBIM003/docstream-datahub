import React, { useEffect } from 'react';
import { saveAuth } from '../services/auth';

export default function AuthCallback({ onLogin }) {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token  = params.get('token');

    if (token) {
      // Decode user from JWT payload (middle part)
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        const user    = { id: payload.id, name: payload.name, email: payload.email };
        saveAuth(token, user);
        onLogin(user);
      } catch {
        window.location.href = '/login?error=invalid_token';
      }
    } else {
      window.location.href = '/login?error=no_token';
    }
  }, []);

  return (
    <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center', fontFamily: 'Inter, sans-serif' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 32, marginBottom: 12 }}>⏳</div>
        <div style={{ fontSize: 15, color: '#6b7280' }}>Completing sign in…</div>
      </div>
    </div>
  );
}
