'use client';

import { ReactNode, useMemo } from 'react';
import { firebaseApp, firebaseAuth, firestoreDb, appId } from '@/lib/firebase';
import { FirebaseProvider } from './provider';

export function FirebaseClientProvider({ children }: { children: ReactNode }) {
  const instances = useMemo(() => {
    return {
      app: firebaseApp,
      auth: firebaseAuth,
      db: firestoreDb,
      appId: appId,
    };
  }, []);

  if (!instances.app) {
    return null; 
  }

  return <FirebaseProvider {...instances}>{children}</FirebaseProvider>;
}
