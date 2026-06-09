import React, { useState, useEffect } from "react";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function authHeaders() {
  return {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${localStorage.getItem("docstream_token")}`,
  };
}

const DB_TYPES = ["postgresql", "mysql", "mssql", "sqlite"];

function AddConnectionModal({ onClose, onSaved }) {
  const [form, setForm] = useState({ name: "", host: "localhost", port: "5432", database: "", username: "postgres", password: "", db_type: "postgresql" });
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  async function handleSave() {
    setLoading(true); setError(null);
    try {
      const res  = await fetch(`${BASE_URL}/api/connections`, {
        method: "POST", headers: authHeaders(), body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      onSaved(data.connection);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.3)", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ background: "#fff", borderRadius: 16, padding: 32, width: 480, boxShadow: "0 20px 60px rgba(0,0,0,0.15)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: "#111827" }}>Add database connection</h2>
          <button onClick={onClose} style={{ background: "none", border: "none", fontSize: 22, cursor: "pointer", color: "#6B7280" }}>×</button>
        </div>

        {error && <div style={{ background: "#FEF2F2", border: "1px solid #FECACA", borderRadius: 8, padding: "10px 14px", fontSize: 13, color: "#DC2626", marginBottom: 16 }}>{error}</div>}

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          <div style={{ gridColumn: "1 / -1" }}>
            <label style={lbl}>Connection name</label>
            <input placeholder="e.g. Production DB" value={form.name} onChange={e => set("name", e.target.value)} style={inp} />
          </div>
          <div>
            <label style={lbl}>Database type</label>
            <select value={form.db_type} onChange={e => set("db_type", e.target.value)} style={inp}>
              {DB_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label style={lbl}>Port</label>
            <input placeholder="5432" value={form.port} onChange={e => set("port", e.target.value)} style={inp} />
          </div>
          <div style={{ gridColumn: "1 / -1" }}>
            <label style={lbl}>Host</label>
            <input placeholder="localhost or IP address" value={form.host} onChange={e => set("host", e.target.value)} style={inp} />
          </div>
          <div>
            <label style={lbl}>Database name</label>
            <input placeholder="my_database" value={form.database} onChange={e => set("database", e.target.value)} style={inp} />
          </div>
          <div>
            <label style={lbl}>Username</label>
            <input placeholder="postgres" value={form.username} onChange={e => set("username", e.target.value)} style={inp} />
          </div>
          <div style={{ gridColumn: "1 / -1" }}>
            <label style={lbl}>Password</label>
            <input type="password" placeholder="••••••••" value={form.password} onChange={e => set("password", e.target.value)} style={inp} />
          </div>
        </div>

        <div style={{ display: "flex", gap: 10, marginTop: 24 }}>
          <button onClick={onClose} style={{ flex: 1, height: 40, background: "#F3F4F6", color: "#374151", border: "none", borderRadius: 8, fontSize: 14, fontWeight: 500, cursor: "pointer" }}>
            Cancel
          </button>
          <button onClick={handleSave} disabled={loading} style={{ flex: 1, height: 40, background: "#00C9A7", color: "#fff", border: "none", borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
            {loading ? "Saving..." : "Save connection"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Settings({ user }) {
  const [connections, setConnections] = useState([]);
  const [showModal,   setShowModal]   = useState(false);
  const [testing,     setTesting]     = useState(null);
  const [testResult,  setTestResult]  = useState({});

  useEffect(() => {
    fetch(`${BASE_URL}/api/connections`, { headers: authHeaders() })
      .then(r => r.json())
      .then(d => setConnections(d.connections || []))
      .catch(() => setConnections([]));
  }, []);

  async function handleTest(id) {
    setTesting(id);
    setTestResult(r => ({ ...r, [id]: null }));
    try {
      const res  = await fetch(`${BASE_URL}/api/connections/${id}/test`, { method: "POST", headers: authHeaders() });
      const data = await res.json();
      setTestResult(r => ({ ...r, [id]: data }));
    } catch {
      setTestResult(r => ({ ...r, [id]: { success: false, message: "Network error" } }));
    } finally {
      setTesting(null);
    }
  }

  async function handleDelete(id) {
    await fetch(`${BASE_URL}/api/connections/${id}`, { method: "DELETE", headers: authHeaders() });
    setConnections(c => c.filter(x => x.id !== id));
  }

  function handleSaved(conn) {
    setConnections(c => [conn, ...c]);
  }

  const DB_ICONS = { postgresql: "🐘", mysql: "🐬", mssql: "🪟", sqlite: "📦" };

  return (
    <div style={{ padding: 28, fontFamily: "Inter, sans-serif" }}>
      <h1 style={{ fontSize: 26, fontWeight: 700, color: "#111827", marginBottom: 4 }}>Settings</h1>
      <p style={{ color: "#6B7280", fontSize: 14, marginBottom: 28 }}>Manage your profile and database connections.</p>

      {/* Profile */}
      <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #E5E7EB", padding: 24, marginBottom: 20 }}>
        <h2 style={{ fontSize: 14, fontWeight: 600, color: "#111827", marginBottom: 16 }}>Profile</h2>
        <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
          <div style={{ width: 52, height: 52, background: "#00C9A7", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 20, fontWeight: 700, flexShrink: 0 }}>
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <div style={{ fontWeight: 600, fontSize: 15, color: "#111827" }}>{user?.name}</div>
            <div style={{ fontSize: 13, color: "#6B7280", marginTop: 2 }}>{user?.email}</div>
          </div>
        </div>
      </div>

      {/* Database connections */}
      <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #E5E7EB", overflow: "hidden" }}>
        <div style={{ padding: "16px 24px", borderBottom: "1px solid #E5E7EB", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <span style={{ fontSize: 14, fontWeight: 600, color: "#111827" }}>Database connections</span>
            <span style={{ marginLeft: 8, background: "#F3F4F6", color: "#6B7280", borderRadius: 20, padding: "2px 10px", fontSize: 11, fontWeight: 500 }}>
              {connections.length} saved
            </span>
          </div>
          <button
            onClick={() => setShowModal(true)}
            style={{ height: 36, background: "#00C9A7", color: "#fff", border: "none", borderRadius: 8, padding: "0 16px", fontSize: 13, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}
          >
            + Add connection
          </button>
        </div>

        {/* Default connection */}
        <div style={{ padding: "16px 24px", borderBottom: "1px solid #F3F4F6", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ width: 40, height: 40, background: "#F0FDF9", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>🐘</div>
            <div>
              <div style={{ fontWeight: 600, fontSize: 14, color: "#111827" }}>posts_db (default)</div>
              <div style={{ fontSize: 12, color: "#6B7280", marginTop: 2 }}>postgresql · localhost:5432</div>
            </div>
          </div>
          <span style={{ background: "#F0FDF9", color: "#00A88C", border: "1px solid #A7F3D0", borderRadius: 20, padding: "3px 12px", fontSize: 12, fontWeight: 600 }}>
            Connected
          </span>
        </div>

        {/* Saved connections */}
        {connections.length === 0 ? (
          <div style={{ padding: 32, textAlign: "center" }}>
            <div style={{ fontSize: 13, color: "#9CA3AF" }}>No additional connections saved yet.</div>
            <div style={{ fontSize: 12, color: "#D1D5DB", marginTop: 4 }}>Click "Add connection" to connect another database.</div>
          </div>
        ) : (
          connections.map(conn => {
            const result = testResult[conn.id];
            return (
              <div key={conn.id} style={{ padding: "16px 24px", borderBottom: "1px solid #F3F4F6", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <div style={{ width: 40, height: 40, background: "#F9FAFB", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>
                    {DB_ICONS[conn.db_type] || "🗄️"}
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14, color: "#111827" }}>{conn.name}</div>
                    <div style={{ fontSize: 12, color: "#6B7280", marginTop: 2 }}>
                      {conn.db_type} · {conn.host}:{conn.port} · {conn.database}
                    </div>
                    {result && (
                      <div style={{ fontSize: 11, marginTop: 4, color: result.success ? "#059669" : "#DC2626", fontWeight: 500 }}>
                        {result.success ? "✓ " : "✕ "}{result.message}
                      </div>
                    )}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <span style={{
                    background: conn.is_active ? "#F0FDF9" : "#F9FAFB",
                    color:      conn.is_active ? "#00A88C" : "#9CA3AF",
                    border:     `1px solid ${conn.is_active ? "#A7F3D0" : "#E5E7EB"}`,
                    borderRadius: 20, padding: "3px 10px", fontSize: 11, fontWeight: 500,
                  }}>
                    {conn.is_active ? "Connected" : "Not tested"}
                  </span>
                  <button
                    onClick={() => handleTest(conn.id)}
                    disabled={testing === conn.id}
                    style={{ height: 32, background: "#F3F4F6", color: "#374151", border: "none", borderRadius: 8, padding: "0 12px", fontSize: 12, fontWeight: 500, cursor: "pointer" }}
                  >
                    {testing === conn.id ? "Testing..." : "Test"}
                  </button>
                  <button
                    onClick={() => handleDelete(conn.id)}
                    style={{ height: 32, background: "#FEF2F2", color: "#DC2626", border: "none", borderRadius: 8, padding: "0 12px", fontSize: 12, fontWeight: 500, cursor: "pointer" }}
                  >
                    Remove
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {showModal && <AddConnectionModal onClose={() => setShowModal(false)} onSaved={handleSaved} />}
    </div>
  );
}

const lbl = { display: "block", fontSize: 12, fontWeight: 500, color: "#374151", marginBottom: 5 };
const inp = { width: "100%", height: 38, border: "1px solid #E5E7EB", borderRadius: 8, padding: "0 12px", fontSize: 13, outline: "none", background: "#F9FAFB", color: "#111827" };
