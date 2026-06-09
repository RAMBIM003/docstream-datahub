import React, { useState } from "react";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function authHeaders() {
  return {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${localStorage.getItem("docstream_token")}`,
  };
}

export default function Profile({ user, onUpdate, onLogout }) {
  const [tab,      setTab]      = useState("profile");
  const [form,     setForm]     = useState({ name: user?.name || "", email: user?.email || "" });
  const [pwdForm,  setPwdForm]  = useState({ current: "", newPwd: "", confirm: "" });
  const [loading,  setLoading]  = useState(false);
  const [success,  setSuccess]  = useState(null);
  const [error,    setError]    = useState(null);

  const set    = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const setPwd = (k, v) => setPwdForm(f => ({ ...f, [k]: v }));

  async function handleUpdateProfile() {
    setLoading(true); setError(null); setSuccess(null);
    try {
      const res  = await fetch(`${BASE_URL}/api/auth/profile`, {
        method: "PUT", headers: authHeaders(),
        body: JSON.stringify({ name: form.name }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      onUpdate({ ...user, name: form.name });
      setSuccess("Profile updated successfully!");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleChangePassword() {
    setError(null); setSuccess(null);
    if (pwdForm.newPwd !== pwdForm.confirm)
      return setError("New passwords do not match.");
    if (pwdForm.newPwd.length < 6)
      return setError("Password must be at least 6 characters.");

    setLoading(true);
    try {
      const res  = await fetch(`${BASE_URL}/api/auth/password`, {
        method: "PUT", headers: authHeaders(),
        body: JSON.stringify({ currentPassword: pwdForm.current, newPassword: pwdForm.newPwd }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setSuccess("Password changed successfully!");
      setPwdForm({ current: "", newPwd: "", confirm: "" });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const initials = user?.name?.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2) || "U";

  return (
    <div style={{ padding: 28, fontFamily: "Inter, sans-serif", maxWidth: 700 }}>
      <h1 style={{ fontSize: 26, fontWeight: 700, color: "var(--text-primary)", marginBottom: 4 }}>Profile</h1>
      <p style={{ color: "var(--text-secondary)", fontSize: 14, marginBottom: 28 }}>Manage your personal information and security.</p>

      {/* Avatar card */}
      <div style={{ background: "var(--card-bg)", borderRadius: 12, border: "1px solid var(--border)", padding: 24, marginBottom: 20, display: "flex", alignItems: "center", gap: 20 }}>
        <div style={{ width: 72, height: 72, background: "#00C9A7", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 26, fontWeight: 700, flexShrink: 0 }}>
          {initials}
        </div>
        <div>
          <div style={{ fontSize: 20, fontWeight: 700, color: "var(--text-primary)", marginBottom: 2 }}>{user?.name}</div>
          <div style={{ fontSize: 14, color: "var(--text-secondary)" }}>{user?.email}</div>
          <div style={{ marginTop: 8, display: "flex", gap: 8 }}>
            <span style={{ background: "#F0FDF9", color: "#00A88C", border: "1px solid #A7F3D0", borderRadius: 20, padding: "2px 12px", fontSize: 12, fontWeight: 500 }}>
              Active account
            </span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 4, marginBottom: 20, background: "var(--bg-secondary)", padding: 4, borderRadius: 10, width: "fit-content" }}>
        {[{ key: "profile", label: "Edit profile" }, { key: "security", label: "Security" }].map(t => (
          <button key={t.key} onClick={() => { setTab(t.key); setError(null); setSuccess(null); }} style={{
            padding: "7px 18px", borderRadius: 8, border: "none", cursor: "pointer", fontSize: 13, fontWeight: 500,
            background: tab === t.key ? "var(--card-bg)" : "transparent",
            color:      tab === t.key ? "var(--text-primary)" : "var(--text-secondary)",
            boxShadow:  tab === t.key ? "0 1px 3px rgba(0,0,0,0.1)" : "none",
          }}>{t.label}</button>
        ))}
      </div>

      {/* Alerts */}
      {error   && <div style={{ background: "#FEF2F2", border: "1px solid #FECACA", borderRadius: 8, padding: "10px 14px", fontSize: 13, color: "#DC2626", marginBottom: 16 }}>{error}</div>}
      {success && <div style={{ background: "#F0FDF9", border: "1px solid #A7F3D0", borderRadius: 8, padding: "10px 14px", fontSize: 13, color: "#00A88C", marginBottom: 16 }}>{success}</div>}

      {tab === "profile" ? (
        <div style={{ background: "var(--card-bg)", borderRadius: 12, border: "1px solid var(--border)", padding: 24 }}>
          <h2 style={{ fontSize: 14, fontWeight: 600, color: "var(--text-primary)", marginBottom: 20 }}>Personal information</h2>
          <label style={lbl}>Full name</label>
          <input value={form.name} onChange={e => set("name", e.target.value)} style={inp} />
          <label style={{ ...lbl, marginTop: 14 }}>Email address</label>
          <input value={form.email} disabled style={{ ...inp, opacity: 0.6, cursor: "not-allowed" }} />
          <div style={{ fontSize: 11, color: "var(--text-secondary)", marginTop: 4, marginBottom: 20 }}>Email cannot be changed.</div>
          <button onClick={handleUpdateProfile} disabled={loading} style={primaryBtn}>
            {loading ? "Saving..." : "Save changes"}
          </button>
        </div>
      ) : (
        <div style={{ background: "var(--card-bg)", borderRadius: 12, border: "1px solid var(--border)", padding: 24 }}>
          <h2 style={{ fontSize: 14, fontWeight: 600, color: "var(--text-primary)", marginBottom: 20 }}>Change password</h2>
          <label style={lbl}>Current password</label>
          <input type="password" placeholder="••••••••" value={pwdForm.current} onChange={e => setPwd("current", e.target.value)} style={inp} />
          <label style={{ ...lbl, marginTop: 14 }}>New password</label>
          <input type="password" placeholder="Min. 6 characters" value={pwdForm.newPwd} onChange={e => setPwd("newPwd", e.target.value)} style={inp} />
          <label style={{ ...lbl, marginTop: 14 }}>Confirm new password</label>
          <input type="password" placeholder="Repeat new password" value={pwdForm.confirm} onChange={e => setPwd("confirm", e.target.value)} style={{ ...inp, marginBottom: 20 }} />
          <button onClick={handleChangePassword} disabled={loading} style={primaryBtn}>
            {loading ? "Updating..." : "Update password"}
          </button>

          <div style={{ marginTop: 32, paddingTop: 20, borderTop: "1px solid var(--border)" }}>
            <h3 style={{ fontSize: 13, fontWeight: 600, color: "#DC2626", marginBottom: 8 }}>Danger zone</h3>
            <button onClick={onLogout} style={{ height: 38, background: "#FEF2F2", color: "#DC2626", border: "1px solid #FECACA", borderRadius: 8, padding: "0 18px", fontSize: 13, fontWeight: 500, cursor: "pointer" }}>
              Sign out of DocStream
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const lbl = { display: "block", fontSize: 13, fontWeight: 500, color: "var(--text-secondary)", marginBottom: 6 };
const inp = { width: "100%", height: 40, border: "1px solid var(--border)", borderRadius: 8, padding: "0 12px", fontSize: 13, outline: "none", background: "var(--bg-secondary)", color: "var(--text-primary)", marginBottom: 4 };
const primaryBtn = { height: 40, background: "#00C9A7", color: "#fff", border: "none", borderRadius: 8, padding: "0 24px", fontSize: 14, fontWeight: 600, cursor: "pointer" };
