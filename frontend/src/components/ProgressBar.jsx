import React from "react";

export default function ProgressBar({ loading, error, result }) {
  if (!loading && !error && !result) return null;

  return (
    <div style={{
      background: "#fff", borderRadius: 12, border: "1px solid #F3F4F6",
      padding: "16px 20px", marginBottom: 16,
    }}>
      {loading && (
        <>
          <div style={{ fontSize: 13, color: "#00A88C", marginBottom: 10, fontWeight: 600 }}>
            Generating your PDF...
          </div>
          <div style={{ height: 4, background: "#F3F4F6", borderRadius: 4, overflow: "hidden" }}>
            <div style={{
              height: "100%", background: "#00C9A7", borderRadius: 4,
              animation: "pulse 1.5s ease-in-out infinite",
            }} />
          </div>
          <style>{`@keyframes pulse { 0%{width:15%} 50%{width:80%} 100%{width:15%} }`}</style>
        </>
      )}

      {error && (
        <div style={{ fontSize: 13, color: "#DC2626", display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 18, height: 18, background: "#FEE2E2", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700, color: "#DC2626", flexShrink: 0 }}>!</div>
          {error}
        </div>
      )}

      {result && (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontSize: 13, color: "#111827", fontWeight: 600, marginBottom: 2 }}>
              PDF ready — {result.rowCount.toLocaleString()} rows exported
            </div>
            <div style={{ fontSize: 12, color: "#6B7280" }}>
              Hosted on Cloudinary · {result.tableName}
            </div>
          </div>
          <a
            href={result.downloadUrl}
            target="_blank"
            rel="noreferrer"
            style={{
              background: "#00C9A7", color: "#fff", borderRadius: 8,
              padding: "8px 18px", fontSize: 13, fontWeight: 600,
              textDecoration: "none", display: "flex", alignItems: "center", gap: 6,
              flexShrink: 0,
            }}
          >
            Download PDF
          </a>
        </div>
      )}
    </div>
  );
}
