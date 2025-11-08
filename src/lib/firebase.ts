
'use client';

import { initializeApp, getApp, getApps, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { firebaseConfig, initialAuthToken, appId as firebaseAppId } from '@/firebase/config';

let app: FirebaseApp;
let auth: Auth;
let db: Firestore;

function initialize() {
  if (!getApps().length) {
    app = initializeApp(firebaseConfig, 'haritha-hub');
  } else {
    app = getApp('haritha-hub');
  }
  auth = getAuth(app);
  db = getFirestore(app);
}

// Ensure Firebase is initialized on the client
if (typeof window !== 'undefined') {
  initialize();
}

export const getFirebaseApp = (): FirebaseApp => {
  if (!app) initialize();
  return app;
};

export const getFirebaseAuth = (): Auth => {
  if (!auth) initialize();
  return auth;
};

export const getFirestoreDb = (): Firestore => {
  if (!db) initialize();
  return db;
};

export const appId = firebaseAppId;

export const getInitialAuthToken = (): string | null => initialAuthToken;

export const firebaseApp = getFirebaseApp();
export const firebaseAuth = getFirebaseAuth();
export const firestoreDb = getFirestoreDb();
