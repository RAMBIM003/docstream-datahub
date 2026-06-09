import React, { useState } from 'react';
import ReactDOM from 'react-dom/client';
import './styles/globals.css';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import LoginPage    from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AuthCallback from './pages/AuthCallback';
import Dashboard    from './pages/Dashboard';

function App() {
  const [page, setPage] = useState(() => {
    if (window.location.pathname === '/auth/callback') return 'callback';
    return 'login';
  });

  const { user, login, logout } = useAuth();

  function handleLogin(u) {
    login(u);
    setPage('app');
    window.history.pushState({}, '', '/');
  }

  function handleLogout() {
    logout();
    setPage('login');
  }

  if (user) return <Dashboard user={user} onLogout={handleLogout} />;
  if (page === 'callback') return <AuthCallback onLogin={handleLogin} />;
  if (page === 'register') return <RegisterPage onLogin={handleLogin} goToLogin={() => setPage('login')} />;
  return <LoginPage onLogin={handleLogin} goToRegister={() => setPage('register')} />;
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider>
      <AuthProvider>
        <App />
      </AuthProvider>
    </ThemeProvider>
  </React.StrictMode>
);
