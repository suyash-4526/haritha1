'use client';

import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { onAuthStateChanged, signInWithCustomToken, signInAnonymously, type User } from 'firebase/auth';
import { useFirebase } from '@/firebase';
import { getInitialAuthToken } from '@/lib/firebase';

interface AuthContextType {
  user: User | null;
  isAnonymous: boolean | null;
  loading: boolean;
  appId: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAnonymous, setIsAnonymous] = useState<boolean | null>(null);
  const { auth, appId } = useFirebase();

  useEffect(() => {
    if (!auth) {
        setLoading(false);
        return;
    };

    // This part runs only on the client
    const initialAuthToken = getInitialAuthToken();
    if (initialAuthToken) {
        signInWithCustomToken(auth, initialAuthToken).catch((error) => {
            console.error("Custom token sign-in failed, falling back to anonymous", error);
            return signInAnonymously(auth);
        });
    } else {
        signInAnonymously(auth).catch(error => {
            console.error("Anonymous sign-in failed", error);
        });
    }

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setIsAnonymous(user?.isAnonymous ?? null);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [auth]);

  return (
    <AuthContext.Provider value={{ user, isAnonymous, loading, appId: appId }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
