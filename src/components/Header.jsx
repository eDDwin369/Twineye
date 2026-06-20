import React from 'react';

export default function Header({ searchFilter, setSearchFilter }) {
  return (
    <header className="app-header">
      <div className="header-left">
        <div className="logo-container">
          <svg className="logo-svg" viewBox="0 0 24 24" width="36" height="36">
            <path fill="#4285F4" d="M12 2L2 22h20L12 2zm0 4l6.5 13H5.5L12 6z"/>
            <circle cx="12" cy="13" r="3" fill="#34A853"/>
            <circle cx="12" cy="13" r="1.5" fill="#FBBC05"/>
          </svg>
          <span className="logo-text">TwinEye <span className="logo-subtext">Admin</span></span>
        </div>
      </div>

      <div className="header-center">
        <div className="search-bar-container">
          <button className="icon-btn search-icon-btn" aria-label="Search">
            <span className="material-icons-outlined">search</span>
          </button>
          <input 
            type="text" 
            placeholder="Search users or groups" 
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            autoComplete="off"
          />
          {searchFilter && (
            <button 
              className="icon-btn clear-search-btn" 
              onClick={() => setSearchFilter('')} 
              aria-label="Clear search"
            >
              <span className="material-icons-outlined">close</span>
            </button>
          )}
          <button className="icon-btn filter-btn" aria-label="Search options">
            <span className="material-icons-outlined">tune</span>
          </button>
        </div>
      </div>

      <div className="header-right">
        <button className="icon-btn header-action-btn" aria-label="Help">
          <span className="material-icons-outlined">help_outline</span>
        </button>
        <button className="icon-btn header-action-btn" aria-label="Settings">
          <span className="material-icons-outlined">settings</span>
        </button>
        <button className="icon-btn header-action-btn" aria-label="Google apps">
          <span className="material-icons-outlined">apps</span>
        </button>
        <div className="user-avatar-container">
          <img src="https://lh3.googleusercontent.com/a/default-user=s80-p" alt="Admin Avatar" className="user-avatar" />
        </div>
      </div>
    </header>
  );
}
