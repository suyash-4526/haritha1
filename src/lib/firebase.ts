
'use client';

import { initializeApp, getApp, getApps, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { firebaseConfig, initialAuthToken, appId as firebaseAppId } from '@/firebase/config';

let app: FirebaseApp;
let auth: Auth;
let db: Firestore;

// Check if Firebase has already been initialized
if (!getApps().length) {
  app = initializeApp(firebaseConfig, 'haritha-hub');
} else {
  app = getApp('haritha-hub');
}

auth = getAuth(app);
db = getFirestore(app);

export const firebaseApp = app;
export const firebaseAuth = auth;
export const firestoreDb = db;
export const appId = firebaseAppId;

export const getInitialAuthToken = (): string | null => initialAuthToken;
