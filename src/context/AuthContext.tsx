'use client';

import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { onAuthStateChanged, signInWithCustomToken, signInAnonymously, type User } from 'firebase/auth';
import { getFirebaseInstances, getInitialAuthToken } from '@/lib/firebase';
import { Skeleton } from '@/components/ui/skeleton';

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
  const [appId, setAppId] = useState<string | null>(null);

  useEffect(() => {
    const { auth, appId: firebaseAppId } = getFirebaseInstances();
    if (!auth || !firebaseAppId) {
        // Retry or handle error if firebase is not initialized
        const timer = setTimeout(() => setLoading(false), 2000); // prevent infinite loading screen
        return () => clearTimeout(timer);
    };

    setAppId(firebaseAppId);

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
  }, []);

  if (loading) {
    return (
      <div className="w-full h-screen flex items-center justify-center bg-background">
        <div className="space-y-4 w-1/2">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-48 w-full" />
            <div className="grid grid-cols-3 gap-4">
                <Skeleton className="h-32 w-full" />
                <Skeleton className="h-32 w-full" />
                <Skeleton className="h-32 w-full" />
            </div>
        </div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, isAnonymous, loading, appId }}>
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
