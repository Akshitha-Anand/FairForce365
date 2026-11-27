import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { User, UserRole } from '../types';
import { api } from '../services/api';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  loginAsDemo: (role: UserRole) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('ff365_user');
    const token = localStorage.getItem('ff365_token');
    if (stored && token) {
      try {
        setUser(JSON.parse(stored));
      } catch {
        /* ignore */
      }
    }
    setIsLoading(false);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    try {
      const { token, user: u } = await api.login(email, password);
      const mapped: User = {
        id: u.id || u._id,
        name: u.name || u.fullName,
        email: u.email,
        role: u.role === 'Admin' ? 'hr' : (u.role as UserRole),
        employeeId: u.employeeId,
        department: u.department,
        avatarUrl: u.avatarUrl,
      };
      setUser(mapped);
      localStorage.setItem('ff365_token', token);
      localStorage.setItem('ff365_user', JSON.stringify(mapped));
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Login failed' };
    }
  }, []);

  // Demo login automatically authenticates against the backend database
  const loginAsDemo = useCallback(async (role: UserRole) => {
    const demoCreds = {
      hr: { email: 'admin@fairforce365.com', password: 'Admin@123' },
      employee: { email: 'alex.fernandez@fairforce365.com', password: 'emp123' },
    };

    const target = demoCreds[role];
    try {
      const { token, user: u } = await api.login(target.email, target.password);
      const mapped: User = {
        id: u.id || u._id,
        name: u.name || u.fullName,
        email: u.email,
        role: u.role === 'Admin' ? 'hr' : (u.role as UserRole),
        employeeId: u.employeeId,
        department: u.department,
        avatarUrl: u.avatarUrl,
      };
      setUser(mapped);
      localStorage.setItem('ff365_token', token);
      localStorage.setItem('ff365_user', JSON.stringify(mapped));
    } catch {
      // Fallback
      const fallbackUsers: Record<UserRole, User> = {
        hr: {
          id: 'hr-001',
          name: 'HR Admin',
          email: 'admin@fairforce365.com',
          role: 'hr',
          employeeId: 'FF-ADMIN-001',
          department: 'Administration',
        },
        employee: {
          id: 'emp-17',
          name: 'Alex Fernandez',
          email: 'alex.fernandez@fairforce365.com',
          role: 'employee',
          employeeId: 'FF-3001',
          department: 'Customer Support',
        },
      };
      const fallback = fallbackUsers[role];
      setUser(fallback);
      localStorage.setItem('ff365_user', JSON.stringify(fallback));
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('ff365_user');
    localStorage.removeItem('ff365_token');
  }, []);

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, loginAsDemo, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
