import React, { useState, useEffect } from 'react';

export default function UsersPane({
  users,
  groups,
  searchFilter,
  selectedUserIds,
  setSelectedUserIds,
  currentDetailId,
  setCurrentDetailId,
  setCurrentDetailType,
  isDrawerOpen,
  openUserModal,
  openConfirmDeleteDialog,
  viewMode,
  toggleUserStatus,
  openDetails
}) {
  const [sortColumn, setSortColumn] = useState('name');
  const [sortAsc, setSortAsc] = useState(true);
  const [activeMenuId, setActiveMenuId] = useState(null);

  // Close menus on click outside
  useEffect(() => {
    const closeMenu = (e) => {
      if (e.target.closest('.icon-btn') || e.target.closest('.action-menu-dropdown')) {
        return;
      }
      setActiveMenuId(null);
    };
    document.addEventListener('click', closeMenu);
    return () => document.removeEventListener('click', closeMenu);
  }, []);

  // Helper functions
  const formatDate = (isoStr) => {
    if (!isoStr) return 'Never';
    const date = new Date(isoStr);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays <= 1 && date.getDate() === now.getDate()) {
      return 'Today, ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diffDays <= 2 && date.getDate() === now.getDate() - 1) {
      return 'Yesterday, ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    return date.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const getUserInitials = (name) => {
    if (!name) return 'U';
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
  };

  // Sort and Filter Logic
  const filteredUsers = users.filter(user => {
    const query = searchFilter.toLowerCase();
    if (!query) return true;
    return (
      user.name.toLowerCase().includes(query) ||
      user.email.toLowerCase().includes(query) ||
      user.department.toLowerCase().includes(query) ||
      user.office.toLowerCase().includes(query) ||
      user.status.toLowerCase().includes(query) ||
      user.roles.some(r => r.toLowerCase().includes(query))
    );
  });

  const sortedUsers = [...filteredUsers].sort((a, b) => {
    let valA = (a[sortColumn] || '').toString().toLowerCase();
    let valB = (b[sortColumn] || '').toString().toLowerCase();

    if (sortColumn === 'roles') {
      valA = a.roles.join(', ').toLowerCase();
      valB = b.roles.join(', ').toLowerCase();
    } else if (sortColumn === 'groups') {
      const gNamesA = a.groups.map(gid => groups.find(x => x.id === gid)?.name || '').join(', ').toLowerCase();
      const gNamesB = b.groups.map(gid => groups.find(x => x.id === gid)?.name || '').join(', ').toLowerCase();
      valA = gNamesA;
      valB = gNamesB;
    }

    if (valA < valB) return sortAsc ? -1 : 1;
    if (valA > valB) return sortAsc ? 1 : -1;
    return 0;
  });

  // Checkbox interactions
  const handleSelectAll = (e) => {
    if (e.target.checked) {
      const allVisibleIds = sortedUsers.map(u => u.id);
      setSelectedUserIds(new Set(allVisibleIds));
    } else {
      setSelectedUserIds(new Set());
    }
  };

  const handleSelectRow = (userId, e) => {
    e.stopPropagation();
    const newSelected = new Set(selectedUserIds);
    if (newSelected.has(userId)) {
      newSelected.delete(userId);
    } else {
      newSelected.add(userId);
    }
    setSelectedUserIds(newSelected);
  };

  const handleRowClick = (userId, e) => {
    if (e.ctrlKey || e.metaKey) {
      const newSelected = new Set(selectedUserIds);
      if (newSelected.has(userId)) {
        newSelected.delete(userId);
      } else {
        newSelected.add(userId);
      }
      setSelectedUserIds(newSelected);
    } else {
      setSelectedUserIds(new Set([userId]));
      setCurrentDetailId(userId);
      setCurrentDetailType('user');
    }
  };

  const handleSortClick = (column) => {
    if (sortColumn === column) {
      setSortAsc(!sortAsc);
    } else {
      setSortColumn(column);
      setSortAsc(true);
    }
  };

  const getSortClass = (column) => {
    if (sortColumn !== column) return '';
    return sortAsc ? 'sorted-asc' : 'sorted-desc';
  };

  const toggleActionsMenu = (userId, e) => {
    e.stopPropagation();
    setActiveMenuId(activeMenuId === userId ? null : userId);
  };

  const allChecked = sortedUsers.length > 0 && selectedUserIds.size === sortedUsers.length;
  const someChecked = selectedUserIds.size > 0 && selectedUserIds.size < sortedUsers.length;

  if (sortedUsers.length === 0) {
    return (
      <div className="view-pane">
        <div className="no-results" style={{ display: 'flex' }}>
          <span className="material-icons-outlined no-results-icon">search_off</span>
          <p className="no-results-title">No matching users found</p>
          <p className="no-results-desc">Try checking your spelling or using different keywords</p>
        </div>
      </div>
    );
  }

  return (
    <div className="view-pane">
      {viewMode === 'list' ? (
        // --- LIST VIEW (TABLE) ---
        <div className="table-container">
          <table className="drive-table">
            <thead>
              <tr>
                <th className="col-checkbox">
                  <input 
                    type="checkbox" 
                    checked={allChecked}
                    ref={el => {
                      if (el) el.indeterminate = someChecked;
                    }}
                    onChange={handleSelectAll}
                  />
                </th>
                <th className={`col-name ${getSortClass('name')}`} onClick={() => handleSortClick('name')}>Name</th>
                <th className={`col-email ${getSortClass('email')}`} onClick={() => handleSortClick('email')}>Email</th>
                <th className={`col-status ${getSortClass('status')}`} onClick={() => handleSortClick('status')}>Status</th>
                <th className={`col-roles ${getSortClass('roles')}`} onClick={() => handleSortClick('roles')}>Roles</th>
                <th className={`col-groups ${getSortClass('groups')}`} onClick={() => handleSortClick('groups')}>Groups</th>
                <th className={`col-department ${getSortClass('department')}`} onClick={() => handleSortClick('department')}>Department</th>
                <th className={`col-office ${getSortClass('office')}`} onClick={() => handleSortClick('office')}>Office</th>
                <th className={`col-last-login ${getSortClass('lastLogin')}`} onClick={() => handleSortClick('lastLogin')}>Last Login</th>
              </tr>
            </thead>
            <tbody>
              {sortedUsers.map(user => {
                const isSelected = selectedUserIds.has(user.id);
                const initials = getUserInitials(user.name);
                const colorSeed = initials.charCodeAt(0) % 5;
                const colors = ['#1a73e8', '#ea4335', '#fbbc05', '#34a853', '#ab47bc'];
                const avatarBg = colors[colorSeed];

                return (
                  <tr 
                    key={user.id} 
                    className={isSelected ? 'selected' : ''}
                    onClick={(e) => handleRowClick(user.id, e)}
                  >
                    <td className="col-checkbox" onClick={(e) => e.stopPropagation()}>
                      <input 
                        type="checkbox" 
                        checked={isSelected}
                        onChange={(e) => handleSelectRow(user.id, e)}
                      />
                    </td>
                    <td>
                      <div className="user-name-cell">
                        <div className="avatar-badge" style={{ backgroundColor: avatarBg }}>{initials}</div>
                        <div>
                          <div className="user-name-title">{user.name}</div>
                        </div>
                      </div>
                    </td>
                    <td>{user.email}</td>
                    <td>
                      <span className={`status-text ${user.status.toLowerCase()}`}>{user.status}</span>
                    </td>
                    <td>
                      {user.roles.map((role, idx) => {
                        let roleClass = '';
                        if (role === 'Administrator') roleClass = 'admin';
                        if (role === 'Security Officer') roleClass = 'security';
                        return <span key={idx} className={`role-pill ${roleClass}`}>{role}</span>;
                      })}
                    </td>
                    <td>
                      {user.groups.length > 0 ? (
                        user.groups.map(gid => {
                          const gName = groups.find(x => x.id === gid)?.name;
                          return gName ? <span key={gid} className="group-badge">{gName}</span> : null;
                        })
                      ) : (
                        <span className="text-sub" style={{ fontSize: '12px', color: '#9aa0a6' }}>None</span>
                      )}
                    </td>
                    <td>{user.department || '—'}</td>
                    <td>{user.office || '—'}</td>
                    <td>{formatDate(user.lastLogin)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        // --- GRID VIEW (TILE / CARD VIEW) ---
        <div className="groups-grid">
          {sortedUsers.map(user => {
            const isSelected = selectedUserIds.has(user.id);
            const initials = getUserInitials(user.name);
            const colorSeed = initials.charCodeAt(0) % 5;
            const colors = ['#1a73e8', '#ea4335', '#fbbc05', '#34a853', '#ab47bc'];
            const avatarBg = colors[colorSeed];

            return (
              <div 
                key={user.id} 
                className={`group-card ${isSelected ? 'selected' : ''}`}
                onClick={(e) => handleRowClick(user.id, e)}
                style={{ minHeight: '170px' }}
              >
                <div className="group-card-header">
                  <div className="avatar-badge" style={{ backgroundColor: avatarBg, width: '40px', height: '40px', fontSize: '18px' }}>
                    {initials}
                  </div>
                </div>

                <div className="group-title" style={{ marginTop: '8px' }}>{user.name}</div>
                <div style={{ fontSize: '12px', color: 'var(--text-sub)', marginBottom: '8px', wordBreak: 'break-all' }}>{user.email}</div>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flexGrow: 1, fontSize: '12px', color: 'var(--text-main)', marginBottom: '12px' }}>
                  {user.department && <div><span style={{ color: 'var(--text-sub)' }}>Dept:</span> {user.department}</div>}
                  {user.office && <div><span style={{ color: 'var(--text-sub)' }}>Office:</span> {user.office}</div>}
                  <div><span style={{ color: 'var(--text-sub)' }}>Last Login:</span> {formatDate(user.lastLogin)}</div>
                  <div>
                    <span style={{ color: 'var(--text-sub)' }}>Status:</span>{' '}
                    <span className={`status-text ${user.status.toLowerCase()}`}>{user.status}</span>
                  </div>
                </div>

                <div className="group-footer" style={{ flexWrap: 'wrap', gap: '4px', paddingTop: '8px' }}>
                  {user.roles.map((role, idx) => (
                    <span key={idx} className="role-pill" style={{ margin: '0', fontSize: '10px', padding: '2px 6px' }}>{role}</span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
