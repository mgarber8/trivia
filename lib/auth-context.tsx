"use client";

import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import type { User } from "./types";
import { mockUsers, getCurrentUser } from "./mock-data";

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  signup: (username: string, displayName: string, password: string) => Promise<boolean>;
  logout: () => void;
  updateUser: (updates: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const login = useCallback(async (username: string, _password: string): Promise<boolean> => {
    setIsLoading(true);
    
    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 500));
    
    // For demo: find user by username or use current-user
    const foundUser = mockUsers.find(
      (u) => u.username.toLowerCase() === username.toLowerCase()
    );
    
    if (foundUser) {
      setUser(foundUser);
      setIsLoading(false);
      return true;
    }
    
    // Default to demo user for any login
    setUser(getCurrentUser());
    setIsLoading(false);
    return true;
  }, []);

  const signup = useCallback(async (
    username: string,
    displayName: string,
    _password: string
  ): Promise<boolean> => {
    setIsLoading(true);
    
    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 500));
    
    // Check if username already exists
    const exists = mockUsers.some(
      (u) => u.username.toLowerCase() === username.toLowerCase()
    );
    
    if (exists) {
      setIsLoading(false);
      return false;
    }
    
    // Create new user (in real app, this would be saved to DB)
    const newUser: User = {
      id: `user-${Date.now()}`,
      username,
      displayName,
      avatarUrl: undefined,
      createdAt: new Date(),
      lifetimePoints: 0,
      currentStreak: 0,
      longestStreak: 0,
      quizzesCompleted: 0,
      totalCorrectAnswers: 0,
      totalQuestionsAnswered: 0,
      totalResponseTimeMs: 0,
    };
    
    setUser(newUser);
    setIsLoading(false);
    return true;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
  }, []);

  const updateUser = useCallback((updates: Partial<User>) => {
    setUser((prev) => (prev ? { ...prev, ...updates } : null));
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        signup,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
