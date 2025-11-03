// useAuth.tsx - Updated with avatar support
"use client"

import { useState, useEffect, createContext, useContext } from 'react';
import { User, LoginCredentials, SignupCredentials, AuthState } from '@/types/auth';

// Extend User interface with avatarUrl
declare module '@/types/auth' {
  interface User {
    avatarUrl?: string;
  }
}

interface AuthContextType extends AuthState {
  login: (credentials: LoginCredentials) => Promise<void>;
  signup: (credentials: SignupCredentials) => Promise<void>;
  logout: () => void;
  clearError: () => void;
  updateUser: (userId: string, updates: Partial<User>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: true,
    error: null,
  });

  useEffect(() => {
    checkExistingAuth();
  }, []);

  const checkExistingAuth = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      const userData = localStorage.getItem('auth_user');
      
      if (token && userData) {
        const user = JSON.parse(userData);
        setAuthState({
          user,
          token,
          isAuthenticated: true,
          isLoading: false,
          error: null,
        });
      } else {
        setAuthState(prev => ({ ...prev, isLoading: false }));
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      setAuthState(prev => ({ ...prev, isLoading: false }));
    }
  };

  // Add updateUser function
  const updateUser = async (userId: string, updates: Partial<User>) => {
    setAuthState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      // Get current user data from localStorage
      const currentUser = JSON.parse(localStorage.getItem('auth_user') || '{}');
      const updatedUser = { ...currentUser, ...updates, updatedAt: new Date() };
      
      // Update localStorage
      localStorage.setItem('auth_user', JSON.stringify(updatedUser));
      
      // Also update the users array in localStorage
      const existingUsers: User[] = JSON.parse(localStorage.getItem('users') || '[]');
      const updatedUsers = existingUsers.map(u => 
        u.id === userId ? { ...u, ...updates, updatedAt: new Date() } : u
      );
      localStorage.setItem('users', JSON.stringify(updatedUsers));
      
      // Update state
      setAuthState(prev => ({
        ...prev,
        user: updatedUser,
        isLoading: false,
      }));
      
      console.log('User updated successfully:', updatedUser);
    } catch (error) {
      console.error('Update user error:', error);
      setAuthState(prev => ({
        ...prev,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to update user',
      }));
      throw error;
    }
  };

  const login = async (credentials: LoginCredentials) => {
    setAuthState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      // Basic validation
      if (!credentials.email || !credentials.password) {
        throw new Error('Email and password are required');
      }

      console.log('Login attempt:', credentials.email);
      
      // Mock login - will be replaced with actual db.ts
      const { user, token } = await mockLogin(credentials);
      
      localStorage.setItem('auth_token', token);
      localStorage.setItem('auth_user', JSON.stringify(user));
      
      setAuthState({
        user,
        token,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
    } catch (error) {
      console.error('Login error:', error);
      setAuthState(prev => ({
        ...prev,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Login failed',
      }));
      throw error;
    }
  };

  const signup = async (credentials: SignupCredentials) => {
    setAuthState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      // Basic validation
      if (!credentials.email || !credentials.password || !credentials.name) {
        throw new Error('All fields are required');
      }

      if (credentials.password !== credentials.confirmPassword) {
        throw new Error('Passwords do not match');
      }

      if (credentials.password.length < 6) {
        throw new Error('Password must be at least 6 characters');
      }

      console.log('Signup attempt:', credentials.email);
      
      // Mock signup - will be replaced with actual db.ts
      const { user, token } = await mockSignup(credentials);
      
      localStorage.setItem('auth_token', token);
      localStorage.setItem('auth_user', JSON.stringify(user));
      
      setAuthState({
        user,
        token,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
    } catch (error) {
      console.error('Signup error:', error);
      setAuthState(prev => ({
        ...prev,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Signup failed',
      }));
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
    setAuthState({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
    });
  };

  const clearError = () => {
    setAuthState(prev => ({ ...prev, error: null }));
  };

  const value: AuthContextType = {
    ...authState,
    login,
    signup,
    logout,
    clearError,
    updateUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Enhanced mock functions with proper password storage and debugging
interface StoredUser extends User {
  password: string; // Store password for mock purposes
}

async function mockLogin(credentials: LoginCredentials): Promise<{ user: User; token: string }> {
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Check if user exists in localStorage
  const existingUsers: StoredUser[] = JSON.parse(localStorage.getItem('users') || '[]');
  console.log('All stored users:', existingUsers);
  
  const storedUser = existingUsers.find((u: StoredUser) => u.email === credentials.email);
  console.log('Found user:', storedUser);
  console.log('Login password:', credentials.password);
  console.log('Stored password:', storedUser?.password);
  
  if (!storedUser) {
    throw new Error('User not found');
  }
  
  // Check if password matches
  if (credentials.password !== storedUser.password) {
    console.log('Password mismatch!');
    throw new Error('Invalid password');
  }
  
  // Return user without password
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { password: _, ...user } = storedUser;
  
  return {
    user,
    token: 'mock-jwt-token',
  };
}

async function mockSignup(credentials: SignupCredentials): Promise<{ user: User; token: string }> {
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Check if user already exists
  const existingUsers: StoredUser[] = JSON.parse(localStorage.getItem('users') || '[]');
  const userExists = existingUsers.some((u: StoredUser) => u.email === credentials.email);
  
  if (userExists) {
    throw new Error('User already exists');
  }
  
  const newStoredUser: StoredUser = {
    id: Date.now().toString(),
    email: credentials.email,
    name: credentials.name,
    password: credentials.password, // Store the actual password
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  
  console.log('Creating new user:', newStoredUser);
  
  // Save to localStorage with password
  const updatedUsers = [...existingUsers, newStoredUser];
  localStorage.setItem('users', JSON.stringify(updatedUsers));
  
  // Verify it was saved
  const verifyUsers = JSON.parse(localStorage.getItem('users') || '[]');
  console.log('Users after signup:', verifyUsers);
  
  // Return user without password
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { password: _, ...user } = newStoredUser;
  
  return {
    user,
    token: 'mock-jwt-token',
  };
}