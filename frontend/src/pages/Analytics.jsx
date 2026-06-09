import React, { useState, useEffect } from "react";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function authHeaders() {
  return {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${localStorage.getItem("docstream_token")}`,
  };
}

const RISK_COLORS = {
  HIGH:   { bg: "#FEE2E2", color: "#DC2626", border: "#FECACA" },
  MEDIUM: { bg: "#FEF3C7", color: "#D97706", border: "#FDE68A" },
  LOW:    { bg: "#ECFDF5", color: "#059669", border: "#A7F3D0" },
};

export default function Analytics() {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab,     setTab]     = useState("pii");
  const [search,  setSearch]  = useState("");

  useEffect(() => {
    fetch(`${BASE_URL}/api/governance/pii`, { headers: authHeaders() })
      .then(r => r.json())
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  const filtered = data?.piiFindings?.filter(f =>
    f.table.toLowerCase().includes(search.toLowerCase()) ||
    f.column.toLowerCase().includes(search.toLowerCase())
  ) || [];

  return (
    <div style={{ padding: 28, fontFamily: "Inter, sans-serif" }}>
      <h1 style={{ fontSize: 26, fontWeight: 700, color: "#111827", marginBottom: 4 }}>Analytics</h1>
      <p style={{ color: "#6B7280", fontSize: 14, marginBottom: 24 }}>
        Data governance, PII detection and quality scoring across your database.
      </p>

      {/* Stat cards */}
      {!loading && data && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 24 }}>
          {[
            { label: "Columns scanned",  value: data.totalColumns,  color: "#00A88C", bg: "#F0FDF9" },
            { label: "PII columns found", value: data.piiCount,     color: "#DC2626", bg: "#FEF2F2" },
            { label: "Tables scanned",   value: data.tablesScanned, color: "#7C3AED", bg: "#F5F3FF" },
            { label: "High risk columns", value: data.piiFindings?.filter(f => f.risk === "HIGH").length || 0, color: "#D97706", bg: "#FFFBEB" },
          ].map(c => (
            <div key={c.label} style={{ background: "#fff", borderRadius: 12, border: "1px solid #E5E7EB", padding: "18px 22px" }}>
              <div style={{ fontSize: 11, color: "#6B7280", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 8 }}>{c.label}</div>
              <div style={{ fontSize: 28, fontWeight: 700, color: "#111827", marginBottom: 6 }}>{c.value}</div>
              <div style={{ display: "inline-block", background: c.bg, color: c.color, borderRadius: 20, padding: "2px 10px", fontSize: 11, fontWeight: 500 }}>
                {c.label.includes("PII") ? "Detected" : c.label.includes("risk") ? "Flagged" : "Active"}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tabs */}
      <div style={{ display: "flex", gap: 4, marginBottom: 16, background: "#F3F4F6", padding: 4, borderRadius: 10, width: "fit-content" }}>
        {[
          { key: "pii",     label: "PII Detection" },
          { key: "quality", label: "Quality Scores" },
        ].map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            style={{
              padding: "7px 18px", borderRadius: 8, border: "none", cursor: "pointer", fontSize: 13, fontWeight: 500,
              background: tab === t.key ? "#fff" : "transparent",
              color:      tab === t.key ? "#111827" : "#6B7280",
              boxShadow:  tab === t.key ? "0 1px 3px rgba(0,0,0,0.1)" : "none",
              transition: "all 0.15s",
            }}
          >{t.label}</button>
        ))}
      </div>

      {loading ? (
        <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #E5E7EB", padding: 48, textAlign: "center", color: "#6B7280", fontSize: 14 }}>
          Scanning database for PII...
        </div>
      ) : !data ? (
        <div style={{ background: "#FEF2F2", borderRadius: 12, border: "1px solid #FECACA", padding: 24, color: "#DC2626", fontSize: 13 }}>
          Failed to load governance data.
        </div>
      ) : tab === "pii" ? (
        <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #E5E7EB", overflow: "hidden" }}>
          <div style={{ padding: "16px 24px", borderBottom: "1px solid #E5E7EB", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <span style={{ fontSize: 14, fontWeight: 600, color: "#111827" }}>PII column findings</span>
              <span style={{ marginLeft: 10, background: "#FEE2E2", color: "#DC2626", borderRadius: 20, padding: "2px 10px", fontSize: 11, fontWeight: 600 }}>
                {data.piiCount} flagged
              </span>
            </div>
            <input
              placeholder="Search table or column..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ height: 34, border: "1px solid #E5E7EB", borderRadius: 8, padding: "0 12px", fontSize: 13, outline: "none", width: 220 }}
            />
          </div>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#F9FAFB" }}>
                {["Table", "Column", "Data type", "Risk level", "Recommendation"].map(h => (
                  <th key={h} style={th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((f, i) => {
                const risk = RISK_COLORS[f.risk] || RISK_COLORS.MEDIUM;
                return (
                  <tr key={i} style={{ borderTop: "1px solid #F3F4F6", background: i % 2 === 0 ? "#fff" : "#FAFAFA" }}>
                    <td style={td}><span style={{ fontWeight: 600, color: "#111827" }}>{f.table}</span></td>
                    <td style={td}><span style={{ fontFamily: "monospace", color: "#4F46E5", fontSize: 12 }}>{f.column}</span></td>
                    <td style={td}>
                      <span style={{ background: "#EEF2FF", color: "#4F46E5", borderRadius: 4, padding: "2px 8px", fontSize: 11 }}>{f.data_type}</span>
                    </td>
                    <td style={td}>
                      <span style={{ background: risk.bg, color: risk.color, border: `1px solid ${risk.border}`, borderRadius: 20, padding: "2px 10px", fontSize: 11, fontWeight: 700 }}>
                        {f.risk}
                      </span>
                    </td>
                    <td style={td}>
                      <span style={{ fontSize: 12, color: "#6B7280" }}>
                        {f.risk === "HIGH" ? "Encrypt or hash this column" : "Consider masking for non-admin users"}
                      </span>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr><td colSpan={5} style={{ padding: 32, textAlign: "center", color: "#9CA3AF", fontSize: 13 }}>No PII columns found matching your search.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      ) : (
        /* Quality Scores tab */
        <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #E5E7EB", overflow: "hidden" }}>
          <div style={{ padding: "16px 24px", borderBottom: "1px solid #E5E7EB", fontSize: 14, fontWeight: 600, color: "#111827" }}>
            Data quality scores by table
          </div>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#F9FAFB" }}>
                {["Table", "Schema", "Total columns", "PII columns", "Quality score"].map(h => (
                  <th key={h} style={th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.tables.map((t, i) => (
                <tr key={i} style={{ borderTop: "1px solid #F3F4F6", background: i % 2 === 0 ? "#fff" : "#FAFAFA" }}>
                  <td style={td}><span style={{ fontWeight: 600, color: "#111827" }}>{t.table}</span></td>
                  <td style={td}><span style={{ background: "#F3F4F6", borderRadius: 4, padding: "2px 8px", fontSize: 12 }}>{t.schema}</span></td>
                  <td style={{ ...td, textAlign: "center" }}>{t.total}</td>
                  <td style={{ ...td, textAlign: "center" }}>
                    {t.pii > 0 ? <span style={{ color: "#DC2626", fontWeight: 600 }}>{t.pii}</span> : <span style={{ color: "#9CA3AF" }}>0</span>}
                  </td>
                  <td style={td}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{ flex: 1, height: 6, background: "#F3F4F6", borderRadius: 4, overflow: "hidden" }}>
                        <div style={{
                          width: `${t.qualityScore}%`, height: "100%", borderRadius: 4,
                          background: t.qualityScore >= 80 ? "#00C9A7" : t.qualityScore >= 50 ? "#F59E0B" : "#EF4444",
                        }} />
                      </div>
                      <span style={{ fontSize: 13, fontWeight: 700, color: t.qualityScore >= 80 ? "#00A88C" : t.qualityScore >= 50 ? "#D97706" : "#DC2626", width: 36 }}>
                        {t.qualityScore}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

const th = { padding: "10px 20px", textAlign: "left", fontSize: 11, color: "#6B7280", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px" };
const td = { padding: "12px 20px", fontSize: 13, color: "#374151" };
