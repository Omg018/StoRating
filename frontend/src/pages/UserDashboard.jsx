import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiCall } from '../utils/api';
import Table from '../components/Table';
import RatingStars from '../components/RatingStars';

const UserDashboard = ({ navigateTo }) => {
  const { user, logout } = useAuth();
  
  const [stores, setStores] = useState([]);
  const [activeTab, setActiveTab] = useState('browse');
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState(null);

  const [activeRatingStore, setActiveRatingStore] = useState(null);
  const [selectedRatingScore, setSelectedRatingScore] = useState(0);
  const [ratingSubmitting, setRatingSubmitting] = useState(false);

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwdErrors, setPwdErrors] = useState({});
  const [pwdSubmitting, setPwdSubmitting] = useState(false);

  const [pwdChecks, setPwdChecks] = useState({ length: false, uppercase: false, special: false });

  useEffect(() => {
    const len = newPassword.length >= 8 && newPassword.length <= 16;
    const upper = /[A-Z]/.test(newPassword);
    const spec = /[!@#$%^&*(),.?":{}|<>]/.test(newPassword);
    setPwdChecks({ length: len, uppercase: upper, special: spec });
  }, [newPassword]);

  const showToast = (message, type = 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchStores = async () => {
    setLoading(true);
    const res = await apiCall(`/user/stores?search=${search}`);
    setLoading(false);
    if (res.success) {
      setStores(res.stores);
    } else {
      showToast(res.message || 'Failed to fetch stores.');
    }
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchStores();
    }, 300);
    return () => clearTimeout(delayDebounceFn);
  }, [search]);

  const handleRateClick = (store) => {
    setActiveRatingStore(store);
    setSelectedRatingScore(store.userRating || 5);
  };

  const handleRatingSubmit = async () => {
    if (selectedRatingScore < 1 || selectedRatingScore > 5) {
      showToast('Please select a rating between 1 and 5 stars.');
      return;
    }

    setRatingSubmitting(true);
    let res;
    
    if (activeRatingStore.userRating) {
      res = await apiCall(`/user/ratings/${activeRatingStore.id}`, 'PUT', { rating: selectedRatingScore });
    } else {
      res = await apiCall('/user/ratings', 'POST', { storeId: activeRatingStore.id, rating: selectedRatingScore });
    }
    
    setRatingSubmitting(false);

    if (res.success) {
      showToast(res.message || 'Rating submitted successfully!', 'success');
      setActiveRatingStore(null);
      fetchStores();
    } else {
      showToast(res.message || 'Failed to process rating.');
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    
    const errors = {};
    const { length, uppercase, special } = pwdChecks;
    if (!length || !uppercase || !special) {
      errors.newPassword = 'Password does not meet the specified security constraints.';
    }

    if (Object.keys(errors).length > 0) {
      setPwdErrors(errors);
      return;
    }

    setPwdSubmitting(true);
    const res = await apiCall('/auth/update-password', 'PUT', {
      oldPassword,
      newPassword,
    });
    setPwdSubmitting(false);

    if (res.success) {
      showToast('Password updated successfully!', 'success');
      setOldPassword('');
      setNewPassword('');
      setPwdErrors({});
    } else {
      if (res.errors) {
        setPwdErrors(res.errors);
      } else {
        showToast(res.message || 'Failed to update password.');
      }
    }
  };

  const handleLogout = () => {
    logout();
    navigateTo('login');
  };

  const columns = [
    {
      key: 'name',
      label: 'Store Name',
      sortable: true,
      render: (row) => <div className="user-cell-name">{row.name}</div>,
    },
    {
      key: 'address',
      label: 'Address Location',
      sortable: true,
      render: (row) => <div className="address-cell" title={row.address}>{row.address}</div>,
    },
    {
      key: 'averageRating',
      label: 'Overall Rating',
      sortable: true,
      render: (row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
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
      key: 'userRating',
      label: 'My Rating',
      sortable: true,
      render: (row) => (
        row.userRating ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <RatingStars rating={row.userRating} size="sm" />
            <span style={{ fontWeight: '600' }}>({row.userRating})</span>
          </div>
        ) : (
          <span style={{ color: 'hsl(var(--text-dim))', fontSize: '0.85rem' }}>Not Rated Yet</span>
        )
      ),
    },
    {
      key: 'actions',
      label: 'Rating Action',
      sortable: false,
      render: (row) => (
        <button
          className={`btn btn-sm ${row.userRating ? 'btn-secondary' : 'btn-accent'}`}
          onClick={() => handleRateClick(row)}
        >
          {row.userRating ? '✏ Modify Rating' : '⭐ Rate Store'}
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
            <div className="nav-role-badge">Normal User</div>
          </div>
          <button className="btn btn-danger btn-sm" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      <main className="dashboard-layout">
        <div className="page-header">
          <div className="page-title-group">
            <h1>Store Directory</h1>
            <p>Welcome, {user?.name.split(' ')[0]}. Search for businesses, submit ratings, and share feedback.</p>
          </div>
        </div>

        <div className="tabs-control">
          <button
            className={`tab-btn ${activeTab === 'browse' ? 'active' : ''}`}
            onClick={() => setActiveTab('browse')}
          >
            Browse Stores
          </button>
          <button
            className={`tab-btn ${activeTab === 'account' ? 'active' : ''}`}
            onClick={() => setActiveTab('account')}
          >
            Account Settings
          </button>
        </div>

        {activeTab === 'browse' ? (
          <div>
            <div className="glass-panel filter-row" style={{ padding: '1rem', borderBottom: 'none', borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }}>
              <div className="search-input-wrapper" style={{ maxWidth: '450px' }}>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Search stores by Name or Address..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              {search && (
                <button className="btn btn-secondary btn-sm" onClick={() => setSearch('')}>
                  Clear
                </button>
              )}
            </div>

            <Table
              columns={columns}
              data={stores}
              initialSortBy="name"
              initialSortOrder="ASC"
              emptyMessage="No stores registered on the platform match your search."
            />
          </div>
        ) : (
          <div className="glass-panel" style={{ padding: '2.5rem', maxWidth: '600px' }}>
            <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem', fontFamily: 'var(--font-display)' }}>Update Account Password</h3>
            <p style={{ color: 'hsl(var(--text-muted))', fontSize: '0.9rem', marginBottom: '2rem' }}>
              Keep your credentials secure. Make sure your password adheres to complexity rules.
            </p>

            <form onSubmit={handlePasswordSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="old-password">Current Password</label>
                <input
                  id="old-password"
                  type="password"
                  className={`form-input ${pwdErrors.oldPassword ? 'invalid' : ''}`}
                  placeholder="••••••••"
                  value={oldPassword}
                  onChange={(e) => {
                    setOldPassword(e.target.value);
                    if (pwdErrors.oldPassword) setPwdErrors({ ...pwdErrors, oldPassword: null });
                  }}
                />
                {pwdErrors.oldPassword && <span className="form-error-msg">{pwdErrors.oldPassword}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="new-password">New Password</label>
                <input
                  id="new-password"
                  type="password"
                  className={`form-input ${pwdErrors.newPassword ? 'invalid' : ''}`}
                  placeholder="••••••••"
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value);
                    if (pwdErrors.newPassword) setPwdErrors({ ...pwdErrors, newPassword: null });
                  }}
                />
                {pwdErrors.newPassword && <span className="form-error-msg">{pwdErrors.newPassword}</span>}
                <div className="form-validator-indicator">
                  <span className={`validator-rule ${pwdChecks.length ? 'passed' : ''}`}>8 to 16 characters long (Current: {newPassword.length})</span>
                  <span className={`validator-rule ${pwdChecks.uppercase ? 'passed' : ''}`}>Contains at least one uppercase letter</span>
                  <span className={`validator-rule ${pwdChecks.special ? 'passed' : ''}`}>Contains at least one special character</span>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%', marginTop: '1rem' }}
                disabled={pwdSubmitting}
              >
                {pwdSubmitting ? 'Updating Password...' : 'Save Password'}
              </button>
            </form>
          </div>
        )}
      </main>

      {activeRatingStore && (
        <div className="modal-overlay">
          <div className="glass-panel modal-content" style={{ maxWidth: '480px', textAlign: 'center' }}>
            <button className="modal-close-btn" onClick={() => setActiveRatingStore(null)}>×</button>
            
            <div className="modal-header">
              <h2>{activeRatingStore.userRating ? 'Modify Your Rating' : 'Submit Review'}</h2>
              <p style={{ marginTop: '0.25rem' }}>Rate your experience with <strong>{activeRatingStore.name}</strong></p>
              <span style={{ fontSize: '0.8rem', color: 'hsl(var(--text-muted))', display: 'block', marginTop: '0.5rem' }}>
                📍 {activeRatingStore.address}
              </span>
            </div>

            <div className="rating-selector">
              <RatingStars
                rating={selectedRatingScore}
                interactive={true}
                size="lg"
                onRatingChange={(score) => setSelectedRatingScore(score)}
              />
            </div>

            <p style={{ margin: '1rem 0 2rem 0', fontWeight: '600', fontSize: '1.25rem', color: 'hsl(var(--warning))' }}>
              {selectedRatingScore === 5 && '🌟 Outstanding Experience!'}
              {selectedRatingScore === 4 && '✨ Good Quality Service!'}
              {selectedRatingScore === 3 && '👍 Average Performance.'}
              {selectedRatingScore === 2 && '⚠️ Needs Improvement.'}
              {selectedRatingScore === 1 && '👎 Poor Experience.'}
            </p>

            <div style={{ display: 'flex', gap: '1rem' }}>
              <button
                className="btn btn-secondary"
                style={{ flex: 1 }}
                onClick={() => setActiveRatingStore(null)}
              >
                Cancel
              </button>
              <button
                className="btn btn-primary"
                style={{ flex: 1 }}
                onClick={handleRatingSubmit}
                disabled={ratingSubmitting}
              >
                {ratingSubmitting ? 'Submitting...' : 'Save Rating'}
              </button>
            </div>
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

export default UserDashboard;
