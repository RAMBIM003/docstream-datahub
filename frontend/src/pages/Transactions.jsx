import React, { useState, useEffect } from "react";
import { fetchLineageTables, fetchLineage } from "../services/api";

// ── Lineage node box ───────────────────────────────────────
function TableNode({ name, schema, color, border, isCenter }) {
  return (
    <div style={{
      background: isCenter ? color : "#fff",
      border: `2px solid ${border}`,
      borderRadius: 10, padding: "12px 18px",
      minWidth: 160, textAlign: "center",
      boxShadow: isCenter ? "0 4px 16px rgba(0,201,167,0.2)" : "0 1px 4px rgba(0,0,0,0.06)",
    }}>
      <div style={{ fontSize: 11, color: isCenter ? "rgba(255,255,255,0.8)" : "#9CA3AF", marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.4px" }}>
        {schema}
      </div>
      <div style={{ fontSize: 14, fontWeight: 700, color: isCenter ? "#fff" : "#111827" }}>
        {name}
      </div>
    </div>
  );
}

// ── Arrow ──────────────────────────────────────────────────
function Arrow({ label }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4, padding: "0 12px" }}>
      <div style={{ fontSize: 11, color: "#9CA3AF", fontWeight: 500 }}>{label}</div>
      <div style={{ display: "flex", alignItems: "center", gap: 0 }}>
        <div style={{ width: 40, height: 2, background: "#D1D5DB" }} />
        <div style={{ width: 0, height: 0, borderTop: "5px solid transparent", borderBottom: "5px solid transparent", borderLeft: "8px solid #D1D5DB" }} />
      </div>
    </div>
  );
}

