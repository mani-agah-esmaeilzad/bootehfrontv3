// src/contexts/assessment-context.tsx

import React, { createContext, useContext, useState, ReactNode, useEffect, useCallback } from 'react';
import apiService from "@/services/apiService";

export interface Competency {
    factor: string;
    score: number;
    justification?: string;
}

export interface Assessment {
  id: number;
  questionnaire_id?: number;
  stringId: string;
  title: string;
  description: string;
  path: string;
  status: 'completed' | 'current' | 'locked';
  score?: number;
  max_score?: number;
  competencies?: Competency[];
}

export interface User {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
}

interface AssessmentContextType {
  user: User | null;
  token: string | null;
  assessments: Assessment[]; // ✅ بازگشت به آرایه ساده
  isLoading: boolean;
  error: string | null;
  login: (token: string, user: User) => void;
  adminLogin: (token: string) => void;
  logout: () => void;
  fetchAssessments: () => Promise<void>;
  isAuthenticated: boolean;
  isAdmin: boolean;
}

const AssessmentContext = createContext<AssessmentContextType | undefined>(undefined);

export const AssessmentProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('authToken'));
  const [assessments, setAssessments] = useState<Assessment[]>([]); // ✅ بازگشت به آرایه ساده
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(() => JSON.parse(localStorage.getItem('isAdmin') || 'false'));

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    setIsAdmin(false);
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    localStorage.removeItem('isAdmin');
    window.location.href = '/login';
  }, []);

  const fetchAssessments = useCallback(async () => {
    if (!token || isAdmin) {
        setAssessments([]);
        setIsLoading(false);
        return;
    };
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiService.getAssessmentStatus();
      if (response.success && Array.isArray(response.data)) {
        setAssessments(response.data);
      } else {
        // اگر پاسخ فرمت مورد انتظار را نداشت، آرایه خالی تنظیم می‌کنیم
        setAssessments([]);
      }
    } catch (err: any) {
      if (err.message.includes('توکن')) {
          logout();
      }
      setError(err.message || 'Failed to fetch assessments');
    } finally {
      setIsLoading(false);
    }
  }, [token, isAdmin, logout]);

  useEffect(() => {
    const storedToken = localStorage.getItem('authToken');
    const storedUser = localStorage.getItem('user');
    const storedIsAdmin = localStorage.getItem('isAdmin');

    if (storedToken) {
        setToken(storedToken);
        if(storedUser) setUser(JSON.parse(storedUser));
        if(storedIsAdmin) setIsAdmin(JSON.parse(storedIsAdmin));
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (token && !isAdmin) {
        fetchAssessments();
    }
  }, [token, isAdmin, fetchAssessments]);

  const login = (newToken: string, newUser: User) => {
    localStorage.setItem('authToken', newToken);
    localStorage.setItem('user', JSON.stringify(newUser));
    localStorage.setItem('isAdmin', 'false');
    setToken(newToken);
    setUser(newUser);
    setIsAdmin(false);
  };
  
  const adminLogin = (newToken: string) => {
      localStorage.setItem('authToken', newToken);
      localStorage.setItem('isAdmin', 'true');
      localStorage.removeItem('user');
      setToken(newToken);
      setUser(null);
      setIsAdmin(true);
  };

  const value = {
    user,
    token,
    assessments,
    isLoading,
    error,
    login,
    adminLogin,
    logout,
    fetchAssessments,
    isAuthenticated: !!token,
    isAdmin,
  };

  return (
    <AssessmentContext.Provider value={value}>
      {children}
    </AssessmentContext.Provider>
  );
};

export const useAssessment = () => {
  const context = useContext(AssessmentContext);
  if (context === undefined) {
    throw new Error('useAssessment must be used within an AssessmentProvider');
  }
  return context;
};
