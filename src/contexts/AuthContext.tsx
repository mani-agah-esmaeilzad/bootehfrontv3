// src/contexts/AuthContext.tsx

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface User {
  id: number;
  username: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  adminToken: string | null;
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  setAdminToken: (token: string | null) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setTokenState] = useState<string | null>(() => localStorage.getItem('token'));
  const [adminToken, setAdminTokenState] = useState<string | null>(() => localStorage.getItem('admin_token'));

  // ✅ اصلاح شد: تابع setToken توکن ادمین را پاک می‌کند
  const setToken = (newToken: string | null) => {
    if (newToken) {
      localStorage.setItem('token', newToken);
      localStorage.removeItem('admin_token'); // <-- کلیدی: توکن ادمین را حذف کن
      setAdminTokenState(null);
    } else {
      localStorage.removeItem('token');
    }
    setTokenState(newToken);
  };

  // ✅ اصلاح شد: تابع setAdminToken توکن کاربر را پاک می‌کند
  const setAdminToken = (newAdminToken: string | null) => {
    if (newAdminToken) {
      localStorage.setItem('admin_token', newAdminToken);
      localStorage.removeItem('token'); // <-- کلیدی: توکن کاربر را حذف کن
      setTokenState(null);
      setUser(null);
    } else {
      localStorage.removeItem('admin_token');
    }
    setAdminTokenState(newAdminToken);
  };

  // ✅ اصلاح شد: تابع logout هر دو توکن را پاک می‌کند
  const logout = () => {
    setUser(null);
    setToken(null);
    setAdminToken(null);
    localStorage.removeItem('token');
    localStorage.removeItem('admin_token');
  };
  
  const value = { user, token, adminToken, setUser, setToken, setAdminToken, logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
