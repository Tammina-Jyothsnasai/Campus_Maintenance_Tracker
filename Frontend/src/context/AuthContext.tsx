import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi } from '../services/api';
import type { ApiUserDto, CampusUser, UserRole } from '../types/maintenance';

interface AuthContextValue {
  user: CampusUser | null;
  loginWithBackend: (payload: {
    email: string;
    password: string;
    role?: UserRole;
  }) => Promise<CampusUser>;
  registerWithBackend: (payload: {
    full_name: string;
    email: string;
    password: string;
    role: UserRole;
    department?: string;
    campus_id?: string;
  }) => Promise<CampusUser>;
  logout: () => void;
}

const STORAGE_KEY = 'campuscare_session_v2';

function mapDtoToUser(dto: ApiUserDto): CampusUser {
  return {
    user_id: dto.user_id,
    id: String(dto.user_id),
    name: dto.full_name,
    email: dto.email,
    role: dto.role,
    department: dto.department,
    campusId: dto.campus_id,
    created_at: dto.created_at,
    last_login_at: dto.last_login_at,
  };
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<CampusUser | null>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as CampusUser;
      return typeof parsed.user_id === 'number' ? parsed : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [user]);

  const loginWithBackend = useCallback(
    async (payload: { email: string; password: string; role?: UserRole }): Promise<CampusUser> => {
      const { user: dto } = await authApi.login(payload);
      const mapped = mapDtoToUser(dto);
      setUser(mapped);
      return mapped;
    },
    []
  );

  const registerWithBackend = useCallback(
    async (payload: {
      full_name: string;
      email: string;
      password: string;
      role: UserRole;
      department?: string;
      campus_id?: string;
    }): Promise<CampusUser> => {
      const { user: dto } = await authApi.register(payload);
      const mapped = mapDtoToUser(dto);
      setUser(mapped);
      return mapped;
    },
    []
  );

  const logout = useCallback(() => {
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, loginWithBackend, registerWithBackend, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
