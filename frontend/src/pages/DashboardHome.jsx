import React from 'react';

export default function DashboardHome() {
  return (
    <div style={{ padding: 24 }}>
      <div style={{
        background: '#fff',
        borderRadius: 12,
        border: '1px solid rgba(0,0,0,0.08)',
        padding: 32,
        textAlign: 'center'
      }}>
        <div style={{ fontSize: 32, marginBottom: 12 }}>??</div>
        <h2 style={{ fontSize: 18, fontWeight: 500, marginBottom: 8 }}>
          Dashboard
        </h2>
        <p style={{ color: '#6b7280', fontSize: 14 }}>
          Overview and analytics coming soon.
        </p>
      </div>
    </div>
  );
}
