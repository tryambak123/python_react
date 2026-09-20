import React from "react";

function AppHeader({ loading, onRefresh, onLogout }) {
  return (
    <header className="topbar">
      <div className="brand">
        <span className="brand-badge">📦</span>
        <h1>Telusko Trac</h1>
      </div>
      <div className="top-actions">
        <button className="btn btn-light" onClick={onRefresh} disabled={loading}>
          Refresh
        </button>
        <button className="btn btn-light" onClick={onLogout} disabled={loading}>
          Logout
        </button>
      </div>
    </header>
  );
}

export default AppHeader;
