
'use client';

import { initializeApp, getApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth, connectAuthEmulator } from 'firebase/auth';
import { getFirestore, type Firestore, connectFirestoreEmulator } from 'firebase/firestore';
import { firebaseConfig, initialAuthToken, appId as firebaseAppId } from '@/firebase/config';

let app: FirebaseApp;
let auth: Auth;
let db: Firestore;

function initializeFirebase() {
  const isInitialized = !!app;

  if (!isInitialized) {
    try {
      app = getApp('haritha-hub');
    } catch (e) {
      app = initializeApp(firebaseConfig, 'haritha-hub');
    }

    auth = getAuth(app);
    db = getFirestore(app);
  }

  return { app, auth, db, appId: firebaseAppId, isInitialized };
}

export const { app: firebaseApp, auth: firebaseAuth, db: firestoreDb, appId } = initializeFirebase();

export const getInitialAuthToken = (): string | null => initialAuthToken;
