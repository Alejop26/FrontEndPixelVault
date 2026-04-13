import { createContext, useContext, useState } from 'react';
import api from '../services/api';

const Ctx = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('pv_user')); }
    catch { return null; }
  });

  const persist = (token, user) => {
    localStorage.setItem('pv_token', token);
    localStorage.setItem('pv_user', JSON.stringify(user));
    setUser(user);
  };

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    persist(data.token, data.user);
    return data;
  };

  const register = async (username, email, password) => {
    const { data } = await api.post('/auth/register', { username, email, password });
    persist(data.token, data.user);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('pv_token');
    localStorage.removeItem('pv_user');
    setUser(null);
  };

  const updateUser = updated => {
    const merged = { ...user, ...updated };
    localStorage.setItem('pv_user', JSON.stringify(merged));
    setUser(merged);
  };

  return (
    <Ctx.Provider value={{ user, login, register, logout, updateUser }}>
      {children}
    </Ctx.Provider>
  );
};

export const useAuth = () => useContext(Ctx);
