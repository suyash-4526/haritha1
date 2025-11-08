'use client';

export * from './provider';
export * from './client-provider';

import { getInitialAuthToken } from '@/lib/firebase';
import { initializeApp as initializeFirebaseApp, getApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { firebaseConfig, appId as firebaseAppId } from './config';

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;

function initializeFirebase() {
  if (typeof window === 'undefined') {
    return { app: null, auth: null, db: null, appId: null };
  }
  
  if (app) {
    return { app, auth, db, appId: firebaseAppId };
  }

  try {
    app = getApp('haritha-hub');
  } catch (e) {
    app = initializeFirebaseApp(firebaseConfig, 'haritha-hub');
  }

  auth = getAuth(app);
  db = getFirestore(app);
  
  return { app, auth, db, appId: firebaseAppId };
}

export { initializeFirebase };