export default function Transactions() {
  const [tables,   setTables]   = useState([]);
  const [selected, setSelected] = useState(null);
  const [lineage,  setLineage]  = useState(null);
  const [loading,  setLoading]  = useState(false);
  const [search,   setSearch]   = useState("");

  useEffect(() => {
    fetchLineageTables().then(setTables).catch(() => setTables([]));
  }, []);

  async function handleSelect(t) {
    setSelected(t);
    setLoading(true);
    setLineage(null);
    try {
      const data = await fetchLineage(t.schema, t.name);
      setLineage(data);
    } catch {
      setLineage(null);
    } finally {
      setLoading(false);
    }
  }

  const filtered = tables.filter(t =>
    t.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ padding: 28, fontFamily: "Inter, sans-serif" }}>
      <h1 style={{ fontSize: 26, fontWeight: 700, color: "#111827", marginBottom: 4 }}>Lineage Explorer</h1>
      <p style={{ color: "#6B7280", fontSize: 14, marginBottom: 24 }}>
        Select any table to explore its upstream dependencies and downstream consumers.
      </p>

      <div style={{ display: "flex", gap: 20, alignItems: "flex-start" }}>

        {/* Left — table selector */}
        <div style={{ width: 260, flexShrink: 0, background: "#fff", borderRadius: 12, border: "1px solid #E5E7EB", overflow: "hidden" }}>
          <div style={{ padding: "14px 16px", borderBottom: "1px solid #E5E7EB" }}>
            <input
              placeholder="Search tables..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ width: "100%", height: 34, border: "1px solid #E5E7EB", borderRadius: 8, padding: "0 10px", fontSize: 13, outline: "none", color: "#111827" }}
            />
          </div>
          <div style={{ maxHeight: 520, overflowY: "auto" }}>
            {filtered.map(t => (
              <div
                key={`${t.schema}.${t.name}`}
                onClick={() => handleSelect(t)}
                style={{
                  padding: "10px 16px", cursor: "pointer", borderBottom: "1px solid #F9FAFB",
                  background: selected?.name === t.name && selected?.schema === t.schema ? "#F0FDF9" : "transparent",
                  borderLeft: selected?.name === t.name && selected?.schema === t.schema ? "3px solid #00C9A7" : "3px solid transparent",
                  transition: "all 0.1s",
                }}
              >
                <div style={{ fontSize: 13, fontWeight: 500, color: "#111827" }}>{t.name}</div>
                <div style={{ fontSize: 11, color: "#9CA3AF", marginTop: 2 }}>{t.schema}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Right — lineage view */}
        <div style={{ flex: 1 }}>
          {!selected && (
            <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #E5E7EB", padding: 48, textAlign: "center" }}>
              <div style={{ width: 48, height: 48, background: "#F0FDF9", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
                <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="#00C9A7" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <div style={{ fontSize: 15, fontWeight: 600, color: "#111827", marginBottom: 6 }}>Select a table</div>
              <div style={{ fontSize: 13, color: "#6B7280" }}>Choose a table from the left to explore its lineage.</div>
            </div>
          )}

          {loading && (
            <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #E5E7EB", padding: 48, textAlign: "center", color: "#6B7280", fontSize: 14 }}>
              Loading lineage...
            </div>
          )}

          {lineage && !loading && (
            <>
              {/* Lineage diagram */}
              <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #E5E7EB", padding: 28, marginBottom: 16 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: "#111827", marginBottom: 20 }}>Data lineage</div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 0, flexWrap: "wrap", minHeight: 80 }}>

                  {/* Upstream */}
                  {lineage.upstream.length > 0 ? (
                    <div style={{ display: "flex", flexDirection: "column", gap: 8, marginRight: 0 }}>
                      {lineage.upstream.map((u, i) => (
                        <TableNode key={i} name={u.name} schema={u.schema} color="#6366F1" border="#C7D2FE" />
                      ))}
                    </div>
                  ) : (
                    <div style={{ padding: "12px 18px", border: "2px dashed #E5E7EB", borderRadius: 10, color: "#9CA3AF", fontSize: 13, minWidth: 140, textAlign: "center" }}>
                      No upstream
                    </div>
                  )}

                  <Arrow label="feeds into" />

                  {/* Center — selected table */}
                  <TableNode name={lineage.table} schema={lineage.schema} color="#00C9A7" border="#00C9A7" isCenter />

                  <Arrow label="used by" />

                  {/* Downstream */}
                  {lineage.downstream.length > 0 ? (
                    <div style={{ display: "flex", flexDirection: "column", gap: 8, marginLeft: 0 }}>
                      {lineage.downstream.map((d, i) => (
                        <TableNode key={i} name={d.name} schema={d.schema} color="#F59E0B" border="#FDE68A" />
                      ))}
                    </div>
                  ) : (
                    <div style={{ padding: "12px 18px", border: "2px dashed #E5E7EB", borderRadius: 10, color: "#9CA3AF", fontSize: 13, minWidth: 140, textAlign: "center" }}>
                      No downstream
                    </div>
                  )}
                </div>
              </div>

              {/* Stats row */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 16 }}>
                {[
                  { label: "Total rows",      value: lineage.rowCount.toLocaleString(), color: "#00A88C" },
                  { label: "Columns",         value: lineage.columns.length,            color: "#7C3AED" },
                  { label: "FK relationships",value: lineage.upstream.length + lineage.downstream.length, color: "#F59E0B" },
                ].map(s => (
                  <div key={s.label} style={{ background: "#fff", borderRadius: 10, border: "1px solid #E5E7EB", padding: "14px 18px" }}>
                    <div style={{ fontSize: 11, color: "#6B7280", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.4px", marginBottom: 6 }}>{s.label}</div>
                    <div style={{ fontSize: 24, fontWeight: 700, color: s.color }}>{value => value}{s.value}</div>
                  </div>
                ))}
              </div>

              {/* Columns table */}
              <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #E5E7EB", overflow: "hidden", marginBottom: 16 }}>
                <div style={{ padding: "14px 20px", borderBottom: "1px solid #E5E7EB", fontSize: 14, fontWeight: 600, color: "#111827" }}>
                  Column schema — {lineage.table}
                </div>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr style={{ background: "#F9FAFB" }}>
                      <th style={th}>Column</th>
                      <th style={th}>Data type</th>
                      <th style={th}>Nullable</th>
                      <th style={th}>Default</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lineage.columns.map((col, i) => (
                      <tr key={col.column_name} style={{ borderTop: "1px solid #F3F4F6", background: i % 2 === 0 ? "#fff" : "#FAFAFA" }}>
                        <td style={td}><span style={{ fontWeight: 600, color: "#111827" }}>{col.column_name}</span></td>
                        <td style={td}>
                          <span style={{ background: "#EEF2FF", color: "#4F46E5", borderRadius: 4, padding: "2px 8px", fontSize: 11, fontWeight: 500 }}>
                            {col.data_type}
                          </span>
                        </td>
                        <td style={td}>
                          <span style={{ color: col.is_nullable === "YES" ? "#9CA3AF" : "#059669", fontWeight: 500, fontSize: 12 }}>
                            {col.is_nullable === "YES" ? "yes" : "no"}
                          </span>
                        </td>
                        <td style={td}><span style={{ color: "#9CA3AF", fontSize: 12 }}>{col.column_default || "—"}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Sample data */}
              {lineage.sample.length > 0 && (
                <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #E5E7EB", overflow: "hidden" }}>
                  <div style={{ padding: "14px 20px", borderBottom: "1px solid #E5E7EB", fontSize: 14, fontWeight: 600, color: "#111827" }}>
                    Sample data — first {lineage.sample.length} rows
                  </div>
                  <div style={{ overflowX: "auto" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
                      <thead>
                        <tr style={{ background: "#F9FAFB" }}>
                          {Object.keys(lineage.sample[0]).map(col => (
                            <th key={col} style={th}>{col}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {lineage.sample.map((row, i) => (
                          <tr key={i} style={{ borderTop: "1px solid #F3F4F6" }}>
                            {Object.values(row).map((val, j) => (
                              <td key={j} style={{ ...td, maxWidth: 180, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                {val !== null && val !== undefined ? String(val).substring(0, 60) : <span style={{ color: "#D1D5DB" }}>null</span>}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

const th = { padding: "10px 20px", textAlign: "left", fontSize: 11, color: "#6B7280", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px" };
const td = { padding: "11px 20px", fontSize: 13, color: "#374151" };
