import React, { useState, useEffect } from 'react';
import { apiCall } from '../utils/api';
import { useAuth } from '../context/AuthContext';

const Signup = ({ navigateTo }) => {
  const { login } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [toast, setToast] = useState(null);

  const [pwdChecks, setPwdChecks] = useState({
    length: false,
    uppercase: false,
    special: false,
  });

  const [nameChecks, setNameChecks] = useState({
    min: false,
    max: true,
  });

  const [addressChecks, setAddressChecks] = useState({
    max: true,
    required: false,
  });

  useEffect(() => {
    const len = password.length >= 8 && password.length <= 16;
    const upper = /[A-Z]/.test(password);
    const spec = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    setPwdChecks({ length: len, uppercase: upper, special: spec });
  }, [password]);

  useEffect(() => {
    setNameChecks({
      min: name.trim().length >= 20,
      max: name.trim().length <= 60,
    });
  }, [name]);

  useEffect(() => {
    setAddressChecks({
      required: address.trim().length > 0,
      max: address.trim().length <= 400,
    });
  }, [address]);

  const showToast = (message, type = 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleValidate = () => {
    const tempErrors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (name.trim().length < 20 || name.trim().length > 60) {
      tempErrors.name = 'Name must be between 20 and 60 characters.';
    }

    if (!email) {
      tempErrors.email = 'Email is required.';
    } else if (!emailRegex.test(email)) {
      tempErrors.email = 'Please enter a valid email address.';
    }

    if (address.trim().length === 0) {
      tempErrors.address = 'Address is required.';
    } else if (address.trim().length > 400) {
      tempErrors.address = 'Address cannot exceed 400 characters.';
    }

    const { length, uppercase, special } = pwdChecks;
    if (!length || !uppercase || !special) {
      tempErrors.password = 'Password does not meet the specified security constraints.';
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!handleValidate()) return;

    setLoading(true);
    const result = await apiCall('/auth/register', 'POST', {
      name: name.trim(),
      email,
      password,
      address: address.trim(),
    });
    setLoading(false);

    if (result.success) {
      showToast('Registration successful! Logging you in...', 'success');
      setTimeout(() => {
        login(result.token, result.user);
        navigateTo('user_dashboard');
      }, 1000);
    } else {
      if (result.errors) {
        setErrors(result.errors);
      } else {
        showToast(result.message || 'Registration failed. Please try again.');
      }
    }
  };

  return (
    <div className="auth-page">
      <div className="glass-panel auth-card" style={{ maxWidth: '540px' }}>
        <div className="auth-header">
          <h2 className="auth-title">Create Account</h2>
          <p className="auth-subtitle">Register to begin exploring and rating stores</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="name">Full Name</label>
            <input
              id="name"
              type="text"
              className={`form-input ${errors.name ? 'invalid' : ''}`}
              placeholder="e.g. Johnathan Alexander Doe (Min 20 chars)"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors({ ...errors, name: null });
              }}
            />
            {errors.name && <span className="form-error-msg">{errors.name}</span>}
            <div className="form-validator-indicator">
              <span className={`validator-rule ${nameChecks.min ? 'passed' : ''}`}>At least 20 characters (Current: {name.trim().length})</span>
              <span className={`validator-rule ${nameChecks.max ? 'passed' : ''}`}>No more than 60 characters</span>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="email">Email Address</label>
            <input
              id="email"
              type="text"
              className={`form-input ${errors.email ? 'invalid' : ''}`}
              placeholder="name@example.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors({ ...errors, email: null });
              }}
            />
            {errors.email && <span className="form-error-msg">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="address">Address</label>
            <textarea
              id="address"
              className={`form-input form-textarea ${errors.address ? 'invalid' : ''}`}
              placeholder="Provide your residential address (Max 400 characters)"
              value={address}
              onChange={(e) => {
                setAddress(e.target.value);
                if (errors.address) setErrors({ ...errors, address: null });
              }}
            />
            {errors.address && <span className="form-error-msg">{errors.address}</span>}
            <div className="form-validator-indicator">
              <span className={`validator-rule ${addressChecks.required ? 'passed' : ''}`}>Required</span>
              <span className={`validator-rule ${addressChecks.max ? 'passed' : ''}`}>Max 400 characters (Current: {address.trim().length})</span>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              className={`form-input ${errors.password ? 'invalid' : ''}`}
              placeholder="••••••••"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errors.password) setErrors({ ...errors, password: null });
              }}
            />
            {errors.password && <span className="form-error-msg">{errors.password}</span>}
            <div className="form-validator-indicator">
              <span className={`validator-rule ${pwdChecks.length ? 'passed' : ''}`}>8 to 16 characters long (Current: {password.length})</span>
              <span className={`validator-rule ${pwdChecks.uppercase ? 'passed' : ''}`}>Contains at least one uppercase letter</span>
              <span className={`validator-rule ${pwdChecks.special ? 'passed' : ''}`}>Contains at least one special character</span>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '1rem' }}
            disabled={loading}
          >
            {loading ? 'Creating Account...' : 'Register'}
          </button>
        </form>

        <div className="auth-footer">
          Already have an account?{' '}
          <a
            href="#login"
            onClick={(e) => {
              e.preventDefault();
              navigateTo('login');
            }}
          >
            Log In
          </a>
        </div>
      </div>

      {toast && (
        <div className={`alert-toast ${toast.type}`}>
          <span className="alert-toast-message">{toast.message}</span>
          <button className="alert-toast-close" onClick={() => setToast(null)}>×</button>
        </div>
      )}
    </div>
  );
};

export default Signup;
