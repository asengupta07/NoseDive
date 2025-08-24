'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { generateNewWallet, privateKeyToAddress } from './wallet';

export interface UserProfile {
  handle: string;
  bio: string;
  profilePic: File | null;
  interests: string[];
  suggestedFollows: string[];
  walletAddress: string;
  privateKey: string;
  isOnboarded: boolean;
}

interface UserContextType {
  user: UserProfile | null;
  setUser: (user: UserProfile | null) => void;
  updateUserProfile: (updates: Partial<UserProfile>) => void;
  createWallet: () => void;
  isInitialized: boolean;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    // Load user data from localStorage on mount
    const savedUser = localStorage.getItem('nosedive_user');
    if (savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser);
        setUser(parsedUser);
      } catch (error) {
        console.error('Failed to parse saved user data:', error);
        localStorage.removeItem('nosedive_user');
      }
    }
    setIsInitialized(true);
  }, []);

  const updateUserProfile = (updates: Partial<UserProfile>) => {
    if (user) {
      const updatedUser = { ...user, ...updates };
      setUser(updatedUser);
      localStorage.setItem('nosedive_user', JSON.stringify(updatedUser));
    }
  };

  const createWallet = () => {
    const wallet = generateNewWallet();
    if (user) {
      const updatedUser = {
        ...user,
        walletAddress: wallet.address,
        privateKey: wallet.privateKey,
      };
      setUser(updatedUser);
      localStorage.setItem('nosedive_user', JSON.stringify(updatedUser));
    }
  };

  const handleSetUser = (newUser: UserProfile | null) => {
    setUser(newUser);
    if (newUser) {
      localStorage.setItem('nosedive_user', JSON.stringify(newUser));
    } else {
      localStorage.removeItem('nosedive_user');
    }
  };

  return (
    <UserContext.Provider
      value={{
        user,
        setUser: handleSetUser,
        updateUserProfile,
        createWallet,
        isInitialized,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}
