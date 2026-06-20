import React, { useState, useEffect } from 'react';
import SearchableDropdown from './SearchableDropdown';


export default function GroupsPane({
  users,
  groups,
  searchFilter,
  selectedGroupIds,
  setSelectedGroupIds,
  currentDetailId,
  setCurrentDetailId,
  setCurrentDetailType,
  openGroupModal,
  openConfirmDeleteDialog,
  viewMode,
  openDetails,
  onAddGroupMember
}) {
  const [activeMenuId, setActiveMenuId] = useState(null);
  const [sortColumn, setSortColumn] = useState('name');
  const [sortAsc, setSortAsc] = useState(true);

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

  const formatDate = (isoStr) => {
    if (!isoStr) return '—';
    const date = new Date(isoStr);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays <= 1 && date.getDate() === now.getDate()) {
      return 'Today';
    } else if (diffDays <= 2 && date.getDate() === now.getDate() - 1) {
      return 'Yesterday';
    }
    return date.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const filteredGroups = groups.filter(group => {
    const query = searchFilter.toLowerCase();
    if (!query) return true;
    return (
      group.name.toLowerCase().includes(query) ||
      (group.description || '').toLowerCase().includes(query)
    );
  });

  // Sorting
  const sortedGroups = [...filteredGroups].sort((a, b) => {
    let valA = (a[sortColumn] || '').toString().toLowerCase();
    let valB = (b[sortColumn] || '').toString().toLowerCase();

    if (sortColumn === 'members') {
      const countA = users.filter(u => u.groups.includes(a.id)).length;
      const countB = users.filter(u => u.groups.includes(b.id)).length;
      return sortAsc ? countA - countB : countB - countA;
    }

    if (valA < valB) return sortAsc ? -1 : 1;
    if (valA > valB) return sortAsc ? 1 : -1;
    return 0;
  });

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      const allVisibleIds = sortedGroups.map(g => g.id);
      setSelectedGroupIds(new Set(allVisibleIds));
    } else {
      setSelectedGroupIds(new Set());
    }
  };

  const handleSelectRow = (groupId, e) => {
    e.stopPropagation();
    const newSelected = new Set(selectedGroupIds);
    if (newSelected.has(groupId)) {
      newSelected.delete(groupId);
    } else {
      newSelected.add(groupId);
    }
    setSelectedGroupIds(newSelected);
  };

  const handleCardClick = (groupId, e) => {
    if (e.ctrlKey || e.metaKey) {
      const newSelected = new Set(selectedGroupIds);
      if (newSelected.has(groupId)) {
        newSelected.delete(groupId);
      } else {
        newSelected.add(groupId);
      }
      setSelectedGroupIds(newSelected);
    } else {
      setSelectedGroupIds(new Set([groupId]));
      setCurrentDetailId(groupId);
      setCurrentDetailType('group');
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

  const allChecked = sortedGroups.length > 0 && selectedGroupIds.size === sortedGroups.length;
  const someChecked = selectedGroupIds.size > 0 && selectedGroupIds.size < sortedGroups.length;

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
                <th className={`col-name ${getSortClass('name')}`} onClick={() => handleSortClick('name')}>Group Name</th>
                <th className={`col-desc ${getSortClass('description')}`} onClick={() => handleSortClick('description')}>Description</th>
                <th className={`col-members ${getSortClass('members')}`} onClick={() => handleSortClick('members')}>Members</th>
                <th className={`col-last-login ${getSortClass('dateCreated')}`} onClick={() => handleSortClick('dateCreated')}>Created Date</th>
              </tr>
            </thead>
            <tbody>
              {sortedGroups.map(group => {
                const isSelected = selectedGroupIds.has(group.id);
                const memberCount = users.filter(u => u.groups.includes(group.id)).length;

                return (
                  <tr 
                    key={group.id} 
                    className={isSelected ? 'selected' : ''}
                    onClick={(e) => handleCardClick(group.id, e)}
                  >
                    <td className="col-checkbox" onClick={(e) => e.stopPropagation()}>
                      <input 
                        type="checkbox" 
                        checked={isSelected}
                        onChange={(e) => handleSelectRow(group.id, e)}
                      />
                    </td>
                    <td>
                      <div className="user-name-cell">
                        <div className="avatar-badge" style={{ backgroundColor: '#f1f3f4', color: '#5f6368' }}>
                          <span className="material-icons-outlined" style={{ fontSize: '18px' }}>
                            groups
                          </span>
                        </div>
                        <div className="user-name-title">
                          {group.name}
                        </div>
                      </div>
                    </td>
                    <td style={{ maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis' }}>{group.description || '—'}</td>
                    <td>
                      {memberCount === 0 ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }} onClick={(e) => e.stopPropagation()}>
                          <span style={{ color: 'var(--text-sub)' }}>0 members</span>
                          <SearchableDropdown 
                            placeholder="+ Add user"
                            options={users.map(u => ({ id: u.id, name: u.name, email: u.email }))}
                            onSelect={(userId) => onAddGroupMember(group.id, userId)}
                            triggerStyle={{
                              fontSize: '11px',
                              padding: '2px 6px',
                              height: '24px'
                            }}
                          />
                        </div>
                      ) : (
                        <span>{memberCount} {memberCount === 1 ? 'member' : 'members'}</span>
                      )}
                    </td>
                    <td>{formatDate(group.dateCreated)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        // --- GRID VIEW (CARDS) ---
        <div className="groups-grid">
          {sortedGroups.map(group => {
            const memberCount = users.filter(u => u.groups.includes(group.id)).length;
            const isSelected = selectedGroupIds.has(group.id);

            return (
              <div 
                key={group.id} 
                className={`group-card ${isSelected ? 'selected' : ''}`}
                onClick={(e) => handleCardClick(group.id, e)}
              >
                <div className="group-card-header">
                  <div className="group-icon-circle">
                    <span className="material-icons-outlined">
                      groups
                    </span>
                  </div>
                </div>
                <div className="group-title">{group.name}</div>
                <div className="group-desc">{group.description || 'No description provided.'}</div>
                <div className="group-footer">
                  {memberCount === 0 ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }} onClick={(e) => e.stopPropagation()}>
                      <span className="material-icons-outlined" style={{ fontSize: '16px', color: 'var(--text-sub)' }}>people</span>
                      <SearchableDropdown 
                        placeholder="+ Add user"
                        options={users.map(u => ({ id: u.id, name: u.name, email: u.email }))}
                        onSelect={(userId) => onAddGroupMember(group.id, userId)}
                        triggerStyle={{
                          fontSize: '11px',
                          padding: '2px 6px',
                          height: '24px'
                        }}
                      />
                    </div>
                  ) : (
                    <div className="group-members-count">
                      <span className="material-icons-outlined" style={{ fontSize: '16px' }}>people</span>
                      <span>{memberCount} {memberCount === 1 ? 'member' : 'members'}</span>
                    </div>
                  )}
                  <div className="group-created-date">{formatDate(group.dateCreated)}</div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
