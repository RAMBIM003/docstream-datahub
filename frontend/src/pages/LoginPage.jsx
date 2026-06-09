import React, { useState } from 'react';
import { login, loginWithGoogle } from '../services/auth';

export default function LoginPage({ onLogin, goToRegister }) {
  const [form,    setForm]    = useState({ email: '', password: '' });
  const [error,   setError]   = useState(null);
  const [loading, setLoading] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  async function handleLogin() {
    setLoading(true); setError(null);
    try {
      const user = await login(form.email, form.password);
      onLogin(user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ display: 'flex', height: '100vh', fontFamily: 'Inter, sans-serif', background: '#F0F4F8' }}>

      {/* Left — full bleed HD photo */}
      <div style={{
        flex: 1, position: 'relative',
        backgroundImage: 'url(https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1600&q=90)',
        backgroundSize: 'cover', backgroundPosition: 'center',
        display: 'flex', alignItems: 'flex-end', padding: 40,
      }}>
        {/* Dark overlay */}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.2) 60%, transparent 100%)' }} />
        <div style={{ position: 'relative', zIndex: 1, color: '#fff' }}>
          <div style={{ fontSize: 28, fontWeight: 700, marginBottom: 8 }}>DocStream</div>
          <div style={{ fontSize: 14, opacity: 0.85, maxWidth: 340, lineHeight: 1.6 }}>
            Generate professional PDF reports from your database — instantly.
          </div>
        </div>
      </div>

      {/* Right — form */}
      <div style={{ width: 480, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '48px 56px', background: '#fff' }}>
        <div style={{ marginBottom: 32 }}>
          <h1 style={{ fontSize: 24, fontWeight: 600, marginBottom: 6, color: '#111827' }}>Sign In</h1>
          <p style={{ fontSize: 14, color: '#6B7280' }}>Enter your credentials to continue</p>
        </div>

        {error && (
          <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: '#DC2626', marginBottom: 16 }}>
            {error}
          </div>
        )}

        <label style={lbl}>Email</label>
        <input
          type="email" placeholder="you@example.com"
          value={form.email} onChange={e => set('email', e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleLogin()}
          style={inp}
        />

        <label style={{ ...lbl, marginTop: 14 }}>Password</label>
        <input
          type="password" placeholder="••••••••"
          value={form.password} onChange={e => set('password', e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleLogin()}
          style={inp}
        />

        <button onClick={handleLogin} disabled={loading} style={primaryBtn}>
          {loading ? 'Signing in…' : 'Sign In'}
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '16px 0' }}>
          <div style={{ flex: 1, height: 1, background: '#E5E7EB' }} />
          <span style={{ fontSize: 12, color: '#9CA3AF' }}>OR</span>
          <div style={{ flex: 1, height: 1, background: '#E5E7EB' }} />
        </div>

        <button onClick={loginWithGoogle} style={googleBtn}>
          <svg width="18" height="18" viewBox="0 0 18 18" style={{ marginRight: 8 }}>
            <path fill="#4285F4" d="M16.51 8H8.98v3h4.3c-.18 1-.74 1.48-1.6 2.04v2.01h2.6a7.8 7.8 0 002.38-5.88c0-.57-.05-.66-.15-1.18z"/>
            <path fill="#34A853" d="M8.98 17c2.16 0 3.97-.72 5.3-1.94l-2.6-2a4.8 4.8 0 01-7.18-2.54H1.83v2.07A8 8 0 008.98 17z"/>
            <path fill="#FBBC05" d="M4.5 10.52a4.8 4.8 0 010-3.04V5.41H1.83a8 8 0 000 7.18l2.67-2.07z"/>
            <path fill="#EA4335" d="M8.98 4.18c1.17 0 2.23.4 3.06 1.2l2.3-2.3A8 8 0 001.83 5.4L4.5 7.49a4.77 4.77 0 014.48-3.31z"/>
          </svg>
          Continue with Google
        </button>

        <p style={{ fontSize: 13, color: '#6B7280', textAlign: 'center', marginTop: 24 }}>
          Don't have an account?{' '}
          <span onClick={goToRegister} style={{ color: '#00C9A7', cursor: 'pointer', fontWeight: 500 }}>Sign Up</span>
        </p>

        <p style={{ fontSize: 11, color: '#9CA3AF', textAlign: 'center', marginTop: 16 }}>
          🔒 Your data is encrypted and secure
        </p>
      </div>
    </div>
  );
}

const lbl        = { display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 };
const inp        = { width: '100%', height: 42, border: '1px solid #D1D5DB', borderRadius: 8, padding: '0 14px', fontSize: 14, outline: 'none', marginBottom: 4, color: '#1a1a1a', background: '#F9FAFB' };
const primaryBtn = { width: '100%', height: 44, marginTop: 20, background: '#00C9A7', color: '#fff', border: 'none', borderRadius: 8, fontSize: 15, fontWeight: 500, cursor: 'pointer' };
const googleBtn  = { width: '100%', height: 44, background: '#fff', color: '#374151', border: '1px solid #D1D5DB', borderRadius: 8, fontSize: 14, fontWeight: 500, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' };
