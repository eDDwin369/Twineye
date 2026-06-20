import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import UsersPane from './components/UsersPane';
import GroupsPane from './components/GroupsPane';
import DetailsDrawer from './components/DetailsDrawer';
import { UserModal, GroupModal, ConfirmDialog } from './components/Modals';

// --- MOCK DATABASE DEFINITIONS ---
const DEFAULT_GROUPS = [
  { id: 'g-admin', name: 'Administrators', description: 'System administrators with full workspace configurations.', dateCreated: '2025-01-10T08:30:00Z' },
  { id: 'g-eng', name: 'Engineering', description: 'Core software engineering and development teams.', dateCreated: '2025-01-15T09:15:00Z' },
  { id: 'g-ux', name: 'UX Design', description: 'User experience designers and user researchers.', dateCreated: '2025-01-20T11:00:00Z' },
  { id: 'g-hr', name: 'HR & Finance', description: 'Human resources, recruiting, payroll, and billing.', dateCreated: '2025-02-01T14:45:00Z' },
  { id: 'g-ops', name: 'Operations', description: 'IT operations, security response, and facilities.', dateCreated: '2025-02-10T10:00:00Z' }
];

const DEFAULT_USERS = [
  {
    id: 'u-1',
    name: 'Ryan Al-Sharieh',
    email: 'ryan@twineye.com',
    roles: ['Administrator', 'Editor'],
    groups: ['g-admin', 'g-eng'],
    department: 'Engineering',
    office: 'San Francisco',
    lastLogin: '2026-06-20T10:24:00Z',
    status: 'Active',
    dateCreated: '2025-01-12T10:00:00Z'
  },
  {
    id: 'u-2',
    name: 'Edwin Antony',
    email: 'edwin@twineye.com',
    roles: ['Editor'],
    groups: ['g-ux'],
    department: 'Design',
    office: 'London',
    lastLogin: '2026-06-19T17:45:00Z',
    status: 'Active',
    dateCreated: '2025-01-20T11:30:00Z'
  },
  {
    id: 'u-3',
    name: 'Sanvithi Saya',
    email: 'sanvithi@twineye.com',
    roles: ['Viewer'],
    groups: ['g-ux'],
    department: 'Product Management',
    office: 'Bangalore',
    lastLogin: '2026-06-20T08:12:00Z',
    status: 'Active',
    dateCreated: '2025-02-05T09:00:00Z'
  },
  {
    id: 'u-4',
    name: 'Alice Johnson',
    email: 'alice@twineye.com',
    roles: ['Administrator'],
    groups: ['g-admin', 'g-hr'],
    department: 'People Operations',
    office: 'New York',
    lastLogin: '2026-06-18T14:20:00Z',
    status: 'Active',
    dateCreated: '2025-02-02T15:00:00Z'
  },
  {
    id: 'u-5',
    name: 'Bob Smith',
    email: 'bob@twineye.com',
    roles: ['Viewer'],
    groups: ['g-hr'],
    department: 'Finance',
    office: 'San Francisco',
    lastLogin: '2026-06-02T11:00:00Z',
    status: 'Suspended',
    dateCreated: '2025-02-12T11:00:00Z'
  },
  {
    id: 'u-6',
    name: 'Carol White',
    email: 'carol@twineye.com',
    roles: ['Editor'],
    groups: ['g-eng'],
    department: 'Engineering',
    office: 'Bangalore',
    lastLogin: '2026-06-04T09:30:00Z',
    status: 'Pending',
    dateCreated: '2026-06-04T09:30:00Z'
  },
  {
    id: 'u-7',
    name: 'David Green',
    email: 'david@twineye.com',
    roles: ['Editor'],
    groups: ['g-eng'],
    department: 'Engineering',
    office: 'San Francisco',
    lastLogin: '2026-06-20T12:00:00Z',
    status: 'Active',
    dateCreated: '2025-03-01T10:00:00Z'
  },
  {
    id: 'u-8',
    name: 'Eva Black',
    email: 'eva@twineye.com',
    roles: ['Security Officer', 'Editor'],
    groups: ['g-admin', 'g-ops'],
    department: 'Information Security',
    office: 'London',
    lastLogin: '2026-06-20T15:33:00Z',
    status: 'Active',
    dateCreated: '2025-02-15T09:00:00Z'
  }
];

