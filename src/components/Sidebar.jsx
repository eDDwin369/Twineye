import React from 'react';

export default function Sidebar({ currentTab, setCurrentTab, users }) {
  const activeCount = users.filter(u => u.status === 'Active').length;
  const totalLimit = 50;
  const pct = Math.min((activeCount / totalLimit) * 100, 100);

  return (
    <aside className="app-sidebar">

      {/* Navigation Tabs */}
      <nav class="sidebar-nav">
        <button 
          className={`nav-item ${currentTab === 'users' ? 'active' : ''}`}
          onClick={() => setCurrentTab('users')}
        >
          <span className="material-icons-outlined">people_alt</span>
          <span className="nav-label">Users</span>
        </button>
        <button 
          className={`nav-item ${currentTab === 'groups' ? 'active' : ''}`}
          onClick={() => setCurrentTab('groups')}
        >
          <span className="material-icons-outlined">groups</span>
          <span className="nav-label">Groups</span>
        </button>
      </nav>

      {/* Dynamic Storage Quota Indicator */}
      {/* <div className="storage-card">
        <div className="storage-header">
          <span className="material-icons-outlined storage-icon">cloud_queue</span>
          <span className="storage-title">Workspace Limits</span>
        </div>
        <div className="storage-bar-bg">
          <div className="storage-bar-fg" style={{ width: `${pct}%` }}></div>
        </div>
        <div className="storage-text">{activeCount} of {totalLimit} active users used</div>
        <button 
          className="storage-buy-btn"
          onClick={() => alert('TwinEye Enterprise Quota Purchase:\n\nPlease contact billing@twineye.com to request additional admin licenses.')}
        >
          Buy capacity
        </button>
      </div> */}
    </aside>
  );
}
