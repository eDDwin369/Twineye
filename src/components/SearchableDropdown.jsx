import React, { useState, useEffect, useRef } from 'react';

export default function SearchableDropdown({ placeholder, options, onSelect, triggerStyle = {}, fullWidth = false }) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const dropdownRef = useRef(null);

  // Close dropdown on click outside
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, [isOpen]);

  const filteredOptions = options.filter(opt => {
    const query = search.toLowerCase();
    return (
      opt.name.toLowerCase().includes(query) ||
      (opt.email || '').toLowerCase().includes(query)
    );
  });

  const handleSelect = (id) => {
    onSelect(id);
    setSearch('');
    setIsOpen(false);
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
  };

  const getAvatarBg = (name) => {
    const initials = getInitials(name);
    const colorSeed = initials.charCodeAt(0) % 5;
    const colors = ['#1a73e8', '#ea4335', '#fbbc05', '#34a853', '#ab47bc'];
    return colors[colorSeed];
  };

  return (
    <div 
      className={`searchable-dropdown-wrapper ${fullWidth ? 'full-width' : ''}`} 
      ref={dropdownRef}
    >
      <button 
        type="button" 
        className="dropdown-trigger-btn" 
        onClick={() => setIsOpen(!isOpen)}
        style={triggerStyle}
      >
        <span>{placeholder}</span>
        <span className="material-icons-outlined chevron-icon" style={{ fontSize: '16px' }}>
          {isOpen ? 'expand_less' : 'expand_more'}
        </span>
      </button>

      {isOpen && (
        <div className="dropdown-popover">
          <div className="dropdown-search-box">
            <span className="material-icons-outlined search-icon">search</span>
            <input 
              type="text" 
              placeholder="Search users..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              autoFocus
            />
          </div>
          <div className="dropdown-options-list">
            {filteredOptions.length > 0 ? (
              filteredOptions.map(opt => (
                <div 
                  key={opt.id} 
                  className="dropdown-option-item"
                  onClick={() => handleSelect(opt.id)}
                >
                  <div className="option-avatar" style={{ backgroundColor: getAvatarBg(opt.name) }}>
                    {getInitials(opt.name)}
                  </div>
                  <div className="option-info">
                    <div className="option-name">{opt.name}</div>
                    {opt.email && <div className="option-email">{opt.email}</div>}
                  </div>
                </div>
              ))
            ) : (
              <div className="no-options-found">No users found</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
