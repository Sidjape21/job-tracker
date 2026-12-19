import { useCallback, useEffect, useState } from 'react';
import { api, getToken, onUnauthorized, setToken } from './api.js';
import AuthPage from './AuthPage.jsx';
import Dashboard from './Dashboard.jsx';

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(Boolean(getToken()));

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    onUnauthorized(logout);
    if (!getToken()) return;
    api
      .me()
      .then((res) => setUser(res.user))
      .catch(() => setToken(null))
      .finally(() => setChecking(false));
  }, [logout]);

  const handleAuth = ({ token, user: u }) => {
    setToken(token);
    setUser(u);
  };

  if (checking) return <p className="page-note">Loading…</p>;
  return user ? <Dashboard user={user} onLogout={logout} /> : <AuthPage onAuth={handleAuth} />;
}
