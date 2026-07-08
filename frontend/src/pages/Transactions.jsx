import React, { useState, useEffect, useRef } from "react";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
function authHeaders() {
  return { "Content-Type": "application/json", "Authorization": `Bearer ${localStorage.getItem("docstream_token")}` };
}

// ── SVG Lineage Graph ──────────────────────────────────────
function LineageGraph({ table, schema, upstream, downstream }) {
  const W = 700, H = 300;
  const cx = W / 2, cy = H / 2;
  const nodeW = 160, nodeH = 52, rx = 10;

  // Build nodes
  const centerNode = { id: `${schema}.${table}`, label: table, sub: schema, x: cx, y: cy, type: "center" };

  const upNodes = upstream.map((u, i) => ({
    id: `${u.schema}.${u.name}`, label: u.name, sub: u.schema,
    x: 100, y: upstream.length === 1 ? cy : cy - ((upstream.length - 1) * 70) / 2 + i * 70,
    type: "upstream",
  }));

  const downNodes = downstream.map((d, i) => ({
    id: `${d.schema}.${d.name}`, label: d.name, sub: d.schema,
    x: W - 100, y: downstream.length === 1 ? cy : cy - ((downstream.length - 1) * 70) / 2 + i * 70,
    type: "downstream",
  }));

  const allNodes = [centerNode, ...upNodes, ...downNodes];

  // Build edges
  const edges = [
    ...upNodes.map(u => ({ from: u, to: centerNode })),
    ...downNodes.map(d => ({ from: centerNode, to: d })),
  ];

  const colors = { center: "#00C9A7", upstream: "#6366F1", downstream: "#F59E0B" };
  const textColors = { center: "#fff", upstream: "#fff", downstream: "#1a1a1a" };

  function nodeX(n) { return n.x - nodeW / 2; }
  function nodeY(n) { return n.y - nodeH / 2; }

  // Arrow path between two nodes
  function edgePath(from, to) {
    const x1 = from.x + (from.type === "upstream" ? nodeW / 2 : -nodeW / 2);
    const x2 = to.x - (to.type === "downstream" ? nodeW / 2 : -nodeW / 2) + (to.type === "center" ? -nodeW/2 : nodeW/2) - (to.type === "center" ? -nodeW/2 : nodeW/2);
    const fx = from.x + (from.type !== "downstream" ? nodeW / 2 : -nodeW / 2);
    const tx = to.x - (to.type !== "upstream" ? nodeW / 2 : nodeW / 2);
    const mx = (fx + tx) / 2;
    return `M ${fx} ${from.y} C ${mx} ${from.y}, ${mx} ${to.y}, ${tx} ${to.y}`;
  }

  if (upstream.length === 0 && downstream.length === 0) {
    return (
      <div style={{ textAlign: "center", padding: "40px 0" }}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ maxWidth: "100%" }}>
          <rect x={cx - nodeW/2} y={cy - nodeH/2} width={nodeW} height={nodeH} rx={rx} fill="#00C9A7" />
          <text x={cx} y={cy - 6} textAnchor="middle" fill="#fff" fontSize="13" fontWeight="700" fontFamily="Inter, sans-serif">{table}</text>
          <text x={cx} y={cy + 12} textAnchor="middle" fill="rgba(255,255,255,0.8)" fontSize="11" fontFamily="Inter, sans-serif">{schema}</text>
        </svg>
        <p style={{ color: "var(--text-secondary)", fontSize: 13, marginTop: 8 }}>No foreign key relationships found for this table.</p>
      </div>
    );
  }

  return (
    <svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{ maxWidth: W, display: "block", margin: "0 auto" }}>
      <defs>
        <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#9CA3AF" />
        </marker>
      </defs>

      {/* Edges */}
      {edges.map((e, i) => (
        <path key={i} d={edgePath(e.from, e.to)} fill="none" stroke="#D1D5DB" strokeWidth="2" strokeDasharray="6 3" markerEnd="url(#arrow)" />
      ))}

      {/* Nodes */}
      {allNodes.map(n => (
        <g key={n.id}>
          <rect x={nodeX(n)} y={nodeY(n)} width={nodeW} height={nodeH} rx={rx}
            fill={colors[n.type]} stroke={n.type === "center" ? "#00A88C" : "transparent"} strokeWidth="2"
            style={{ filter: "drop-shadow(0 2px 8px rgba(0,0,0,0.12))" }}
          />
          <text x={n.x} y={n.y - 7} textAnchor="middle" fill={textColors[n.type]} fontSize="13" fontWeight="700" fontFamily="Inter, sans-serif">
            {n.label.length > 16 ? n.label.slice(0, 16) + "…" : n.label}
          </text>
          <text x={n.x} y={n.y + 11} textAnchor="middle" fill={n.type === "center" ? "rgba(255,255,255,0.8)" : "rgba(255,255,255,0.75)"} fontSize="10" fontFamily="Inter, sans-serif">
            {n.sub}
          </text>
        </g>
      ))}

      {/* Labels */}
      {upNodes.length > 0   && <text x={100} y={24} textAnchor="middle" fill="#6366F1" fontSize="11" fontWeight="600" fontFamily="Inter, sans-serif">UPSTREAM</text>}
      {downNodes.length > 0 && <text x={W - 100} y={24} textAnchor="middle" fill="#F59E0B" fontSize="11" fontWeight="600" fontFamily="Inter, sans-serif">DOWNSTREAM</text>}
      <text x={cx} y={24} textAnchor="middle" fill="#00A88C" fontSize="11" fontWeight="600" fontFamily="Inter, sans-serif">SELECTED</text>
    </svg>
  );
}

