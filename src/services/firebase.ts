import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  sendEmailVerification,
  signOut,
  onAuthStateChanged,
  updateProfile,
  User as FirebaseUser,
  browserLocalPersistence,
  setPersistence,
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { UserProfile } from '../types';

// Initialize Firebase App
export const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// Initialize Auth with local persistence
export const auth = getAuth(app);
setPersistence(auth, browserLocalPersistence).catch((err) => {
  console.warn('[Firebase Auth] Persistence error:', err);
});

// Initialize Firestore
export const db = getFirestore(app);

// Google Auth Provider setup
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account',
});

// Helper: Convert Firebase User to NUVIO UserProfile
export function mapFirebaseUserToProfile(fbUser: FirebaseUser): UserProfile {
  return {
    id: fbUser.uid,
    name: fbUser.displayName || fbUser.email?.split('@')[0] || 'NUVIO Member',
    email: fbUser.email || '',
    phoneNumber: fbUser.phoneNumber || '',
    avatarUrl: fbUser.photoURL || '',
    role: 'Personal Pro',
    plan: 'pro',
    createdAt: fbUser.metadata.creationTime || new Date().toISOString().split('T')[0],
  };
}

export const FirebaseAuthService = {
  mapFirebaseUserToProfile,
  // Sign In with Google via Popup
  signInWithGoogle: async (): Promise<UserProfile> => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      return mapFirebaseUserToProfile(result.user);
    } catch (error: any) {
      console.error('[Firebase] Google sign-in failed:', error);
      if (error.code === 'auth/popup-closed-by-user') {
        throw new Error('Google sign-in was cancelled.');
      }
      if (error.code === 'auth/popup-blocked') {
        throw new Error('Popup blocked by browser. Please allow popups for this site.');
      }
      throw new Error(error.message || 'Google authentication failed.');
    }
  },

  // Register with Email and Password
  registerWithEmail: async (
    name: string,
    email: string,
    password: string
  ): Promise<{ profile: UserProfile; emailSent: boolean }> => {
    try {
      const cleanEmail = email.trim();
      const cleanName = name.trim();

      const userCredential = await createUserWithEmailAndPassword(auth, cleanEmail, password);

      // Set user display name
      if (cleanName) {
        await updateProfile(userCredential.user, {
          displayName: cleanName,
        });
      }

      // Send verification email
      let emailSent = false;
      try {
        await sendEmailVerification(userCredential.user);
        emailSent = true;
      } catch (e) {
        console.warn('[Firebase] Could not send verification email:', e);
      }

      const profile = mapFirebaseUserToProfile(userCredential.user);
      if (cleanName) profile.name = cleanName;

      return { profile, emailSent };
    } catch (error: any) {
      console.error('[Firebase] Registration failed:', error);
      if (error.code === 'auth/email-already-in-use') {
        throw new Error('An account already exists with this email. Please sign in instead.');
      }
      if (error.code === 'auth/invalid-email') {
        throw new Error('Please enter a valid email address.');
      }
      if (error.code === 'auth/weak-password') {
        throw new Error('Password should be at least 6 characters.');
      }
      throw new Error(error.message || 'Registration failed.');
    }
  },

  // Login with Email and Password
  loginWithEmail: async (email: string, password: string): Promise<UserProfile> => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email.trim(), password);
      return mapFirebaseUserToProfile(userCredential.user);
    } catch (error: any) {
      console.error('[Firebase] Email sign-in failed:', error);
      if (
        error.code === 'auth/invalid-credential' ||
        error.code === 'auth/user-not-found' ||
        error.code === 'auth/wrong-password'
      ) {
        throw new Error('Invalid email or password. Please try again.');
      }
      if (error.code === 'auth/too-many-requests') {
        throw new Error('Too many failed attempts. Please reset your password or try again later.');
      }
      throw new Error(error.message || 'Authentication failed.');
    }
  },

  // Send Password Reset Email
  sendPasswordReset: async (email: string): Promise<void> => {
    try {
      await sendPasswordResetEmail(auth, email.trim());
    } catch (error: any) {
      console.error('[Firebase] Password reset error:', error);
      if (error.code === 'auth/user-not-found') {
        throw new Error('No registered account was found with this email.');
      }
      if (error.code === 'auth/invalid-email') {
        throw new Error('Please enter a valid email address.');
      }
      throw new Error(error.message || 'Failed to send password reset email.');
    }
  },

  // Sign Out
  logout: async (): Promise<void> => {
    try {
      await signOut(auth);
    } catch (error: any) {
      console.error('[Firebase] Logout error:', error);
    }
  },

  // Listen to Auth State changes
  onAuthStateChanged: (callback: (profile: UserProfile | null) => void) => {
    return onAuthStateChanged(auth, (fbUser) => {
      if (fbUser) {
        callback(mapFirebaseUserToProfile(fbUser));
      } else {
        callback(null);
      }
    });
  },
};
