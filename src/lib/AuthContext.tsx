import React, { createContext, useContext, useEffect, useState } from 'react';

type UserRole = 'Free' | 'Pro' | 'Admin';

interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  ideas_remaining: number | 'Unlimited';
}

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
  setToken: (token: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setUser(null);
        setProfile(null);
        return;
      }

      const res = await fetch('/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (!res.ok) throw new Error('Not authenticated');
      const { user: userData } = await res.json();
      
      setUser(userData);

      const usageRes = await fetch('/api/ideas/usage', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const usageData = usageRes.ok ? await usageRes.json() : { remaining: 5 };

      setProfile({
        id: userData.id,
        email: userData.email,
        name: userData.name,
        role: userData.role,
        ideas_remaining: usageData.remaining,
      });
    } catch (error) {
      console.error('Error fetching profile:', error);
      setUser(null);
      setProfile(null);
      localStorage.removeItem('token');
    }
  };

  const refreshProfile = async () => {
    await fetchProfile();
  };

  const setToken = (token: string) => {
    localStorage.setItem('token', token);
    fetchProfile();
  };

  useEffect(() => {
    fetchProfile().finally(() => setLoading(false));
  }, []);

  const signOut = async () => {
    localStorage.removeItem('token');
    setUser(null);
    setProfile(null);
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, refreshProfile, signOut, setToken }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