// ── Right panel ────────────────────────────────────────────
function RightPanel({ lineage }) {
  if (!lineage) return null;

  const typeGroups = lineage.columns.reduce((acc, c) => {
    acc[c.data_type] = (acc[c.data_type] || 0) + 1;
    return acc;
  }, {});

  const nullable = lineage.columns.filter(c => c.is_nullable === "YES").length;
  const nonNull  = lineage.columns.length - nullable;

  return (
    <div style={{ width: 260, flexShrink: 0, display: "flex", flexDirection: "column", gap: 14 }}>

      {/* Stats */}
      <div style={{ background: "var(--card-bg)", borderRadius: 12, border: "1px solid var(--border)", padding: 16 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 12 }}>Table stats</div>
        {[
          { label: "Total rows",   value: lineage.rowCount.toLocaleString(), color: "#00A88C" },
          { label: "Columns",      value: lineage.columns.length,            color: "#7C3AED" },
          { label: "Non-nullable", value: nonNull,                           color: "#059669" },
          { label: "Nullable",     value: nullable,                          color: "#F59E0B" },
          { label: "FK upstream",  value: lineage.upstream.length,           color: "#6366F1" },
          { label: "FK downstream",value: lineage.downstream.length,         color: "#EC4899" },
        ].map(s => (
          <div key={s.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>{s.label}</span>
            <span style={{ fontSize: 13, fontWeight: 700, color: s.color }}>{s.value}</span>
          </div>
        ))}
      </div>

      {/* Data types */}
      <div style={{ background: "var(--card-bg)", borderRadius: 12, border: "1px solid var(--border)", padding: 16 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 12 }}>Data types</div>
        {Object.entries(typeGroups).map(([type, count]) => {
          const pct = Math.round((count / lineage.columns.length) * 100);
          return (
            <div key={type} style={{ marginBottom: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                <span style={{ fontSize: 11, color: "var(--text-secondary)", fontFamily: "monospace" }}>{type}</span>
                <span style={{ fontSize: 11, color: "var(--text-secondary)" }}>{count} ({pct}%)</span>
              </div>
              <div style={{ height: 4, background: "var(--border)", borderRadius: 4, overflow: "hidden" }}>
                <div style={{ width: `${pct}%`, height: "100%", background: "#00C9A7", borderRadius: 4 }} />
              </div>
            </div>
          );
        })}
      </div>

      {/* FK relationships */}
      {(lineage.upstream.length > 0 || lineage.downstream.length > 0) && (
        <div style={{ background: "var(--card-bg)", borderRadius: 12, border: "1px solid var(--border)", padding: 16 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 12 }}>Relationships</div>
          {lineage.upstream.map((u, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#6366F1", flexShrink: 0 }} />
              <span style={{ fontSize: 12, color: "var(--text-primary)", fontWeight: 500 }}>{u.name}</span>
              <span style={{ fontSize: 10, color: "var(--text-secondary)", marginLeft: "auto" }}>upstream</span>
            </div>
          ))}
          {lineage.downstream.map((d, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#F59E0B", flexShrink: 0 }} />
              <span style={{ fontSize: 12, color: "var(--text-primary)", fontWeight: 500 }}>{d.name}</span>
              <span style={{ fontSize: 10, color: "var(--text-secondary)", marginLeft: "auto" }}>downstream</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Main page ──────────────────────────────────────────────
export default function Transactions() {
  const [tables,       setTables]       = useState([]);
  const [selected,     setSelected]     = useState(null);
  const [lineage,      setLineage]      = useState(null);
  const [loading,      setLoading]      = useState(false);
  const [tableSearch,  setTableSearch]  = useState("");
  const [columnSearch, setColumnSearch] = useState("");
  const [colResults,   setColResults]   = useState([]);
  const [activeTab,    setActiveTab]    = useState("lineage");

  useEffect(() => {
    fetch(`${BASE_URL}/api/lineage/tables/all`, { headers: authHeaders() })
      .then(r => r.json()).then(d => setTables(d.tables || [])).catch(() => {});
  }, []);

  async function handleSelect(t) {
    setSelected(t); setLoading(true); setLineage(null); setActiveTab("lineage");
    try {
      const data = await fetch(`${BASE_URL}/api/lineage/${t.schema}/${t.name}`, { headers: authHeaders() }).then(r => r.json());
      setLineage(data);
    } catch {}
    finally { setLoading(false); }
  }

  // Column-level search across all tables
  async function handleColumnSearch(val) {
    setColumnSearch(val);
    if (val.length < 2) { setColResults([]); return; }
    try {
      const res  = await fetch(`${BASE_URL}/api/catalog`, { headers: authHeaders() });
      const data = await res.json();
      // Search columns via catalog detail for matching tables
      const matches = [];
      for (const t of (data.catalog || []).slice(0, 20)) {
        const detail = await fetch(`${BASE_URL}/api/catalog/${t.schema}/${t.name}`, { headers: authHeaders() }).then(r => r.json());
        const cols = (detail.columns || []).filter(c => c.column_name.toLowerCase().includes(val.toLowerCase()));
        if (cols.length > 0) matches.push({ table: t.name, schema: t.schema, columns: cols });
      }
      setColResults(matches);
    } catch {}
  }

  const filteredTables = tables.filter(t => t.name.toLowerCase().includes(tableSearch.toLowerCase()));

  return (
    <div style={{ padding: 28, fontFamily: "Inter, sans-serif" }}>
      <h1 style={{ fontSize: 26, fontWeight: 700, color: "var(--text-primary)", marginBottom: 4 }}>Lineage Explorer</h1>
      <p style={{ color: "var(--text-secondary)", fontSize: 14, marginBottom: 20 }}>
        Explore table relationships, column schemas and data flow across your database.
      </p>

      {/* Column search bar */}
      <div style={{ background: "var(--card-bg)", borderRadius: 12, border: "1px solid var(--border)", padding: 16, marginBottom: 20 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)", marginBottom: 10 }}>Column-level search</div>
        <input
          placeholder="Type a column name to find every table that has it..."
          value={columnSearch}
          onChange={e => handleColumnSearch(e.target.value)}
          style={{ width: "100%", height: 40, border: "1px solid var(--border)", borderRadius: 8, padding: "0 14px", fontSize: 13, outline: "none", background: "var(--bg-secondary)", color: "var(--text-primary)" }}
        />
        {colResults.length > 0 && (
          <div style={{ marginTop: 12, display: "flex", flexWrap: "wrap", gap: 8 }}>
            {colResults.map((r, i) => (
              <div key={i}
                onClick={() => { handleSelect({ name: r.table, schema: r.schema }); setColumnSearch(""); setColResults([]); }}
                style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", borderRadius: 8, padding: "8px 14px", cursor: "pointer", fontSize: 12 }}
              >
                <span style={{ fontWeight: 600, color: "var(--text-primary)" }}>{r.table}</span>
                <span style={{ color: "var(--text-secondary)", margin: "0 6px" }}>·</span>
                {r.columns.map(c => (
                  <span key={c.column_name} style={{ background: "#E0F2FE", color: "#0369A1", borderRadius: 4, padding: "1px 6px", fontSize: 11, marginRight: 4 }}>{c.column_name}</span>
                ))}
              </div>
            ))}
          </div>
        )}
        {columnSearch.length >= 2 && colResults.length === 0 && (
          <div style={{ marginTop: 8, fontSize: 12, color: "var(--text-secondary)" }}>No tables found with column matching "{columnSearch}"</div>
        )}
      </div>

      <div style={{ display: "flex", gap: 20, alignItems: "flex-start" }}>

        {/* Left — table list */}
        <div style={{ width: 220, flexShrink: 0, background: "var(--card-bg)", borderRadius: 12, border: "1px solid var(--border)", overflow: "hidden" }}>
          <div style={{ padding: "12px 14px", borderBottom: "1px solid var(--border)" }}>
            <input
              placeholder="Search tables..."
              value={tableSearch}
              onChange={e => setTableSearch(e.target.value)}
              style={{ width: "100%", height: 32, border: "1px solid var(--border)", borderRadius: 8, padding: "0 10px", fontSize: 12, outline: "none", background: "var(--bg-secondary)", color: "var(--text-primary)" }}
            />
          </div>
          <div style={{ maxHeight: 560, overflowY: "auto" }}>
            {filteredTables.map(t => {
              const active = selected?.name === t.name && selected?.schema === t.schema;
              return (
                <div key={`${t.schema}.${t.name}`} onClick={() => handleSelect(t)}
                  style={{ padding: "9px 14px", cursor: "pointer", borderBottom: "1px solid var(--border)", background: active ? "var(--bg-secondary)" : "transparent", borderLeft: `3px solid ${active ? "#00C9A7" : "transparent"}` }}
                >
                  <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text-primary)" }}>{t.name}</div>
                  <div style={{ fontSize: 10, color: "var(--text-secondary)", marginTop: 1 }}>{t.schema}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Center — main content */}
        <div style={{ flex: 1 }}>
          {!selected ? (
            <div style={{ background: "var(--card-bg)", borderRadius: 12, border: "1px solid var(--border)", padding: 48, textAlign: "center" }}>
              <div style={{ width: 48, height: 48, background: "var(--bg-secondary)", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
                <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="#00C9A7" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <div style={{ fontSize: 15, fontWeight: 600, color: "var(--text-primary)", marginBottom: 6 }}>Select a table</div>
              <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>Choose from the left or search by column name above.</div>
            </div>
          ) : loading ? (
            <div style={{ background: "var(--card-bg)", borderRadius: 12, border: "1px solid var(--border)", padding: 48, textAlign: "center", color: "var(--text-secondary)", fontSize: 14 }}>
              Loading lineage...
            </div>
          ) : lineage && (
            <>
              {/* Tabs */}
              <div style={{ display: "flex", gap: 4, marginBottom: 16, background: "var(--bg-secondary)", padding: 4, borderRadius: 10, width: "fit-content" }}>
                {["lineage", "schema", "sample"].map(t => (
                  <button key={t} onClick={() => setActiveTab(t)} style={{
                    padding: "6px 16px", borderRadius: 8, border: "none", cursor: "pointer", fontSize: 12, fontWeight: 500,
                    background: activeTab === t ? "var(--card-bg)" : "transparent",
                    color: activeTab === t ? "var(--text-primary)" : "var(--text-secondary)",
                    boxShadow: activeTab === t ? "0 1px 3px rgba(0,0,0,0.08)" : "none",
                    textTransform: "capitalize",
                  }}>{t}</button>
                ))}
              </div>

              {/* Lineage tab */}
              {activeTab === "lineage" && (
                <div style={{ background: "var(--card-bg)", borderRadius: 12, border: "1px solid var(--border)", padding: 24 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: "var(--text-primary)", marginBottom: 20 }}>
                    Data lineage — <span style={{ color: "#00A88C" }}>{lineage.table}</span>
                  </div>
                  <LineageGraph table={lineage.table} schema={lineage.schema} upstream={lineage.upstream} downstream={lineage.downstream} />
                </div>
              )}

              {/* Schema tab */}
              {activeTab === "schema" && (
                <div style={{ background: "var(--card-bg)", borderRadius: 12, border: "1px solid var(--border)", overflow: "hidden" }}>
                  <div style={{ padding: "14px 20px", borderBottom: "1px solid var(--border)", fontSize: 14, fontWeight: 600, color: "var(--text-primary)" }}>
                    Column schema — {lineage.columns.length} columns
                  </div>
                  <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                      <tr style={{ background: "var(--bg-secondary)" }}>
                        {["Column", "Type", "Nullable", "Default"].map(h => (
                          <th key={h} style={th}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {lineage.columns.map((col, i) => (
                        <tr key={col.column_name} style={{ borderTop: "1px solid var(--border)", background: i % 2 === 0 ? "var(--card-bg)" : "var(--bg-secondary)" }}>
                          <td style={td}><span style={{ fontWeight: 600, color: "var(--text-primary)", fontFamily: "monospace", fontSize: 12 }}>{col.column_name}</span></td>
                          <td style={td}><span style={{ background: "#EEF2FF", color: "#4F46E5", borderRadius: 4, padding: "2px 8px", fontSize: 11 }}>{col.data_type}</span></td>
                          <td style={td}><span style={{ color: col.is_nullable === "YES" ? "#9CA3AF" : "#059669", fontWeight: 500, fontSize: 12 }}>{col.is_nullable === "YES" ? "yes" : "no"}</span></td>
                          <td style={td}><span style={{ color: "var(--text-secondary)", fontSize: 12 }}>{col.column_default || "—"}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Sample tab */}
              {activeTab === "sample" && lineage.sample?.length > 0 && (
                <div style={{ background: "var(--card-bg)", borderRadius: 12, border: "1px solid var(--border)", overflow: "hidden" }}>
                  <div style={{ padding: "14px 20px", borderBottom: "1px solid var(--border)", fontSize: 14, fontWeight: 600, color: "var(--text-primary)" }}>
                    Sample data — first {lineage.sample.length} rows
                  </div>
                  <div style={{ overflowX: "auto" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
                      <thead>
                        <tr style={{ background: "var(--bg-secondary)" }}>
                          {Object.keys(lineage.sample[0]).map(col => <th key={col} style={th}>{col}</th>)}
                        </tr>
                      </thead>
                      <tbody>
                        {lineage.sample.map((row, i) => (
                          <tr key={i} style={{ borderTop: "1px solid var(--border)" }}>
                            {Object.values(row).map((val, j) => (
                              <td key={j} style={{ ...td, maxWidth: 160, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                {val !== null && val !== undefined ? String(val).substring(0, 50) : <span style={{ color: "var(--border)" }}>null</span>}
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

        {/* Right panel */}
        {lineage && !loading && <RightPanel lineage={lineage} />}
      </div>
    </div>
  );
}

const th = { padding: "9px 16px", textAlign: "left", fontSize: 11, color: "var(--text-secondary)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.4px" };
const td = { padding: "10px 16px", fontSize: 12, color: "var(--text-secondary)" };
