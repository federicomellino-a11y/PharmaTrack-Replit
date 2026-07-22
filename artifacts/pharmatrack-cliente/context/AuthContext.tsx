import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { User } from '@/types';

const STORAGE_KEY = '@pharmatrack_user';
const USERS_KEY = '@pharmatrack_users';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: Omit<User, 'id'> & { password: string }) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (data: Partial<User>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      if (raw) setUser(JSON.parse(raw));
      setLoading(false);
    });
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const raw = await AsyncStorage.getItem(USERS_KEY);
    const users: Array<User & { password: string }> = raw ? JSON.parse(raw) : [];
    const found = users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );
    if (!found) throw new Error('Email o password non corretti.');
    const { password: _pw, ...safeUser } = found;
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(safeUser));
    setUser(safeUser);
  }, []);

  const register = useCallback(
    async (data: Omit<User, 'id'> & { password: string }) => {
      const raw = await AsyncStorage.getItem(USERS_KEY);
      const users: Array<User & { password: string }> = raw ? JSON.parse(raw) : [];
      const existing = users.find((u) => u.email.toLowerCase() === data.email.toLowerCase());
      if (existing) throw new Error('Email già registrata.');
      const newUser: User & { password: string } = {
        ...data,
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      };
      users.push(newUser);
      await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));
      const { password: _pw, ...safeUser } = newUser;
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(safeUser));
      setUser(safeUser);
    },
    []
  );

  const logout = useCallback(async () => {
    await AsyncStorage.removeItem(STORAGE_KEY);
    setUser(null);
  }, []);

  const updateUser = useCallback(
    async (data: Partial<User>) => {
      if (!user) return;
      const updated = { ...user, ...data };
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      // Update users store too
      const raw = await AsyncStorage.getItem(USERS_KEY);
      if (raw) {
        const users: Array<User & { password: string }> = JSON.parse(raw);
        const idx = users.findIndex((u) => u.id === user.id);
        if (idx !== -1) {
          users[idx] = { ...users[idx], ...data };
          await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));
        }
      }
      setUser(updated);
    },
    [user]
  );

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
