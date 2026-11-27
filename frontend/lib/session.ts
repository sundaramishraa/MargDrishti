'use client';

import { useEffect, useState } from 'react';
import { api, getToken, setToken } from './api';

export type User = {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'Inspector' | 'WardOfficer';
  assignedWards?: number[];
  assignedZones?: string[];
};

export const HOME: Record<string, string> = {
  Admin: '/admin/dashboard',
  Inspector: '/inspector/dashboard',
  WardOfficer: '/ward/dashboard'
};

export function useSession(required?: User['role']) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = getToken();
    if (!t) {
      setLoading(false);
      if (required) window.location.href = '/login';
      return;
    }

    api<User>('/api/auth/me')
      .then((u) => {
        if (required && u.role !== required) {
          window.location.href = HOME[u.role];
          return;
        }
        setUser(u);
        setLoading(false);
      })
      .catch(() => {
        setToken(null);
        window.location.href = '/login';
      });
  }, [required]);

  return {
    user,
    loading,
    logout: async () => {
      try {
        await api('/api/auth/logout', { method: 'POST' });
      } catch {}
      setToken(null);
      window.location.href = '/login';
    }
  };
}
