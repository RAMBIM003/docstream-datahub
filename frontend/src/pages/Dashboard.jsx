import React, { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import StatementForm from "../components/StatementForm";
import ProgressBar from "../components/ProgressBar";
import { generateReport, fetchCatalog, fetchTableDetail } from "../services/api";
import Transactions from "./Transactions";
import Analytics from "./Analytics";
import Settings from "./Settings";
import Profile from "./Profile";
import { useTheme } from "../context/ThemeContext";

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

// ── Stat card ──────────────────────────────────────────────
function StatCard({ label, value, sub, color }) {
  return (
    <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #E5E7EB", padding: "20px 24px" }}>
      <div style={{ fontSize: 12, color: "#6B7280", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 10 }}>{label}</div>
      <div style={{ fontSize: 30, fontWeight: 700, color: "#111827", marginBottom: 6 }}>{value}</div>
      <div style={{ fontSize: 12, color, fontWeight: 500 }}>{sub}</div>
    </div>
  );
}

// ── Table detail drawer ────────────────────────────────────
function TableDrawer({ table, schema, onClose }) {
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTableDetail(schema, table)
      .then(setDetail)
      .catch(() => setDetail(null))
      .finally(() => setLoading(false));
  }, [table, schema]);

  return (
    <div style={{
      position: "fixed", right: 0, top: 0, bottom: 0, width: 420,
      background: "#fff", borderLeft: "1px solid #E5E7EB", zIndex: 100,
      display: "flex", flexDirection: "column", boxShadow: "-4px 0 24px rgba(0,0,0,0.08)",
    }}>
      <div style={{ padding: "20px 24px", borderBottom: "1px solid #E5E7EB", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div style={{ fontSize: 16, fontWeight: 700, color: "#111827" }}>{table}</div>
          <div style={{ fontSize: 12, color: "#6B7280", marginTop: 2 }}>Schema: {schema}</div>
        </div>
        <button onClick={onClose} style={{ background: "none", border: "none", fontSize: 20, cursor: "pointer", color: "#6B7280" }}>×</button>
      </div>

      <div style={{ flex: 1, overflow: "auto", padding: "20px 24px" }}>
        {loading ? (
          <div style={{ color: "#6B7280", fontSize: 14 }}>Loading columns...</div>
        ) : detail ? (
          <>
            <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
              <div style={{ background: "#F0FDF9", borderRadius: 8, padding: "10px 16px", flex: 1, textAlign: "center" }}>
                <div style={{ fontSize: 22, fontWeight: 700, color: "#00A88C" }}>{detail.rowCount.toLocaleString()}</div>
                <div style={{ fontSize: 11, color: "#6B7280", marginTop: 2 }}>Total rows</div>
              </div>
              <div style={{ background: "#F5F3FF", borderRadius: 8, padding: "10px 16px", flex: 1, textAlign: "center" }}>
                <div style={{ fontSize: 22, fontWeight: 700, color: "#7C3AED" }}>{detail.columns.length}</div>
                <div style={{ fontSize: 11, color: "#6B7280", marginTop: 2 }}>Columns</div>
              </div>
            </div>

            <div style={{ fontSize: 13, fontWeight: 600, color: "#111827", marginBottom: 12 }}>Column schema</div>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
              <thead>
                <tr style={{ background: "#F9FAFB" }}>
                  <th style={th}>Column</th>
                  <th style={th}>Type</th>
                  <th style={th}>Nullable</th>
                </tr>
              </thead>
              <tbody>
                {detail.columns.map((col, i) => (
                  <tr key={col.column_name} style={{ borderTop: "1px solid #F3F4F6", background: i % 2 === 0 ? "#fff" : "#FAFAFA" }}>
                    <td style={td}>
                      <span style={{ fontWeight: 500, color: "#111827" }}>{col.column_name}</span>
                    </td>
                    <td style={td}>
                      <span style={{ background: "#EEF2FF", color: "#4F46E5", borderRadius: 4, padding: "1px 6px", fontSize: 11 }}>
                        {col.data_type}
                      </span>
                    </td>
                    <td style={td}>
                      <span style={{ color: col.is_nullable === "YES" ? "#9CA3AF" : "#059669", fontWeight: 500 }}>
                        {col.is_nullable === "YES" ? "yes" : "no"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        ) : (
          <div style={{ color: "#DC2626", fontSize: 13 }}>Failed to load table details.</div>
        )}
      </div>
    </div>
  );
}

// ── Dashboard Home ─────────────────────────────────────────
function DashboardHome({ user }) {
  const [catalog,  setCatalog]  = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [search,   setSearch]   = useState("");
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    fetchCatalog()
      .then(setCatalog)
      .catch(() => setCatalog(null))
      .finally(() => setLoading(false));
  }, []);

  const filtered = catalog?.catalog?.filter(t =>
    t.name.toLowerCase().includes(search.toLowerCase()) ||
    t.schema.toLowerCase().includes(search.toLowerCase())
  ) || [];

  return (
    <div style={{ padding: 28 }}>
      {/* Greeting */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 26, fontWeight: 700, color: "#111827", marginBottom: 4 }}>
          {getGreeting()}, {user?.name?.split(" ")[0]}
        </h1>
        <p style={{ color: "#6B7280", fontSize: 14 }}>Live catalog overview of your connected database.</p>
      </div>

      {/* Stat cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 28 }}>
        <StatCard label="Total Tables"   value={loading ? "—" : catalog?.totalTables || 0}                          sub="In connected database" color="#00A88C" />
        <StatCard label="Total Columns"  value={loading ? "—" : catalog?.totalColumns?.toLocaleString() || 0}       sub="Across all tables"     color="#7C3AED" />
        <StatCard label="Total Rows"     value={loading ? "—" : catalog?.totalRows?.toLocaleString() || 0}          sub="Estimated row count"   color="#F59E0B" />
        <StatCard label="Schemas"        value={loading ? "—" : catalog?.schemas?.length || 0}                      sub="Database schemas"       color="#3B82F6" />
      </div>

      {/* Catalog table */}
      <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #E5E7EB", overflow: "hidden" }}>
        <div style={{ padding: "16px 24px", borderBottom: "1px solid #E5E7EB", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h2 style={{ fontSize: 15, fontWeight: 600, color: "#111827" }}>Table catalog</h2>
          <input
            placeholder="Search tables..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ height: 34, border: "1px solid #E5E7EB", borderRadius: 8, padding: "0 12px", fontSize: 13, outline: "none", width: 220, color: "#111827" }}
          />
        </div>

        {loading ? (
          <div style={{ padding: 40, textAlign: "center", color: "#6B7280", fontSize: 14 }}>Loading catalog...</div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#F9FAFB" }}>
                <th style={th}>#</th>
                <th style={th}>Table name</th>
                <th style={th}>Schema</th>
                <th style={{ ...th, textAlign: "right" }}>Columns</th>
                <th style={{ ...th, textAlign: "right" }}>Rows</th>
                <th style={{ ...th, textAlign: "center" }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((t, i) => (
                <tr key={`${t.schema}.${t.name}`} style={{ borderTop: "1px solid #F3F4F6", cursor: "pointer" }}
                  onMouseEnter={e => e.currentTarget.style.background = "#FAFAFA"}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                >
                  <td style={td}><span style={{ color: "#9CA3AF", fontSize: 12 }}>{i + 1}</span></td>
                  <td style={td}>
                    <span style={{ fontWeight: 600, color: "#111827" }}>{t.name}</span>
                  </td>
                  <td style={td}>
                    <span style={{ background: "#F3F4F6", borderRadius: 4, padding: "2px 8px", fontSize: 12, color: "#374151" }}>{t.schema}</span>
                  </td>
                  <td style={{ ...td, textAlign: "right" }}>
                    <span style={{ color: "#7C3AED", fontWeight: 500 }}>{t.columnCount}</span>
                  </td>
                  <td style={{ ...td, textAlign: "right" }}>
                    <span style={{ fontWeight: 600, color: "#111827" }}>{t.rowCount.toLocaleString()}</span>
                  </td>
                  <td style={{ ...td, textAlign: "center" }}>
                    <button
                      onClick={() => setSelected(t)}
                      style={{ background: "#F0FDF9", color: "#00A88C", border: "1px solid #A7F3D0", borderRadius: 6, padding: "4px 12px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}
                    >
                      Inspect
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Table drawer */}
      {selected && (
        <>
          <div onClick={() => setSelected(null)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.2)", zIndex: 99 }} />
          <TableDrawer table={selected.name} schema={selected.schema} onClose={() => setSelected(null)} />
        </>
      )}
    </div>
  );
}

// ── Placeholder pages ──────────────────────────────────────
function PlaceholderPage({ title, sub }) {
  return (
    <div style={{ padding: 28 }}>
      <h1 style={{ fontSize: 26, fontWeight: 700, color: "#111827", marginBottom: 4 }}>{title}</h1>
      <p style={{ color: "#6B7280", fontSize: 14, marginBottom: 24 }}>{sub}</p>
      <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #E5E7EB", padding: 48, textAlign: "center" }}>
        <div style={{ width: 48, height: 48, background: "#F0FDF9", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
          <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="#00C9A7" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
        </div>
        <div style={{ fontSize: 15, fontWeight: 600, color: "#111827", marginBottom: 6 }}>Coming soon</div>
        <div style={{ fontSize: 13, color: "#6B7280" }}>This feature is currently under development.</div>
      </div>
    </div>
  );
}

// ── Statements page ────────────────────────────────────────
function StatementsPage() {
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);
  const [result,  setResult]  = useState(null);

  async function handleGenerate(formData) {
    setLoading(true); setError(null); setResult(null);
    try {
      const data = await generateReport(formData);
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ padding: 28 }}>
      <h1 style={{ fontSize: 26, fontWeight: 700, color: "#111827", marginBottom: 4 }}>Statements</h1>
      <p style={{ color: "#6B7280", fontSize: 14, marginBottom: 24 }}>Export any database table as a branded PDF report.</p>
      <div style={{ display: "flex", gap: 20 }}>
        <StatementForm onGenerate={handleGenerate} loading={loading} />
        <div style={{ flex: 1 }}>
          <ProgressBar loading={loading} error={error} result={result} />
          <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #E5E7EB", padding: 24 }}>
            <h2 style={{ fontSize: 14, fontWeight: 600, color: "#111827", marginBottom: 16 }}>How it works</h2>
            {[
              ["1", "Select a table",        "Choose any table from your PostgreSQL database."],
              ["2", "Set row limit",          "Control how many rows to include in the export."],
              ["3", "Generate PDF",           "Backend streams rows from PostgreSQL in chunks."],
              ["4", "HTML to PDF",            "Puppeteer renders your branded template to PDF."],
              ["5", "Download",               "PDF is uploaded to Cloudinary. Download instantly."],
            ].map(([num, title, desc]) => (
              <div key={num} style={{ display: "flex", gap: 14, marginBottom: 14 }}>
                <div style={{ width: 28, height: 28, background: "#F0FDF9", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, color: "#00A88C", flexShrink: 0 }}>{num}</div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "#111827" }}>{title}</div>
                  <div style={{ fontSize: 12, color: "#6B7280", marginTop: 2 }}>{desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Settings page ──────────────────────────────────────────
function SettingsPage({ user }) {
  return (
    <div style={{ padding: 28 }}>
      <h1 style={{ fontSize: 26, fontWeight: 700, color: "#111827", marginBottom: 4 }}>Settings</h1>
      <p style={{ color: "#6B7280", fontSize: 14, marginBottom: 24 }}>Manage your account and database connections.</p>

      <div style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 600 }}>
        <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #E5E7EB", padding: 24 }}>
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

        <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #E5E7EB", padding: 24 }}>
          <h2 style={{ fontSize: 14, fontWeight: 600, color: "#111827", marginBottom: 16 }}>Database connection</h2>
          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 16px", background: "#F0FDF9", borderRadius: 8, border: "1px solid #A7F3D0" }}>
            <div style={{ width: 8, height: 8, background: "#00C9A7", borderRadius: "50%", flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: "#111827" }}>PostgreSQL — posts_db</div>
              <div style={{ fontSize: 12, color: "#6B7280", marginTop: 1 }}>localhost:5432 · Connected</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Table styles ───────────────────────────────────────────
const th = { padding: "10px 24px", textAlign: "left", fontSize: 11, color: "#6B7280", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px" };
const td = { padding: "12px 24px", fontSize: 13, color: "#374151" };

// ── Main Dashboard ─────────────────────────────────────────
export default function Dashboard({ user, onLogout }) {
  const [page,     setPage]     = useState("dashboard");
  const [dropdown, setDropdown] = useState(false);
  const [userData, setUserData] = useState(user);
  const { dark, toggle }        = useTheme();

  const pageTitles = {
    dashboard: "Dashboard", statements: "Statements",
    transactions: "Lineage", analytics: "Analytics",
    settings: "Settings", profile: "Profile",
  };

  function renderPage() {
    switch(page) {
      case "dashboard":    return <DashboardHome user={userData} />;
      case "transactions": return <Transactions />;
      case "analytics":    return <Analytics />;
      case "settings":     return <Settings user={userData} />;
      case "profile":      return <Profile user={userData} onUpdate={setUserData} onLogout={onLogout} />;
      default:             return <StatementsPage />;
    }
  }

  const initials = userData?.name?.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2) || "U";

  return (
    <div style={{ display: "flex", height: "100vh", background: "var(--page-bg)", fontFamily: "Inter, -apple-system, sans-serif" }}>
      <Sidebar activePage={page} onNavigate={setPage} />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <header style={{ background: "var(--card-bg)", borderBottom: "1px solid var(--border)", padding: "0 28px", height: 56, display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
          <span style={{ fontSize: 14, fontWeight: 600, color: "var(--text-primary)" }}>{pageTitles[page]}</span>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>

            {/* Dark mode toggle */}
            <button
              onClick={toggle}
              title={dark ? "Switch to light mode" : "Switch to dark mode"}
              style={{ width: 36, height: 36, borderRadius: 8, border: "1px solid var(--border)", background: "var(--bg-secondary)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}
            >
              {dark ? (
                <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="#F59E0B" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707M17.657 17.657l-.707-.707M6.343 6.343l-.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z" />
                </svg>
              ) : (
                <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="#6B7280" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              )}
            </button>

            {/* Avatar dropdown */}
            <div style={{ position: "relative" }}>
              <div
                onClick={() => setDropdown(d => !d)}
                style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", padding: "6px 10px", borderRadius: 8, background: dropdown ? "var(--bg-secondary)" : "transparent" }}
              >
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)" }}>{userData?.name}</div>
                  <div style={{ fontSize: 11, color: "var(--text-secondary)" }}>{userData?.email}</div>
                </div>
                <div style={{ width: 36, height: 36, background: "#00C9A7", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 13, fontWeight: 700, flexShrink: 0 }}>
                  {initials}
                </div>
                <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="var(--text-secondary)" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </div>

              {dropdown && (
                <>
                  <div onClick={() => setDropdown(false)} style={{ position: "fixed", inset: 0, zIndex: 98 }} />
                  <div style={{ position: "absolute", right: 0, top: "calc(100% + 8px)", width: 220, background: "var(--card-bg)", borderRadius: 12, border: "1px solid var(--border)", boxShadow: "0 8px 24px rgba(0,0,0,0.12)", zIndex: 99, overflow: "hidden" }}>
                    <div style={{ padding: "14px 16px", borderBottom: "1px solid var(--border)" }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)" }}>{userData?.name}</div>
                      <div style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 2 }}>{userData?.email}</div>
                    </div>
                    {[
                      { label: "Profile",  page: "profile",  icon: "M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" },
                      { label: "Settings", page: "settings", icon: "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z" },
                    ].map(item => (
                      <div key={item.page} onClick={() => { setDropdown(false); setPage(item.page); }}
                        style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 16px", fontSize: 13, color: "var(--text-primary)", cursor: "pointer" }}
                        onMouseEnter={e => e.currentTarget.style.background = "var(--bg-secondary)"}
                        onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                      >
                        <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                          <path strokeLinecap="round" strokeLinejoin="round" d={item.icon} />
                        </svg>
                        {item.label}
                      </div>
                    ))}
                    <div onClick={onLogout}
                      style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 16px", fontSize: 13, color: "#DC2626", cursor: "pointer", borderTop: "1px solid var(--border)" }}
                      onMouseEnter={e => e.currentTarget.style.background = "#FEF2F2"}
                      onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                    >
                      <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                      </svg>
                      Sign out
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>
        <div style={{ flex: 1, overflow: "auto" }}>{renderPage()}</div>
      </div>
    </div>
  );
}