const DEFAULT_ACTIVITIES = [
  { id: 'act-1', targetId: 'u-1', type: 'user', action: 'Created', timestamp: '2025-01-12T10:00:00Z', details: 'User account created during initial setup.' },
  { id: 'act-2', targetId: 'u-1', type: 'user', action: 'Group assignment', timestamp: '2025-01-12T10:05:00Z', details: 'Added to groups: Administrators, Engineering.' },
  { id: 'act-3', targetId: 'u-2', type: 'user', action: 'Created', timestamp: '2025-01-20T11:30:00Z', details: 'User account created by Administrator.' },
  { id: 'act-4', targetId: 'g-ux', type: 'group', action: 'Created', timestamp: '2025-01-20T11:00:00Z', details: 'Group created by Administrator.' },
  { id: 'act-5', targetId: 'u-5', type: 'user', action: 'Suspended', timestamp: '2026-06-02T11:05:00Z', details: 'Account suspended due to inactive policy violation.' }
];

export default function App() {
  // Database States
  const [users, setUsers] = useState([]);
  const [groups, setGroups] = useState([]);
  const [activities, setActivities] = useState([]);

  // UI States
  const [currentTab, setCurrentTab] = useState('users');
  const [searchFilter, setSearchFilter] = useState('');
  const [selectedUserIds, setSelectedUserIds] = useState(new Set());
  const [selectedGroupIds, setSelectedGroupIds] = useState(new Set());
  const [currentDetailId, setCurrentDetailId] = useState(null);
  const [currentDetailType, setCurrentDetailType] = useState('user');
  const [isDrawerOpen, setIsDrawerOpen] = useState(true);
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'grid'

  // Modals Visibility
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [userModalMode, setUserModalMode] = useState('add');
  const [editUserId, setEditUserId] = useState(null);

  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
  const [groupModalMode, setGroupModalMode] = useState('add');
  const [editGroupId, setEditGroupId] = useState(null);

  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isToolbarMenuOpen, setIsToolbarMenuOpen] = useState(false);

  useEffect(() => {
    const closeToolbarMenu = (e) => {
      if (e.target.closest('.toolbar-more-btn') || e.target.closest('.toolbar-menu-dropdown')) {
        return;
      }
      setIsToolbarMenuOpen(false);
    };
    document.addEventListener('click', closeToolbarMenu);
    return () => document.removeEventListener('click', closeToolbarMenu);
  }, []);

  // --- INITIALIZATION ---
  useEffect(() => {
    const localUsers = localStorage.getItem('twineye_react_users');
    const localGroups = localStorage.getItem('twineye_react_groups');
    const localActs = localStorage.getItem('twineye_react_activities');

    const loadedUsers = localUsers ? JSON.parse(localUsers) : DEFAULT_USERS;
    const loadedGroups = localGroups ? JSON.parse(localGroups) : DEFAULT_GROUPS;
    const loadedActs = localActs ? JSON.parse(localActs) : DEFAULT_ACTIVITIES;

    setUsers(loadedUsers);
    setGroups(loadedGroups);
    setActivities(loadedActs);

    if (loadedUsers.length > 0) {
      setCurrentDetailId(loadedUsers[0].id);
      setCurrentDetailType('user');
    }
  }, []);

  // --- PERSISTENCE UTILITIES ---
  const saveState = (newUsers, newGroups, newActs) => {
    setUsers(newUsers);
    setGroups(newGroups);
    setActivities(newActs);
    localStorage.setItem('twineye_react_users', JSON.stringify(newUsers));
    localStorage.setItem('twineye_react_groups', JSON.stringify(newGroups));
    localStorage.setItem('twineye_react_activities', JSON.stringify(newActs));
  };

  const logActivity = (targetId, type, action, details, currentActs = activities) => {
    const newAct = {
      id: 'act-' + Date.now(),
      targetId,
      type,
      action,
      timestamp: new Date().toISOString(),
      details
    };
    const updatedActs = [newAct, ...currentActs];
    return updatedActs;
  };

  // --- TAB ROUTING TRIGGER ---
  const handleTabChange = (tabName) => {
    setCurrentTab(tabName);
    setSelectedUserIds(new Set());
    setSelectedGroupIds(new Set());
    setSearchFilter('');

    if (tabName === 'users') {
      if (users.length > 0) {
        setCurrentDetailId(users[0].id);
        setCurrentDetailType('user');
      } else {
        setCurrentDetailId(null);
      }
    } else {
      if (groups.length > 0) {
        setCurrentDetailId(groups[0].id);
        setCurrentDetailType('group');
      } else {
        setCurrentDetailId(null);
      }
    }
  };

  // --- SELECTION UTILITIES ---
  const clearSelections = () => {
    setSelectedUserIds(new Set());
    setSelectedGroupIds(new Set());
    setIsToolbarMenuOpen(false);
  };

  const getSelectedCount = () => {
    return currentTab === 'users' ? selectedUserIds.size : selectedGroupIds.size;
  };

  // --- USER FORM ACTIONS ---
  const openUserModal = (userId = null) => {
    if (userId) {
      setUserModalMode('edit');
      setEditUserId(userId);
    } else {
      setUserModalMode('add');
      setEditUserId(null);
    }
    setIsUserModalOpen(true);
  };

  const handleSaveUser = (userData) => {
    let updatedUsers = [...users];
    let updatedActs = [...activities];

    if (userModalMode === 'add') {
      const newUser = {
        ...userData,
        lastLogin: null,
        dateCreated: new Date().toISOString()
      };
      updatedUsers = [newUser, ...updatedUsers];
      updatedActs = logActivity(newUser.id, 'user', 'Account created', `Created user account with status: ${newUser.status}.`, updatedActs);
      
      setCurrentDetailId(newUser.id);
      setCurrentDetailType('user');
    } else {
      // Edit mode
      const idx = updatedUsers.findIndex(u => u.id === userData.id);
      if (idx !== -1) {
        const prev = updatedUsers[idx];
        let diffs = [];
        if (prev.name !== userData.name) diffs.push(`Name: "${prev.name}" ➔ "${userData.name}"`);
        if (prev.email !== userData.email) diffs.push(`Email: "${prev.email}" ➔ "${userData.email}"`);
        if (prev.status !== userData.status) diffs.push(`Status: "${prev.status}" ➔ "${userData.status}"`);

        updatedUsers[idx] = {
          ...prev,
          name: userData.name,
          email: userData.email,
          department: userData.department,
          office: userData.office,
          status: userData.status,
          roles: userData.roles,
          groups: userData.groups
        };
        updatedActs = logActivity(userData.id, 'user', 'Details modified', diffs.join(', ') || 'Updated roles/group memberships.', updatedActs);
        
        setCurrentDetailId(userData.id);
        setCurrentDetailType('user');
      }
    }

    saveState(updatedUsers, groups, updatedActs);
    setIsUserModalOpen(false);
    clearSelections();
  };

  // --- GROUP FORM ACTIONS ---
  const openGroupModal = (groupId = null) => {
    if (groupId) {
      setGroupModalMode('edit');
      setEditGroupId(groupId);
    } else {
      setGroupModalMode('add');
      setEditGroupId(null);
    }
    setIsGroupModalOpen(true);
  };

  const handleSaveGroup = (groupData) => {
    let updatedGroups = [...groups];
    let updatedActs = [...activities];
    const groupId = groupModalMode === 'add' ? 'g-' + Date.now() : groupData.id;

    if (groupModalMode === 'add') {
      const newGroup = {
        id: groupId,
        name: groupData.name,
        description: groupData.description,
        dateCreated: new Date().toISOString()
      };
      updatedGroups = [...updatedGroups, newGroup];
      updatedActs = logActivity(groupId, 'group', 'Created group', `Created group "${newGroup.name}".`, updatedActs);
      
      setCurrentDetailId(groupId);
      setCurrentDetailType('group');
    } else {
      // Edit
      const idx = updatedGroups.findIndex(g => g.id === groupId);
      if (idx !== -1) {
        const prev = updatedGroups[idx];
        updatedGroups[idx] = {
          ...prev,
          name: groupData.name,
          description: groupData.description
        };
        updatedActs = logActivity(groupId, 'group', 'Modified group', `Updated details for group "${prev.name}" (now: "${groupData.name}").`, updatedActs);
        
        setCurrentDetailId(groupId);
        setCurrentDetailType('group');
      }
    }

    // Update member user accounts to match selected list
    const selectedMembers = groupData.members || [];
    const updatedUsers = users.map(user => {
      const isMember = selectedMembers.includes(user.id);
      const hasGroup = user.groups.includes(groupId);

      if (isMember && !hasGroup) {
        return { ...user, groups: [...user.groups, groupId] };
      } else if (!isMember && hasGroup) {
        return { ...user, groups: user.groups.filter(id => id !== groupId) };
      }
      return user;
    });

    saveState(updatedUsers, updatedGroups, updatedActs);
    setIsGroupModalOpen(false);
    clearSelections();
  };

  // --- DELETE LOGIC ---
  const handleConfirmDelete = () => {
    let updatedUsers = [...users];
    let updatedGroups = [...groups];
    let updatedActs = [...activities];
    let detailCleared = false;

    if (currentTab === 'users') {
      selectedUserIds.forEach(uid => {
        const u = updatedUsers.find(x => x.id === uid);
        if (u) {
          updatedUsers = updatedUsers.filter(x => x.id !== uid);
          updatedActs = logActivity(uid, 'user', 'Deleted account', `Deleted user account "${u.name}".`, updatedActs);
          if (currentDetailId === uid) detailCleared = true;
        }
      });
      setSelectedUserIds(new Set());
    } else {
      // Deleting groups
      selectedGroupIds.forEach(gid => {
        const g = updatedGroups.find(x => x.id === gid);
        if (g) {
          updatedGroups = updatedGroups.filter(x => x.id !== gid);
          
          // Clear membership from all users
          updatedUsers = updatedUsers.map(user => ({
            ...user,
            groups: user.groups.filter(id => id !== gid)
          }));

          updatedActs = logActivity(gid, 'group', 'Deleted group', `Deleted group "${g.name}".`, updatedActs);
          if (currentDetailId === gid) detailCleared = true;
        }
      });
      setSelectedGroupIds(new Set());
    }

    if (detailCleared) {
      if (currentTab === 'users' && updatedUsers.length > 0) {
        setCurrentDetailId(updatedUsers[0].id);
      } else if (currentTab === 'groups' && updatedGroups.length > 0) {
        setCurrentDetailId(updatedGroups[0].id);
      } else {
        setCurrentDetailId(null);
      }
    }

    saveState(updatedUsers, updatedGroups, updatedActs);
    setIsConfirmOpen(false);
  };

  // --- SELECTION BULK ACTIONS ---
  const handleToggleBulkStatus = () => {
    if (currentTab !== 'users') return;
    
    let updatedUsers = [...users];
    let updatedActs = [...activities];

    selectedUserIds.forEach(uid => {
      const idx = updatedUsers.findIndex(x => x.id === uid);
      if (idx !== -1) {
        const u = updatedUsers[idx];
        const oldStatus = u.status;
        const newStatus = oldStatus === 'Active' ? 'Suspended' : 'Active';
        
        updatedUsers[idx] = {
          ...u,
          status: newStatus
        };
        updatedActs = logActivity(uid, 'user', 'Status toggle', `Changed status from ${oldStatus} to ${newStatus}.`, updatedActs);
      }
    });

    saveState(updatedUsers, groups, updatedActs);
    setSelectedUserIds(new Set());
  };

  const handleEditSelected = () => {
    const selectedCount = getSelectedCount();
    if (selectedCount !== 1) return;

    if (currentTab === 'users') {
      const selectId = Array.from(selectedUserIds)[0];
      openUserModal(selectId);
    } else {
      const selectId = Array.from(selectedGroupIds)[0];
      openGroupModal(selectId);
    }
  };

  const handleAddGroupMember = (groupId, userId) => {
    const updatedUsers = users.map(u => {
      if (u.id === userId) {
        if (!u.groups.includes(groupId)) {
          return { ...u, groups: [...u.groups, groupId] };
        }
      }
      return u;
    });

    const user = users.find(x => x.id === userId);
    const group = groups.find(x => x.id === groupId);
    const updatedActs = logActivity(userId, 'user', 'Group membership', `Added user "${user ? user.name : userId}" to group "${group ? group.name : groupId}".`);

    saveState(updatedUsers, groups, updatedActs);
  };

  const handleRemoveGroupMember = (groupId, userId) => {
    const updatedUsers = users.map(u => {
      if (u.id === userId) {
        return { ...u, groups: u.groups.filter(id => id !== groupId) };
      }
      return u;
    });

    const user = users.find(x => x.id === userId);
    const group = groups.find(x => x.id === groupId);
    const updatedActs = logActivity(userId, 'user', 'Group membership', `Removed user "${user ? user.name : userId}" from group "${group ? group.name : groupId}".`);

    saveState(updatedUsers, groups, updatedActs);
  };

  const toggleUserStatus = (userId) => {
    const updatedUsers = users.map(u => {
      if (u.id === userId) {
        const oldStatus = u.status;
        const newStatus = oldStatus === 'Active' ? 'Suspended' : 'Active';
        return { ...u, status: newStatus };
      }
      return u;
    });

    const user = users.find(x => x.id === userId);
    const oldStatus = user ? user.status : '';
    const newStatus = oldStatus === 'Active' ? 'Suspended' : 'Active';
    const updatedActs = logActivity(userId, 'user', 'Status toggle', `Changed status from ${oldStatus} to ${newStatus}.`);

    saveState(updatedUsers, groups, updatedActs);
  };

  const openDetails = (id, type) => {
    setCurrentDetailId(id);
    setCurrentDetailType(type);
    setIsDrawerOpen(true);
  };

  const selectedCount = getSelectedCount();
  const selectedUser = userModalMode === 'edit' ? users.find(u => u.id === editUserId) : null;
  const selectedGroup = groupModalMode === 'edit' ? groups.find(g => g.id === editGroupId) : null;

  const activeSelectedUserId = currentTab === 'users' && selectedUserIds.size === 1 ? Array.from(selectedUserIds)[0] : null;
  const activeSelectedUser = activeSelectedUserId ? users.find(u => u.id === activeSelectedUserId) : null;
  const activeSelectedGroupId = currentTab === 'groups' && selectedGroupIds.size === 1 ? Array.from(selectedGroupIds)[0] : null;
  const activeSelectedGroup = activeSelectedGroupId ? groups.find(g => g.id === activeSelectedGroupId) : null;

  return (
    <div className="app-container">
      {/* Header */}
      <Header searchFilter={searchFilter} setSearchFilter={setSearchFilter} />

      {/* Workspace */}
      <div className="app-workspace">
        {/* Sidebar */}
        <Sidebar 
          currentTab={currentTab} 
          setCurrentTab={handleTabChange} 
          users={users} 
        />

        {/* Content Pane */}
        <main className="app-content-wrapper">
          {/* Action Toolbar */}
          <div className="content-toolbar">
            {selectedCount > 0 ? (
              // Selection Toolbar Actions
              <div className="toolbar-selection-section">
                <div className="selection-info">
                  <button className="icon-btn" onClick={clearSelections} title="Clear selection">
                    <span className="material-icons-outlined">close</span>
                  </button>
                  <span>{selectedCount} selected</span>
                </div>
                <div className="selection-buttons">
                  {selectedCount === 1 && (
                    <button 
                      className="icon-btn" 
                      onClick={() => {
                        if (currentTab === 'users') {
                          openDetails(activeSelectedUserId, 'user');
                        } else {
                          openDetails(activeSelectedGroupId, 'group');
                        }
                      }} 
                      title="View details"
                    >
                      <span className="material-icons-outlined">visibility</span>
                    </button>
                  )}
                  {selectedCount === 1 && (
                    <button className="icon-btn" onClick={handleEditSelected} title="Edit details">
                      <span className="material-icons-outlined">edit</span>
                    </button>
                  )}
                  <button className="icon-btn" onClick={() => setIsConfirmOpen(true)} title="Delete">
                    <span className="material-icons-outlined">delete</span>
                  </button>
                  {currentTab === 'users' && (
                    <button className="icon-btn" onClick={handleToggleBulkStatus} title="Change status (Active/Suspended)">
                      <span className="material-icons-outlined">block</span>
                    </button>
                  )}
                  <div style={{ position: 'relative' }}>
                    <button 
                      className="icon-btn toolbar-more-btn" 
                      onClick={() => setIsToolbarMenuOpen(!isToolbarMenuOpen)} 
                      title="More options"
                    >
                      <span className="material-icons-outlined">more_vert</span>
                    </button>
                    {isToolbarMenuOpen && (
                      <div className="action-menu-dropdown toolbar-menu-dropdown" style={{ top: '40px', right: '0', width: '160px' }}>
                        {selectedCount === 1 ? (
                          <>
                            <button 
                              className="dropdown-item" 
                              onClick={() => { 
                                setIsToolbarMenuOpen(false); 
                                handleEditSelected(); 
                              }}
                            >
                              <span className="material-icons-outlined" style={{ fontSize: '18px' }}>edit</span>
                              <span>Edit</span>
                            </button>
                            {currentTab === 'users' && activeSelectedUser && (
                              <button 
                                className="dropdown-item" 
                                onClick={() => { 
                                  setIsToolbarMenuOpen(false); 
                                  toggleUserStatus(activeSelectedUserId); 
                                }}
                              >
                                <span className="material-icons-outlined" style={{ fontSize: '18px' }}>block</span>
                                <span>{activeSelectedUser.status === 'Active' ? 'Suspend' : 'Activate'}</span>
                              </button>
                            )}
                            <button 
                              className="dropdown-item" 
                              style={{ color: 'var(--google-red-dark)' }}
                              onClick={() => { 
                                setIsToolbarMenuOpen(false); 
                                setIsConfirmOpen(true); 
                              }}
                            >
                              <span className="material-icons-outlined" style={{ fontSize: '18px', color: 'inherit' }}>delete</span>
                              <span>Delete</span>
                            </button>
                          </>
                        ) : (
                          <>
                            {currentTab === 'users' && (
                              <button 
                                className="dropdown-item" 
                                onClick={() => { 
                                  setIsToolbarMenuOpen(false); 
                                  handleToggleBulkStatus(); 
                                }}
                              >
                                <span className="material-icons-outlined" style={{ fontSize: '18px' }}>block</span>
                                <span>Toggle Status</span>
                              </button>
                            )}
                            <button 
                              className="dropdown-item" 
                              style={{ color: 'var(--google-red-dark)' }}
                              onClick={() => { 
                                setIsToolbarMenuOpen(false); 
                                setIsConfirmOpen(true); 
                              }}
                            >
                              <span className="material-icons-outlined" style={{ fontSize: '18px', color: 'inherit' }}>delete</span>
                              <span>Delete Selected</span>
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              // Standard View Toolbar Actions
              <>
                <div className="toolbar-title-section">
                  <h1 className="toolbar-title">{currentTab === 'users' ? 'Users' : 'Groups'}</h1>
                </div>
                <div className="toolbar-actions-section">
                  {currentTab === 'users' ? (
                    <button 
                      className="btn btn-primary" 
                      onClick={() => openUserModal()}
                      style={{ 
                        marginRight: '8px', 
                        padding: '6px 16px', 
                        height: '36px', 
                        display: 'inline-flex', 
                        alignItems: 'center', 
                        gap: '8px',
                        fontSize: '13px'
                      }}
                    >
                      <span className="material-icons-outlined" style={{ fontSize: '18px' }}>person_add</span>
                      <span>Add user</span>
                    </button>
                  ) : (
                    <button 
                      className="btn btn-primary" 
                      onClick={() => openGroupModal()}
                      style={{ 
                        marginRight: '8px', 
                        padding: '6px 16px', 
                        height: '36px', 
                        display: 'inline-flex', 
                        alignItems: 'center', 
                        gap: '8px',
                        fontSize: '13px'
                      }}
                    >
                      <span className="material-icons-outlined" style={{ fontSize: '18px' }}>group_add</span>
                      <span>Add group</span>
                    </button>
                  )}
                  <button 
                    className="icon-btn" 
                    title={viewMode === 'list' ? 'Grid view' : 'List view'}
                    onClick={() => setViewMode(viewMode === 'list' ? 'grid' : 'list')}
                  >
                    <span className="material-icons-outlined">
                      {viewMode === 'list' ? 'grid_view' : 'view_list'}
                    </span>
                  </button>
                  <button 
                    className={`icon-btn ${isDrawerOpen ? 'active' : ''}`} 
                    onClick={() => setIsDrawerOpen(!isDrawerOpen)}
                    title="View details"
                  >
                    <span className="material-icons-outlined">info</span>
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Central Body Content */}
          <div className="content-body">
            {currentTab === 'users' ? (
              <UsersPane 
                users={users}
                groups={groups}
                searchFilter={searchFilter}
                selectedUserIds={selectedUserIds}
                setSelectedUserIds={setSelectedUserIds}
                currentDetailId={currentDetailId}
                setCurrentDetailId={setCurrentDetailId}
                setCurrentDetailType={setCurrentDetailType}
                isDrawerOpen={isDrawerOpen}
                openUserModal={openUserModal}
                openConfirmDeleteDialog={() => setIsConfirmOpen(true)}
                viewMode={viewMode}
                toggleUserStatus={toggleUserStatus}
                openDetails={openDetails}
              />
            ) : (
              <GroupsPane 
                users={users}
                groups={groups}
                searchFilter={searchFilter}
                selectedGroupIds={selectedGroupIds}
                setSelectedGroupIds={setSelectedGroupIds}
                currentDetailId={currentDetailId}
                setCurrentDetailId={setCurrentDetailId}
                setCurrentDetailType={setCurrentDetailType}
                openGroupModal={openGroupModal}
                openConfirmDeleteDialog={() => setIsConfirmOpen(true)}
                viewMode={viewMode}
                openDetails={openDetails}
                onAddGroupMember={handleAddGroupMember}
              />
            )}
          </div>
        </main>

        {/* Details Drawer */}
        <DetailsDrawer 
          currentDetailId={currentDetailId}
          currentDetailType={currentDetailType}
          users={users}
          groups={groups}
          activities={activities}
          isDrawerOpen={isDrawerOpen}
          setIsDrawerOpen={setIsDrawerOpen}
          onAddGroupMember={handleAddGroupMember}
          onRemoveGroupMember={handleRemoveGroupMember}
        />
      </div>

      {/* Modals & Dialog overlays */}
      <UserModal 
        isOpen={isUserModalOpen}
        onClose={() => setIsUserModalOpen(false)}
        onSave={handleSaveUser}
        mode={userModalMode}
        userId={editUserId}
        user={selectedUser}
        groups={groups}
        allUsers={users}
      />

      <GroupModal 
        isOpen={isGroupModalOpen}
        onClose={() => setIsGroupModalOpen(false)}
        onSave={handleSaveGroup}
        mode={groupModalMode}
        groupId={editGroupId}
        group={selectedGroup}
        allUsers={users}
      />

      <ConfirmDialog 
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onSubmit={handleConfirmDelete}
        title={currentTab === 'users' ? 'Delete user?' : 'Delete group?'}
        message={`Are you sure you want to permanently delete the ${selectedCount} selected ${currentTab === 'users' ? 'user(s)' : 'group(s)'}? This operation will remove all associated configurations and cannot be undone.`}
      />
    </div>
  );
}
