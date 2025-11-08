'use client';

import { initializeApp, getApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, setLogLevel, type Firestore } from 'firebase/firestore';

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let appId: string | null = null;

function initializeFirebase() {
  if (app) return { app, auth, db, appId };

  if (typeof window === 'undefined') {
    return { app: null, auth: null, db: null, appId: null };
  }

  // These variables are expected to be injected into the window object
  // @ts-ignore
  const firebaseConfig = window.__firebase_config;
  // @ts-ignore
  appId = window.__app_id || null;

  if (!firebaseConfig || !appId) {
    console.error('Firebase configuration or App ID is missing from the window object.');
    return { app: null, auth: null, db: null, appId: null };
  }

  try {
    app = getApp('haritha-hub');
  } catch (e) {
    app = initializeApp(firebaseConfig, 'haritha-hub');
  }

  auth = getAuth(app);
  db = getFirestore(app);
  setLogLevel('debug');
  
  return { app, auth, db, appId };
}

export function getFirebaseInstances() {
    return initializeFirebase();
}

// @ts-ignore
export const getInitialAuthToken = (): string | null => typeof window !== 'undefined' ? window.__initial_auth_token || null : null;
