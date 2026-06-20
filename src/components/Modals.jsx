import React, { useState, useEffect } from 'react';

// --- USER MODAL ---
export function UserModal({ isOpen, onClose, onSave, mode, userId, user, groups, allUsers }) {
  const [activeTab, setActiveTab] = useState('user');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState('');
  const [office, setOffice] = useState('');
  const [status, setStatus] = useState('Active');
  const [selectedRoles, setSelectedRoles] = useState([]);
  const [selectedGroups, setSelectedGroups] = useState([]);

  // Reset/populate form fields when modal opens/changes
  useEffect(() => {
    if (isOpen) {
      setActiveTab('user');
      if (mode === 'edit' && user) {
        setName(user.name);
        setEmail(user.email);
        setDepartment(user.department || '');
        setOffice(user.office || '');
        setStatus(user.status);
        setSelectedRoles(user.roles);
        setSelectedGroups(user.groups);
      } else {
        setName('');
        setEmail('');
        setDepartment('');
        setOffice('');
        setStatus('Active');
        setSelectedRoles([]);
        setSelectedGroups([]);
      }
    }
  }, [isOpen, mode, user]);

  const handleRoleChange = (role, checked) => {
    if (checked) {
      setSelectedRoles([...selectedRoles, role]);
    } else {
      setSelectedRoles(selectedRoles.filter(r => r !== role));
    }
  };

  const handleGroupChange = (groupId, checked) => {
    if (checked) {
      setSelectedGroups([...selectedGroups, groupId]);
    } else {
      setSelectedGroups(selectedGroups.filter(gid => gid !== groupId));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setActiveTab('user');
      alert('Full name is required.');
      return;
    }
    if (!email.trim()) {
      setActiveTab('user');
      alert('Email address is required.');
      return;
    }

    // Check duplicate email (if adding)
    if (mode === 'add' && allUsers.some(u => u.email.toLowerCase() === email.trim().toLowerCase())) {
      setActiveTab('user');
      alert('A user account with this email address already exists.');
      return;
    }

    onSave({
      id: mode === 'edit' ? userId : 'u-' + Date.now(),
      name: name.trim(),
      email: email.trim(),
      department: department.trim(),
      office: office.trim(),
      status,
      roles: selectedRoles,
      groups: selectedGroups
    });
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay open">
      <div className="modal-box">
        <div className="modal-header">
          <h2>{mode === 'add' ? 'Add new user' : 'Edit user details'}</h2>
          <button className="icon-btn" onClick={onClose} type="button">
            <span className="material-icons-outlined">close</span>
          </button>
        </div>

        {/* Modal Sub-Tabs */}
        <div className="drawer-tabs" style={{ padding: '0 24px', borderBottom: '1px solid var(--border-color)', backgroundColor: '#fff' }}>
          <button 
            type="button" 
            className={`drawer-tab ${activeTab === 'user' ? 'active' : ''}`} 
            onClick={() => setActiveTab('user')}
          >
            User Details
          </button>
          <button 
            type="button" 
            className={`drawer-tab ${activeTab === 'roles' ? 'active' : ''}`} 
            onClick={() => setActiveTab('roles')}
          >
            Roles
          </button>
          <button 
            type="button" 
            className={`drawer-tab ${activeTab === 'groups' ? 'active' : ''}`} 
            onClick={() => setActiveTab('groups')}
          >
            Groups
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            
            {/* Tab 1: User Details */}
            {activeTab === 'user' && (
              <div>
                <div className="form-row">
                  <div className="form-group half-width">
                    <label>Full name *</label>
                    <input 
                      type="text" 
                      value={name} 
                      onChange={(e) => setName(e.target.value)} 
                      placeholder="e.g. John Doe"
                    />
                  </div>
                  <div className="form-group half-width">
                    <label>Email address *</label>
                    <input 
                      type="email" 
                      value={email} 
                      onChange={(e) => setEmail(e.target.value)} 
                      placeholder="e.g. john@twineye.com"
                      disabled={mode === 'edit'}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group half-width">
                    <label>Department</label>
                    <input 
                      type="text" 
                      value={department} 
                      onChange={(e) => setDepartment(e.target.value)} 
                      placeholder="e.g. Engineering"
                    />
                  </div>
                  <div className="form-group half-width">
                    <label>Office Location</label>
                    <input 
                      type="text" 
                      value={office} 
                      onChange={(e) => setOffice(e.target.value)} 
                      placeholder="e.g. San Francisco"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Status</label>
                  <select value={status} onChange={(e) => setStatus(e.target.value)}>
                    <option value="Active">Active</option>
                    <option value="Suspended">Suspended</option>
                    <option value="Pending">Pending Invite</option>
                  </select>
                </div>
              </div>
            )}

            {/* Tab 2: Roles */}
            {activeTab === 'roles' && (
              <div className="form-group">
                <label style={{ fontSize: '13px', marginBottom: '12px' }}>Access Roles</label>
                <div className="checkbox-group" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {['Administrator', 'Editor', 'Viewer', 'Security Officer'].map(role => (
                    <label className="checkbox-label" key={role}>
                      <input 
                        type="checkbox" 
                        value={role}
                        checked={selectedRoles.includes(role)}
                        onChange={(e) => handleRoleChange(role, e.target.checked)}
                      />
                      <span>{role}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Tab 3: Groups */}
            {activeTab === 'groups' && (
              <div className="form-group">
                <label style={{ fontSize: '13px', marginBottom: '12px' }}>Group Memberships</label>
                <div className="checkbox-group scrollable-checkbox-group" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {groups.map(g => (
                    <label className="checkbox-label" key={g.id}>
                      <input 
                        type="checkbox" 
                        value={g.id}
                        checked={selectedGroups.includes(g.id)}
                        onChange={(e) => handleGroupChange(g.id, e.target.checked)}
                      />
                      <span>{g.name}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-flat" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">Save</button>
          </div>
        </form>
      </div>
    </div>
  );
}

// --- GROUP MODAL ---
export function GroupModal({ isOpen, onClose, onSave, mode, groupId, group, allUsers }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedMembers, setSelectedMembers] = useState([]);

  useEffect(() => {
    if (isOpen) {
      if (mode === 'edit' && group) {
        setName(group.name);
        setDescription(group.description || '');
        const currentMembers = allUsers ? allUsers.filter(u => u.groups.includes(groupId)).map(u => u.id) : [];
        setSelectedMembers(currentMembers);
      } else {
        setName('');
        setDescription('');
        setSelectedMembers([]);
      }
    }
  }, [isOpen, mode, group, allUsers, groupId]);

  const handleMemberChange = (userId, checked) => {
    if (checked) {
      setSelectedMembers([...selectedMembers, userId]);
    } else {
      setSelectedMembers(selectedMembers.filter(id => id !== userId));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    onSave({
      id: mode === 'edit' ? groupId : null,
      name: name.trim(),
      description: description.trim(),
      members: selectedMembers
    });
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay open">
      <div className="modal-box">
        <div className="modal-header">
          <h2>{mode === 'add' ? 'Create new group' : 'Edit group details'}</h2>
          <button className="icon-btn" onClick={onClose}>
            <span className="material-icons-outlined">close</span>
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label>Group name *</label>
              <input 
                type="text" 
                value={name} 
                onChange={(e) => setName(e.target.value)} 
                required 
                placeholder="e.g. Engineering Team"
              />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea 
                rows="3" 
                value={description} 
                onChange={(e) => setDescription(e.target.value)} 
                placeholder="e.g. Core software engineers and managers"
              />
            </div>
            <div className="form-group">
              <label>Group Members</label>
              <div className="checkbox-group scrollable-checkbox-group">
                {allUsers && allUsers.map(u => (
                  <label className="checkbox-label" key={u.id}>
                    <input 
                      type="checkbox" 
                      value={u.id}
                      checked={selectedMembers.includes(u.id)}
                      onChange={(e) => handleMemberChange(u.id, e.target.checked)}
                    />
                    <span>{u.name} <span style={{ color: 'var(--text-sub)', fontSize: '11px' }}>({u.email})</span></span>
                  </label>
                ))}
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-flat" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">{mode === 'add' ? 'Create' : 'Save'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

// --- CONFIRM ACTION DIALOG ---
export function ConfirmDialog({ isOpen, onClose, onSubmit, title, message }) {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay open">
      <div className="modal-box small-modal">
        <div className="modal-header">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose}>
            <span className="material-icons-outlined">close</span>
          </button>
        </div>
        <div className="modal-body">
          <p>{message}</p>
        </div>
        <div className="modal-footer">
          <button type="button" className="btn btn-flat" onClick={onClose}>Cancel</button>
          <button type="button" className="btn btn-danger" onClick={onSubmit}>Delete</button>
        </div>
      </div>
    </div>
  );
}
