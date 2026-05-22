import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiCall } from '../utils/api';
import Table from '../components/Table';
import RatingStars from '../components/RatingStars';

const StoreDashboard = ({ navigateTo }) => {
  const { user, logout } = useAuth();
  
  const [feedback, setFeedback] = useState({ averageRating: 0, ratingCount: 0, ratings: [] });
  const [activeTab, setActiveTab] = useState('feedback');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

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

  const fetchFeedback = async () => {
    setLoading(true);
    const res = await apiCall('/store/dashboard');
    setLoading(false);
    if (res.success) {
      setFeedback(res.dashboard);
    } else {
      showToast(res.message || 'Failed to fetch store dashboard metrics.');
    }
  };

  useEffect(() => {
    fetchFeedback();
  }, []);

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
      key: 'user.name',
      label: 'Customer Name',
      sortable: true,
      render: (row) => <div className="user-cell-name">{row.user ? row.user.name : 'Deleted User'}</div>,
    },
    {
      key: 'user.email',
      label: 'Email Address',
      sortable: true,
      render: (row) => <div className="user-cell-email">{row.user ? row.user.email : '-'}</div>,
    },
    {
      key: 'user.address',
      label: 'Location / Address',
      sortable: true,
      render: (row) => <div className="address-cell" title={row.user ? row.user.address : ''}>{row.user ? row.user.address : '-'}</div>,
    },
    {
      key: 'rating',
      label: 'Rating Score',
      sortable: true,
      render: (row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <RatingStars rating={row.rating} size="sm" />
          <span style={{ fontWeight: '700', color: 'hsl(var(--warning))' }}>({row.rating})</span>
        </div>
      ),
    },
    {
      key: 'createdAt',
      label: 'Submitted Date',
      sortable: true,
      render: (row) => (
        <span style={{ fontSize: '0.85rem', color: 'hsl(var(--text-muted))' }}>
          {new Date(row.createdAt).toLocaleDateString(undefined, {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
          })}
        </span>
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
            <div className="nav-role-badge store_owner">Store Owner</div>
          </div>
          <button className="btn btn-danger btn-sm" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      <main className="dashboard-layout">
        <div className="page-header">
          <div className="page-title-group">
            <h1>Store Manager Dashboard</h1>
            <p>Welcome, Store Admin. Check reviews, average scores, and customer feedback listings.</p>
          </div>
        </div>

        <section className="metrics-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))' }}>
          <div className="glass-panel metric-card" style={{ padding: '2rem' }}>
            <div className="metric-info">
              <h3>Overall Customer Rating</h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.5rem' }}>
                <span className="metric-value" style={{ color: 'hsl(var(--warning))' }}>
                  {feedback.averageRating > 0 ? feedback.averageRating.toFixed(2) : '0.00'}
                </span>
                <div>
                  <RatingStars rating={feedback.averageRating} size="md" />
                  <span style={{ fontSize: '0.85rem', color: 'hsl(var(--text-muted))', display: 'block', marginTop: '2px' }}>
                    Out of 5 Stars
                  </span>
                </div>
              </div>
            </div>
            <div className="metric-icon" style={{ fontSize: '2rem', color: 'hsl(var(--warning))' }}>★</div>
          </div>

          <div className="glass-panel metric-card" style={{ padding: '2rem' }}>
            <div className="metric-info">
              <h3>Total Reviews Received</h3>
              <div className="metric-value" style={{ marginTop: '0.5rem' }}>{feedback.ratingCount}</div>
            </div>
            <div className="metric-icon" style={{ fontSize: '2rem', color: 'hsl(var(--accent))' }}>💬</div>
          </div>
        </section>

        <div className="tabs-control">
          <button
            className={`tab-btn ${activeTab === 'feedback' ? 'active' : ''}`}
            onClick={() => setActiveTab('feedback')}
          >
            Customer Feedback
          </button>
          <button
            className={`tab-btn ${activeTab === 'account' ? 'active' : ''}`}
            onClick={() => setActiveTab('account')}
          >
            Account Settings
          </button>
        </div>

        {activeTab === 'feedback' ? (
          <div>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem', fontFamily: 'var(--font-display)' }}>Submitted Ratings dossier</h3>
            <p style={{ color: 'hsl(var(--text-muted))', fontSize: '0.85rem', marginBottom: '1rem' }}>
              Table displays all normal users who have rated your store along with their specific scores and physical locations.
            </p>

            <Table
              columns={columns}
              data={feedback.ratings}
              initialSortBy="createdAt"
              initialSortOrder="DESC"
              emptyMessage="No customer feedback rating has been submitted for your store yet."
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

      {toast && (
        <div className={`alert-toast ${toast.type}`}>
          <span className="alert-toast-message">{toast.message}</span>
          <button className="alert-toast-close" onClick={() => setToast(null)}>×</button>
        </div>
      )}
    </div>
  );
};

export default StoreDashboard;
