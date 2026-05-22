import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Signup from './pages/Signup';
import AdminDashboard from './pages/AdminDashboard';
import UserDashboard from './pages/UserDashboard';
import StoreDashboard from './pages/StoreDashboard';
import './App.css';

const AppRouter = () => {
  const { user, isAuthenticated, loading } = useAuth();
  const [activePage, setActivePage] = useState('login');

  useEffect(() => {
    if (loading) return;

    if (isAuthenticated && user) {
      if (activePage === 'login' || activePage === 'signup') {
        if (user.role === 'admin') setActivePage('admin_dashboard');
        else if (user.role === 'store_owner') setActivePage('store_dashboard');
        else setActivePage('user_dashboard');
      }
    } else {
      if (
        activePage === 'admin_dashboard' ||
        activePage === 'store_dashboard' ||
        activePage === 'user_dashboard'
      ) {
        setActivePage('login');
      }
    }
  }, [isAuthenticated, user, loading, activePage]);

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        background: '#0b0f19',
        fontFamily: 'var(--font-display)',
        color: '#ffffff',
        fontSize: '1.25rem'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem', animation: 'spin 2s linear infinite' }}>⚡</div>
          Loading Roxiler Systems...
        </div>
      </div>
    );
  }

  const navigateTo = (page) => {
    setActivePage(page);
  };

  switch (activePage) {
    case 'login':
      return <Login navigateTo={navigateTo} />;
    case 'signup':
      return <Signup navigateTo={navigateTo} />;
    case 'admin_dashboard':
      if (user?.role !== 'admin') return <Login navigateTo={navigateTo} />;
      return <AdminDashboard navigateTo={navigateTo} />;
    case 'user_dashboard':
      if (user?.role !== 'user') return <Login navigateTo={navigateTo} />;
      return <UserDashboard navigateTo={navigateTo} />;
    case 'store_dashboard':
      if (user?.role !== 'store_owner') return <Login navigateTo={navigateTo} />;
      return <StoreDashboard navigateTo={navigateTo} />;
    default:
      return <Login navigateTo={navigateTo} />;
  }
};

function App() {
  return (
    <AuthProvider>
      <AppRouter />
    </AuthProvider>
  );
}

export default App;
