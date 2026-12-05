import { createContext, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    apiRequest('/auth/me', { signal: controller.signal })
      .then(setUser)
      .catch((error) => {
        if (error.name !== 'AbortError' && error.status !== 401) {
          console.error('Impossible de vérifier la session.', error);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, []);

  async function signIn(credentials) {
    const authenticatedUser = await apiRequest('/auth/login', {
      method: 'POST',
      body: credentials,
    });
    setUser(authenticatedUser);
    return authenticatedUser;
  }

  async function signUp(details) {
    const registeredUser = await apiRequest('/auth/register', {
      method: 'POST',
      body: details,
    });
    setUser(registeredUser);
    return registeredUser;
  }

  async function signOut() {
    await apiRequest('/auth/logout', { method: 'POST' });
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuthContext doit être utilisé dans AuthProvider.');
  return context;
}
