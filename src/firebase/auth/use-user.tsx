'use client';

import {
  User,
  onIdTokenChanged,
} from 'firebase/auth';
import {
  useState,
  useEffect,
  createContext,
  useContext,
  ReactNode,
} from 'react';
import { useAuth, useFirebaseApp } from '@/firebase/provider';
import { initiateAnonymousSignIn } from '../non-blocking-login';

interface UserContextValue {
  user: User | null;
  isLoading: boolean;
  error: Error | null;
}

const UserContext = createContext<UserContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const auth = useAuth();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const app = useFirebaseApp();

  useEffect(() => {
    const unsubscribe = onIdTokenChanged(
      auth,
      (user) => {
        setUser(user);
        setIsLoading(false);
      },
      (error) => {
        setError(error);
        setIsLoading(false);
      }
    );
    return () => unsubscribe();
  }, [auth]);

  useEffect(() => {
    if (!isLoading && !user) {
        initiateAnonymousSignIn(auth)
    }
  }, [isLoading, user, auth]);

  if (isLoading) {
    return (
        <div className="w-full h-screen flex items-center justify-center bg-background">
            <div className="space-y-4 w-1/2">
                <div className="animate-pulse flex flex-col items-center space-y-4">
                    <div className="h-12 w-12 bg-muted rounded-full"></div>
                    <div className="h-6 w-48 bg-muted rounded-md"></div>
                </div>
            </div>
        </div>
    );
  }

  return (
    <UserContext.Provider value={{ user, isLoading, error }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = (): UserContextValue => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within an AuthProvider');
  }
  return context;
};
