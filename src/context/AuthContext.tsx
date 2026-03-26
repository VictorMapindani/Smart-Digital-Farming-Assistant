import React, { createContext, useContext, useState, useEffect } from 'react';
import { Alert } from 'react-native';
import { User } from '../types';
import { authService } from '../services/authService';
import { notificationService } from '../services/notificationService';
import auth from '@react-native-firebase/auth';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (
    email: string,
    password: string,
    name: string,
    userType: 'farmer' | 'dealer',
    phone?: string,
    district?: string,
  ) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Listen for auth state changes
    const unsubscribe = auth().onAuthStateChanged(async firebaseUser => {
      if (firebaseUser) {
        try {
          const userData = await authService.getCurrentUser();
          setUser(userData);
        } catch (error) {
          console.error('Failed to get user data:', error);
          setUser(null);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!user?.id) {
      return;
    }

    const unsubscribe = notificationService.listenForUserNotifications(
      user.id,
      notification => {
        Alert.alert(notification.title || 'AgriSphere', notification.body || 'You have a new update.');
      },
      error => {
        console.warn('Notification listener error:', error.message);
      },
    );

    return unsubscribe;
  }, [user?.id]);

  const login = async (email: string, password: string) => {
    const userData = await authService.login(email, password);
    setUser(userData);
  };

  const register = async (
    email: string,
    password: string,
    name: string,
    userType: 'farmer' | 'dealer',
    phone?: string,
    district?: string,
  ) => {
    const userData = await authService.register(
      email,
      password,
      name,
      userType,
      phone,
      district,
    );
    setUser(userData);
  };

  const logout = async () => {
    await authService.logout();
    setUser(null);
  };

  const refreshUser = async () => {
    const userData = await authService.getCurrentUser();
    setUser(userData);
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout, refreshUser }}>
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

