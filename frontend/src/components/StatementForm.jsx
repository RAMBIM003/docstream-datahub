import React, { useState, useEffect } from "react";
import { fetchTables } from "../services/api";

const REPORT_TYPES = ["export", "invoice", "statement", "summary"];

export default function StatementForm({ onGenerate, loading }) {
  const [tables,       setTables]       = useState([]);
  const [form,         setForm]         = useState({ tableName: "", limit: 500, reportType: "export" });
  const [loadingTables, setLoadingTables] = useState(true);
  const [tableError,   setTableError]   = useState(null);

  useEffect(() => {
    fetchTables()
      .then(t => {
        setTables(t);
        setForm(f => ({ ...f, tableName: t[0] || "" }));
      })
      .catch(e => setTableError(e.message))
      .finally(() => setLoadingTables(false));
  }, []);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div style={{
      background: "#fff", borderRadius: 12, border: "1px solid #F3F4F6",
      padding: 24, width: 280, flexShrink: 0,
    }}>
      <h2 style={{ fontSize: 15, fontWeight: 600, color: "#111827", marginBottom: 20 }}>
        Export settings
      </h2>

      <label style={lbl}>Select table</label>
      {loadingTables ? (
        <div style={{ fontSize: 13, color: "#6B7280", padding: "8px 0" }}>Loading tables...</div>
      ) : tableError ? (
        <div style={{ fontSize: 13, color: "#DC2626", padding: "8px 0" }}>{tableError}</div>
      ) : (
        <select value={form.tableName} onChange={e => set("tableName", e.target.value)} style={inp}>
          {tables.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
      )}

      <label style={{ ...lbl, marginTop: 14 }}>Row limit</label>
      <input
        type="number" min="1" max="10000"
        value={form.limit} onChange={e => set("limit", e.target.value)}
        style={inp}
      />
      <div style={{ fontSize: 11, color: "#9CA3AF", marginTop: 3, marginBottom: 14 }}>
        Max rows to export (default 500)
      </div>

      <label style={lbl}>Report type</label>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 4 }}>
        {REPORT_TYPES.map(type => (
          <div
            key={type}
            onClick={() => set("reportType", type)}
            style={{
              border: `1px solid ${form.reportType === type ? "#00C9A7" : "#E5E7EB"}`,
              background: form.reportType === type ? "#F0FDF9" : "#fff",
              borderRadius: 8, padding: "8px 6px", cursor: "pointer",
              textAlign: "center", fontSize: 13,
              color: form.reportType === type ? "#00A88C" : "#6B7280",
              fontWeight: form.reportType === type ? 600 : 400,
              textTransform: "capitalize", transition: "all 0.15s",
            }}
          >
            {type}
          </div>
        ))}
      </div>

      <button
        onClick={() => onGenerate(form)}
        disabled={loading || !form.tableName}
        style={{
          width: "100%", height: 42, marginTop: 20,
          background: loading || !form.tableName ? "#A7F3D0" : "#00C9A7",
          color: "#fff", border: "none", borderRadius: 8,
          fontSize: 14, fontWeight: 600,
          cursor: loading || !form.tableName ? "not-allowed" : "pointer",
          transition: "background 0.15s",
        }}
      >
        {loading ? "Generating..." : "Generate PDF"}
      </button>
    </div>
  );
}

const lbl = { display: "block", fontSize: 13, fontWeight: 500, color: "#374151", marginBottom: 6 };
const inp = {
  width: "100%", height: 38, border: "1px solid #E5E7EB", borderRadius: 8,
  padding: "0 12px", fontSize: 13, outline: "none", background: "#F9FAFB",
  color: "#111827", marginBottom: 2,
};
