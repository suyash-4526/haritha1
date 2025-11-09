'use client';
import {
  Auth, // Import Auth type for type hinting
  signInAnonymously,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';

/** Initiate anonymous sign-in (non-blocking). */
export function initiateAnonymousSignIn(authInstance: Auth) {
  // CRITICAL: Call signInAnonymously directly. Do NOT use 'await signInAnonymously(...)'.
  signInAnonymously(authInstance).catch(error => {
    // Although sign-in errors are less common to be permission-based,
    // we can still log them or handle them if needed.
    console.error("Anonymous sign-in error:", error);
  });
  // Code continues immediately. Auth state change is handled by onAuthStateChanged listener.
}

/** Initiate email/password sign-up (non-blocking). */
export function initiateEmailSignUp(authInstance: Auth, email: string, password: string): Promise<any> {
  // CRITICAL: Call createUserWithEmailAndPassword directly. Do NOT use 'await'.
  return createUserWithEmailAndPassword(authInstance, email, password);
  // Errors should be caught by the caller using .catch()
}

/** Initiate email/password sign-in (non-blocking). */
export function initiateEmailSignIn(authInstance: Auth, email: string, password: string): Promise<any> {
  // CRITICAL: Call signInWithEmailAndPassword directly. Do NOT use 'await'.
  return signInWithEmailAndPassword(authInstance, email, password);
  // Errors should be caught by the caller using .catch()
}

/** Initiate sign-out (non-blocking). */
export function initiateSignOut(authInstance: Auth) {
    signOut(authInstance).catch(error => {
        console.error("Sign out error:", error);
    });
}
