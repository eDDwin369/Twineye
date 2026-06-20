import React, { useState } from 'react';
import SearchableDropdown from './SearchableDropdown';


export default function DetailsDrawer({
  currentDetailId,
  currentDetailType,
  users,
  groups,
  activities,
  isDrawerOpen,
  setIsDrawerOpen,
  onAddGroupMember,
  onRemoveGroupMember
}) {
  const [activeTab, setActiveTab] = useState('details');

  const formatDate = (isoStr) => {
    if (!isoStr) return '—';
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

  if (!currentDetailId) {
    return (
      <aside className={`details-drawer ${isDrawerOpen ? '' : 'closed'}`}>
        <div className="drawer-header">
          <div className="drawer-title-row">
            <h2>Details</h2>
            <button className="icon-btn" onClick={() => setIsDrawerOpen(false)}>
              <span className="material-icons-outlined">close</span>
            </button>
          </div>
        </div>
        <div className="drawer-body">
          <div className="no-results" style={{ padding: '40px 0' }}>
            <span className="material-icons-outlined no-results-icon" style={{ fontSize: '48px' }}>info</span>
            <p className="no-results-title">No item selected</p>
            <p className="no-results-desc">Select a row or card to view details.</p>
          </div>
        </div>
      </aside>
    );
  }

  const isUser = currentDetailType === 'user';
  const user = isUser ? users.find(u => u.id === currentDetailId) : null;
  
  // Resolve regular group
  const group = isUser ? null : groups.find(g => g.id === currentDetailId);

  // Filter activities for this item
  const itemActs = activities.filter(act => act.targetId === currentDetailId);

  // Initials color styling for user
  let initials = 'U';
  let avatarBg = '#1a73e8';
  if (isUser && user) {
    initials = getUserInitials(user.name);
    const colorSeed = initials.charCodeAt(0) % 5;
    const colors = ['#1a73e8', '#ea4335', '#fbbc05', '#34a853', '#ab47bc'];
    avatarBg = colors[colorSeed];
  }

  const renderDetailsContent = () => {
    if (isUser && user) {
      const gNames = user.groups.map(gid => groups.find(x => x.id === gid)?.name).filter(Boolean);
      return (
        <div className="drawer-view">
          <div className="drawer-profile-sec">
            <div className="drawer-avatar" style={{ backgroundColor: avatarBg }}>{initials}</div>
            <div className="drawer-name">{user.name}</div>
            <div className="drawer-email">{user.email}</div>
            <span className={`status-pill ${user.status.toLowerCase()}`}>{user.status}</span>
          </div>

          <div className="detail-sec">
            <div className="detail-sec-title">User Properties</div>
            <div className="detail-row">
              <span className="detail-label">Roles</span>
              <span className="detail-value">{user.roles.join(', ') || 'No roles assigned'}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Department</span>
              <span className="detail-value">{user.department || '—'}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Office Location</span>
              <span className="detail-value">{user.office || '—'}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Group memberships</span>
              <span className="detail-value">{gNames.join(', ') || 'No groups'}</span>
            </div>
          </div>

          <div className="detail-sec">
            <div className="detail-sec-title">Activity Dates</div>
            <div className="detail-row">
              <span className="detail-label">Created on</span>
              <span className="detail-value">{formatDate(user.dateCreated)}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Last login</span>
              <span className="detail-value">{formatDate(user.lastLogin)}</span>
            </div>
          </div>
        </div>
      );
    } else if (!isUser && group) {
      // Resolve members dynamically
      const members = users.filter(u => u.groups.includes(group.id));

      // Resolve non-members (for regular group add memberships dropdown)
      const nonMembers = users.filter(u => !u.groups.includes(group.id));

      return (
        <div className="drawer-view">
          <div className="drawer-profile-sec">
            <div className="drawer-avatar" style={{ backgroundColor: '#f1f3f4', color: '#5f6368' }}>
              <span className="material-icons-outlined" style={{ fontSize: '32px' }}>
                groups
              </span>
            </div>
            <div className="drawer-name">{group.name}</div>
            <div className="drawer-email">{`Group ID: ${group.id}`}</div>
          </div>

          <div className="detail-sec">
            <div className="detail-sec-title">Description</div>
            <div style={{ fontSize: '13px', lineHeight: '1.4', color: 'var(--text-main)', marginBottom: '12px' }}>
              {group.description || 'No description provided.'}
            </div>
          </div>

          <div className="detail-sec">
            <div className="detail-sec-title">Created Date</div>
            <div className="detail-row">
              <span className="detail-label">Date Created</span>
              <span className="detail-value">{formatDate(group.dateCreated)}</span>
            </div>
          </div>

          <div className="detail-sec">
            <div className="detail-sec-title">Members ({members.length})</div>
            <div className="group-members-list" style={{ maxHeight: '230px', overflowY: 'auto', paddingTop: '8px' }}>
              {members.length > 0 ? (
                members.map(u => {
                  const uInitials = getUserInitials(u.name);
                  return (
                    <div className="user-name-cell" key={u.id} style={{ marginBottom: '10px', justifyContent: 'space-between', width: '100%' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div className="avatar-badge" style={{ width: '24px', height: '24px', fontSize: '11px' }}>{uInitials}</div>
                        <div>
                          <div className="user-name-title" style={{ fontSize: '13px' }}>{u.name}</div>
                          <div style={{ fontSize: '11px', color: '#5f6368' }}>{u.email}</div>
                        </div>
                      </div>
                      
                      {/* Action buttons inside listing */}
                      <div style={{ display: 'flex', alignItems: 'center' }} onClick={(e) => e.stopPropagation()}>
                        <button 
                          className="icon-btn" 
                          style={{ width: '28px', height: '28px' }}
                          onClick={() => onRemoveGroupMember(group.id, u.id)}
                          title={`Remove ${u.name} from group`}
                        >
                          <span className="material-icons-outlined" style={{ fontSize: '16px', color: 'var(--google-red-dark)' }}>close</span>
                        </button>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-sub" style={{ fontSize: '13px', fontStyle: 'italic' }}>
                  No members in this group.
                </div>
              )}
            </div>

            {/* Selector: Add new member to group */}
            {nonMembers.length > 0 && (
              <div style={{ marginTop: '16px', borderTop: '1px solid #f1f3f4', paddingTop: '12px' }}>
                <div style={{ fontSize: '11px', color: 'var(--text-sub)', marginBottom: '8px', fontWeight: '500' }}>ADD MEMBER TO GROUP</div>
                <SearchableDropdown 
                  placeholder="Select user to add..."
                  options={nonMembers.map(u => ({ id: u.id, name: u.name, email: u.email }))}
                  onSelect={(userId) => onAddGroupMember(group.id, userId)}
                  fullWidth={true}
                />
              </div>
            )}
          </div>
        </div>
      );
    }
    return null;
  };

  const renderActivityContent = () => {
    if (itemActs.length === 0) {
      return <div className="text-sub" style={{ fontSize: '13px', textAlign: 'center', padding: '20px 0' }}>No activity logged yet.</div>;
    }
    return (
      <div className="activity-timeline">
        {itemActs.map(act => {
          let actIcon = 'info';
          if (act.action.toLowerCase().includes('create')) actIcon = 'add_circle_outline';
          if (act.action.toLowerCase().includes('delete')) actIcon = 'delete_outline';
          if (act.action.toLowerCase().includes('update') || act.action.toLowerCase().includes('edit') || act.action.toLowerCase().includes('modified')) actIcon = 'edit';
          if (act.action.toLowerCase().includes('suspend') || act.action.toLowerCase().includes('status')) actIcon = 'block';
          if (act.action.toLowerCase().includes('group')) actIcon = 'group';

          return (
            <div className="activity-item" key={act.id}>
              <div className="activity-dot">
                <span className="material-icons-outlined">{actIcon}</span>
              </div>
              <div className="activity-details">
                <div className="activity-text">
                  <strong>{act.action}</strong> - {act.details}
                </div>
                <div className="activity-time">{formatDate(act.timestamp)}</div>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <aside className={`details-drawer ${isDrawerOpen ? '' : 'closed'}`}>
      <div className="drawer-header">
        <div className="drawer-title-row">
          <h2>{isUser ? 'User details' : 'Group details'}</h2>
          <button className="icon-btn" onClick={() => setIsDrawerOpen(false)}>
            <span className="material-icons-outlined">close</span>
          </button>
        </div>
        <div className="drawer-tabs">
          <button 
            className={`drawer-tab ${activeTab === 'details' ? 'active' : ''}`}
            onClick={() => setActiveTab('details')}
          >
            Details
          </button>
          <button 
            className={`drawer-tab ${activeTab === 'activity' ? 'active' : ''}`}
            onClick={() => setActiveTab('activity')}
          >
            Activity
          </button>
        </div>
      </div>

      <div className="drawer-body">
        {activeTab === 'details' ? renderDetailsContent() : renderActivityContent()}
      </div>
    </aside>
  );
}
