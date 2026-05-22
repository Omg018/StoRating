import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiCall } from '../utils/api';
import Table from '../components/Table';
import RatingStars from '../components/RatingStars';

const AdminDashboard = ({ navigateTo }) => {
  const { user, logout } = useAuth();
  
  const [stats, setStats] = useState({ totalUsers: 0, totalStores: 0, totalRatings: 0 });
  const [users, setUsers] = useState([]);
  const [stores, setStores] = useState([]);
  const [activeTab, setActiveTab] = useState('users');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const [userFilters, setUserFilters] = useState({ name: '', email: '', address: '', role: '' });
  const [storeSearch, setStoreSearch] = useState('');

  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedUserDetail, setSelectedUserDetail] = useState(null);
  const [userDetailLoading, setUserDetailLoading] = useState(false);

  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserAddress, setNewUserAddress] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');
  const [newUserRole, setNewUserRole] = useState('user');
  const [formErrors, setFormErrors] = useState({});
  const [formSubmitting, setFormSubmitting] = useState(false);

  const [pwdChecks, setPwdChecks] = useState({ length: false, uppercase: false, special: false });
  const [nameChecks, setNameChecks] = useState({ min: false, max: true });
  const [addressChecks, setAddressChecks] = useState({ max: true, required: false });

  useEffect(() => {
    const len = newUserPassword.length >= 8 && newUserPassword.length <= 16;
    const upper = /[A-Z]/.test(newUserPassword);
    const spec = /[!@#$%^&*(),.?":{}|<>]/.test(newUserPassword);
    setPwdChecks({ length: len, uppercase: upper, special: spec });
  }, [newUserPassword]);

  useEffect(() => {
    setNameChecks({
      min: newUserName.trim().length >= 20,
      max: newUserName.trim().length <= 60,
    });
  }, [newUserName]);

  useEffect(() => {
    setAddressChecks({
      required: newUserAddress.trim().length > 0,
      max: newUserAddress.trim().length <= 400,
    });
  }, [newUserAddress]);

  const showToast = (message, type = 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchDashboardData = async () => {
    setLoading(true);
    const statsRes = await apiCall('/admin/dashboard');
    if (statsRes.success) setStats(statsRes.stats);

    const queryParams = new URLSearchParams(userFilters).toString();
    const usersRes = await apiCall(`/admin/users?${queryParams}`);
    if (usersRes.success) setUsers(usersRes.users);

    const storesRes = await apiCall(`/admin/stores?search=${storeSearch}`);
    if (storesRes.success) setStores(storesRes.stores);

    setLoading(false);
  };

  useEffect(() => {
    const fetchFilteredUsers = async () => {
      const queryParams = new URLSearchParams(userFilters).toString();
      const res = await apiCall(`/admin/users?${queryParams}`);
      if (res.success) setUsers(res.users);
    };
    fetchFilteredUsers();
  }, [userFilters]);

  useEffect(() => {
    const fetchFilteredStores = async () => {
      const res = await apiCall(`/admin/stores?search=${storeSearch}`);
      if (res.success) setStores(res.stores);
    };
    const delayDebounceFn = setTimeout(() => {
      fetchFilteredStores();
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [storeSearch]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleUserClick = async (userId) => {
    setUserDetailLoading(true);
    setSelectedUserDetail({ loading: true });
    const res = await apiCall(`/admin/users/${userId}`);
    setUserDetailLoading(false);
    if (res.success) {
      setSelectedUserDetail(res.user);
    } else {
      setSelectedUserDetail(null);
      showToast(res.message || 'Failed to fetch user details.');
    }
  };

  const handleAddUserSubmit = async (e) => {
    e.preventDefault();
    
    const errors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (newUserName.trim().length < 20 || newUserName.trim().length > 60) {
      errors.name = 'Name must be between 20 and 60 characters.';
    }
    if (!newUserEmail || !emailRegex.test(newUserEmail)) {
      errors.email = 'Valid email is required.';
    }
    if (newUserAddress.trim().length === 0) {
      errors.address = 'Address is required.';
    } else if (newUserAddress.trim().length > 400) {
      errors.address = 'Address cannot exceed 400 characters.';
    }
    const { length, uppercase, special } = pwdChecks;
    if (!length || !uppercase || !special) {
      errors.password = 'Password does not meet the specified security constraints.';
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setFormSubmitting(true);
    const res = await apiCall('/admin/users', 'POST', {
      name: newUserName.trim(),
      email: newUserEmail,
      address: newUserAddress.trim(),
      password: newUserPassword,
      role: newUserRole,
    });
    setFormSubmitting(false);

    if (res.success) {
      showToast(res.message || 'User added successfully!', 'success');
      setNewUserName('');
      setNewUserEmail('');
      setNewUserAddress('');
      setNewUserPassword('');
      setNewUserRole('user');
      setFormErrors({});
      setShowAddModal(false);
      fetchDashboardData();
    } else {
      if (res.errors) {
        setFormErrors(res.errors);
      } else {
        showToast(res.message || 'Failed to add user.');
      }
    }
  };

  const handleLogout = () => {
    logout();
    navigateTo('login');
  };

  const userColumns = [
    {
      key: 'name',
      label: 'User Name / Email',
      sortable: true,
      render: (row) => (
        <div>
          <div className="user-cell-name">{row.name}</div>
          <div className="user-cell-email">{row.email}</div>
        </div>
      ),
    },
    {
      key: 'address',
      label: 'Address',
      sortable: true,
      render: (row) => <div className="address-cell" title={row.address}>{row.address}</div>,
    },
    {
      key: 'role',
      label: 'Role',
      sortable: true,
      render: (row) => (
        <span className={`nav-role-badge ${row.role}`}>
          {row.role.replace('_', ' ')}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      sortable: false,
      render: (row) => (
        <button className="btn btn-secondary btn-sm" onClick={() => handleUserClick(row.id)}>
          View Details
        </button>
      ),
    },
  ];

  const storeColumns = [
    {
      key: 'name',
      label: 'Store Registry',
      sortable: true,
      render: (row) => (
        <div>
          <div className="user-cell-name">{row.name}</div>
          <div className="user-cell-email">{row.email}</div>
        </div>
      ),
    },
    {
      key: 'address',
      label: 'Address',
      sortable: true,
      render: (row) => <div className="address-cell" title={row.address}>{row.address}</div>,
    },
    {
      key: 'averageRating',
      label: 'Overall Rating',
      sortable: true,
      render: (row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <RatingStars rating={row.averageRating} size="sm" />
          <span style={{ fontWeight: '700', color: 'hsl(var(--warning))' }}>
            {row.averageRating > 0 ? row.averageRating.toFixed(2) : '0.00'}
          </span>
          <span style={{ fontSize: '0.8rem', color: 'hsl(var(--text-dim))' }}>
            ({row.ratingCount})
          </span>
        </div>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      sortable: false,
      render: (row) => (
        <button className="btn btn-secondary btn-sm" onClick={() => handleUserClick(row.id)}>
          View Details
        </button>
      ),
    },
  ];

  return (
    <div className="app-container">
      <header className="navbar">
        <div className="nav-brand">
          <span>⚡</span> StoRating
        </div>
        <div className="nav-user-info">
          <div className="nav-user-details">
            <div className="nav-username">{user?.name}</div>
            <div className="nav-role-badge admin">Administrator</div>
          </div>
          <button className="btn btn-danger btn-sm" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      <main className="dashboard-layout">
        <div className="page-header">
          <div className="page-title-group">
            <h1>System Dashboard</h1>
            <p>Welcome back, Admin. Oversee users, stores, and submitted ratings.</p>
          </div>
          <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
            ＋ Add New User / Store
          </button>
        </div>

        <section className="metrics-grid">
          <div className="glass-panel metric-card">
            <div className="metric-info">
              <h3>Registered Users</h3>
              <div className="metric-value">{stats.totalUsers}</div>
            </div>
            <div className="metric-icon">👥</div>
          </div>
          <div className="glass-panel metric-card">
            <div className="metric-info">
              <h3>Total Store Registry</h3>
              <div className="metric-value">{stats.totalStores}</div>
            </div>
            <div className="metric-icon">🏪</div>
          </div>
          <div className="glass-panel metric-card">
            <div className="metric-info">
              <h3>Submitted Ratings</h3>
              <div className="metric-value">{stats.totalRatings}</div>
            </div>
            <div className="metric-icon">⭐</div>
          </div>
        </section>

        <div className="tabs-control">
          <button
            className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => setActiveTab('users')}
          >
            User Management ({users.length})
          </button>
          <button
            className={`tab-btn ${activeTab === 'stores' ? 'active' : ''}`}
            onClick={() => setActiveTab('stores')}
          >
            Store Registry ({stores.length})
          </button>
        </div>

        {activeTab === 'users' ? (
          <div>
            <div className="glass-panel filter-row" style={{ padding: '1rem', borderBottom: 'none', borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }}>
              <div className="search-input-wrapper" style={{ maxWidth: '280px' }}>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Filter by Name..."
                  value={userFilters.name}
                  onChange={(e) => setUserFilters({ ...userFilters, name: e.target.value })}
                />
              </div>
              <div className="search-input-wrapper" style={{ maxWidth: '280px' }}>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Filter by Email..."
                  value={userFilters.email}
                  onChange={(e) => setUserFilters({ ...userFilters, email: e.target.value })}
                />
              </div>
              <div className="search-input-wrapper" style={{ maxWidth: '280px' }}>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Filter by Address..."
                  value={userFilters.address}
                  onChange={(e) => setUserFilters({ ...userFilters, address: e.target.value })}
                />
              </div>
              <select
                className="filter-select"
                value={userFilters.role}
                onChange={(e) => setUserFilters({ ...userFilters, role: e.target.value })}
              >
                <option value="">All Roles</option>
                <option value="user">Normal User</option>
                <option value="admin">System Admin</option>
              </select>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => setUserFilters({ name: '', email: '', address: '', role: '' })}
              >
                Reset
              </button>
            </div>
            <Table
              columns={userColumns}
              data={users}
              initialSortBy="name"
              initialSortOrder="ASC"
              emptyMessage="No users matching your filters were found."
            />
          </div>
        ) : (
          <div>
            <div className="glass-panel filter-row" style={{ padding: '1rem', borderBottom: 'none', borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }}>
              <div className="search-input-wrapper" style={{ maxWidth: '400px' }}>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Search stores by Name, Email or Address..."
                  value={storeSearch}
                  onChange={(e) => setStoreSearch(e.target.value)}
                />
              </div>
              {storeSearch && (
                <button className="btn btn-secondary btn-sm" onClick={() => setStoreSearch('')}>
                  Clear
                </button>
              )}
            </div>
            <Table
              columns={storeColumns}
              data={stores}
              initialSortBy="name"
              initialSortOrder="ASC"
              emptyMessage="No registered stores matching your search were found."
            />
          </div>
        )}
      </main>

      {showAddModal && (
        <div className="modal-overlay">
          <div className="glass-panel modal-content" style={{ maxWidth: '560px' }}>
            <button className="modal-close-btn" onClick={() => { setShowAddModal(false); setFormErrors({}); }}>×</button>
            <div className="modal-header">
              <h2>Add New Platform Entity</h2>
              <p>Add a new System Admin, Normal User, or Store Owner (Store) to the registry.</p>
            </div>

            <form onSubmit={handleAddUserSubmit}>
              <div className="form-group">
                <label className="form-label">Role Definition</label>
                <select
                  className="filter-select"
                  style={{ width: '100%' }}
                  value={newUserRole}
                  onChange={(e) => setNewUserRole(e.target.value)}
                >
                  <option value="user">Normal User</option>
                  <option value="store_owner">Store Owner (Store)</option>
                  <option value="admin">System Administrator</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">{newUserRole === 'store_owner' ? 'Store / Business Name' : 'Full Name'}</label>
                <input
                  type="text"
                  className={`form-input ${formErrors.name ? 'invalid' : ''}`}
                  placeholder={newUserRole === 'store_owner' ? 'e.g. StoRating Store Limited (Min 20)' : 'e.g. Michael Jonathan Peterson'}
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                />
                {formErrors.name && <span className="form-error-msg">{formErrors.name}</span>}
                <div className="form-validator-indicator">
                  <span className={`validator-rule ${nameChecks.min ? 'passed' : ''}`}>At least 20 characters (Current: {newUserName.trim().length})</span>
                  <span className={`validator-rule ${nameChecks.max ? 'passed' : ''}`}>No more than 60 characters</span>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">{newUserRole === 'store_owner' ? 'Store Email Address' : 'User Email Address'}</label>
                <input
                  type="text"
                  className={`form-input ${formErrors.email ? 'invalid' : ''}`}
                  placeholder="name@example.com"
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                />
                {formErrors.email && <span className="form-error-msg">{formErrors.email}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">{newUserRole === 'store_owner' ? 'Store Address' : 'User Address'}</label>
                <textarea
                  className={`form-input form-textarea ${formErrors.address ? 'invalid' : ''}`}
                  placeholder={newUserRole === 'store_owner' ? 'Exact store physical address location' : 'Residential address details'}
                  value={newUserAddress}
                  onChange={(e) => setNewUserAddress(e.target.value)}
                />
                {formErrors.address && <span className="form-error-msg">{formErrors.address}</span>}
                <div className="form-validator-indicator">
                  <span className={`validator-rule ${addressChecks.required ? 'passed' : ''}`}>Required</span>
                  <span className={`validator-rule ${addressChecks.max ? 'passed' : ''}`}>Max 400 characters (Current: {newUserAddress.trim().length})</span>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Password Credentials</label>
                <input
                  type="password"
                  className={`form-input ${formErrors.password ? 'invalid' : ''}`}
                  placeholder="••••••••"
                  value={newUserPassword}
                  onChange={(e) => setNewUserPassword(e.target.value)}
                />
                {formErrors.password && <span className="form-error-msg">{formErrors.password}</span>}
                <div className="form-validator-indicator">
                  <span className={`validator-rule ${pwdChecks.length ? 'passed' : ''}`}>8 to 16 characters (Current: {newUserPassword.length})</span>
                  <span className={`validator-rule ${pwdChecks.uppercase ? 'passed' : ''}`}>Contains at least one uppercase letter</span>
                  <span className={`validator-rule ${pwdChecks.special ? 'passed' : ''}`}>Contains at least one special character</span>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%', marginTop: '1rem' }}
                disabled={formSubmitting}
              >
                {formSubmitting ? 'Creating Entity...' : 'Create Account'}
              </button>
            </form>
          </div>
        </div>
      )}

      {selectedUserDetail && (
        <div className="modal-overlay">
          <div className="glass-panel modal-content" style={{ maxWidth: '650px' }}>
            <button className="modal-close-btn" onClick={() => setSelectedUserDetail(null)}>×</button>
            
            {userDetailLoading ? (
              <div style={{ textAlign: 'center', padding: '3rem' }}>Loading user dossier...</div>
            ) : (
              <>
                <div className="modal-header" style={{ marginBottom: '1.5rem' }}>
                  <span className={`nav-role-badge ${selectedUserDetail.role}`} style={{ marginBottom: '0.5rem' }}>
                    {selectedUserDetail.role?.replace('_', ' ')}
                  </span>
                  <h2>{selectedUserDetail.name}</h2>
                  <p>{selectedUserDetail.email}</p>
                </div>

                <div className="detail-section">
                  <div className="detail-section-title">Physical Address Location</div>
                  <div className="detail-section-value">{selectedUserDetail.address}</div>
                </div>

                <div className="detail-section">
                  <div className="detail-section-title">Registered Date</div>
                  <div className="detail-section-value">
                    {new Date(selectedUserDetail.createdAt).toLocaleDateString(undefined, {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                </div>

                {selectedUserDetail.role === 'store_owner' && (
                  <div style={{ marginTop: '2rem', borderTop: '1px solid hsl(var(--border))', paddingTop: '1.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                      <h3 style={{ fontSize: '1.2rem', fontFamily: 'var(--font-display)' }}>Customer Reviews</h3>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <RatingStars rating={selectedUserDetail.averageRating} size="sm" />
                        <span style={{ fontWeight: '700', color: 'hsl(var(--warning))', fontSize: '1.1rem' }}>
                          {selectedUserDetail.averageRating > 0 ? selectedUserDetail.averageRating.toFixed(2) : '0.00'}
                        </span>
                        <span style={{ fontSize: '0.85rem', color: 'hsl(var(--text-muted))' }}>
                          ({selectedUserDetail.ratingCount} submissions)
                        </span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '250px', overflowY: 'auto', paddingRight: '0.5rem' }}>
                      {selectedUserDetail.ratings && selectedUserDetail.ratings.length > 0 ? (
                        selectedUserDetail.ratings.map((rev) => (
                          <div
                            key={rev.id}
                            style={{
                              background: 'hsla(var(--bg-deep) / 0.5)',
                              border: '1px solid hsl(var(--border))',
                              padding: '1rem',
                              borderRadius: 'var(--radius-sm)',
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.35rem' }}>
                              <div>
                                <div style={{ fontWeight: '600', fontSize: '0.95rem' }}>
                                  {rev.reviewer ? rev.reviewer.name : 'Deleted User'}
                                </div>
                                <div style={{ fontSize: '0.8rem', color: 'hsl(var(--text-muted))' }}>
                                  {rev.reviewer ? rev.reviewer.email : ''}
                                </div>
                              </div>
                              <div style={{ textAlign: 'right' }}>
                                <RatingStars rating={rev.rating} size="sm" />
                                <span style={{ fontSize: '0.75rem', color: 'hsl(var(--text-dim))' }}>
                                  {new Date(rev.createdAt).toLocaleDateString()}
                                </span>
                              </div>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div style={{ textAlign: 'center', padding: '2rem', color: 'hsl(var(--text-dim))', fontSize: '0.9rem' }}>
                          No ratings have been submitted for this store yet.
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {toast && (
        <div className={`alert-toast ${toast.type}`}>
          <span className="alert-toast-message">{toast.message}</span>
          <button className="alert-toast-close" onClick={() => setToast(null)}>×</button>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
