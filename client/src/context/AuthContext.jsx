// context/AuthContext.jsx: keeps "who is logged in" available to every page.
// Any component can call useAuth() to get { user, loading, login, register, logout }.
import { createContext, useContext, useEffect, useState } from 'react';
import { getMe, loginUser, registerUser } from '../api/auth.api';
import { TOKEN_KEY } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // true while we check a saved token on page load (so we don't flash the login page)
  const [loading, setLoading] = useState(true);

  // On page load / refresh: if a token is saved, ask the server who it belongs to.
  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) {
      setLoading(false);
      return;
    }
    getMe()
      .then(setUser)
      .catch(() => localStorage.removeItem(TOKEN_KEY)) // token expired or invalid
      .finally(() => setLoading(false));
  }, []);

  // Saves the token and the user after a successful login or register
  function saveSession({ token, user: loggedInUser }) {
    localStorage.setItem(TOKEN_KEY, token);
    setUser(loggedInUser);
  }

  async function login(email, password) {
    saveSession(await loginUser({ email, password }));
  }

  async function register(details) {
    saveSession(await registerUser(details));
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
