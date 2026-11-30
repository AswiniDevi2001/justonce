import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../firebase';
import {
  UserPrivateProfile,
  UserPublicProfile,
  VALIDATION_LIMITS,
} from '../types/marketplace';
import { sanitizeText } from '../utils/formatters';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  signingIn: boolean;
  authError: string | null;
  publicProfile: UserPublicProfile | null;
  privateProfile: UserPrivateProfile | null;
  signInWithGoogle: () => Promise<User | null>;
  logout: () => Promise<void>;
  saveUserProfile: (updates: {
    displayName: string;
    city: string;
    phone: string;
    neighborhood: string;
  }) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [publicProfile, setPublicProfile] = useState<UserPublicProfile | null>(null);
  const [privateProfile, setPrivateProfile] = useState<UserPrivateProfile | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setAuthError(null);

      if (!currentUser) {
        setPublicProfile(null);
        setPrivateProfile(null);
        setAuthReady(true);
        return;
      }

      try {
        const publicRef = doc(db, 'users', currentUser.uid);
        const privateRef = doc(db, 'users', currentUser.uid, 'private', 'info');

        let publicSnap;
        try {
          publicSnap = await getDoc(publicRef);
        } catch (err) {
          handleFirestoreError(err, OperationType.GET, `users/${currentUser.uid}`);
        }

        const defaultName = sanitizeText(
          currentUser.displayName || 'Community Member',
          VALIDATION_LIMITS.displayName.max
        ) || 'Community Member';
        const defaultPhoto = sanitizeText(currentUser.photoURL || '', 500);

        if (!publicSnap.exists()) {
          const initialPublic = {
            uid: currentUser.uid,
            displayName: defaultName,
            city: 'Bengaluru',
            photoURL: defaultPhoto,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          try {
            await setDoc(publicRef, initialPublic);
          } catch (err) {
            handleFirestoreError(err, OperationType.CREATE, `users/${currentUser.uid}`);
          }
          setPublicProfile({
            uid: currentUser.uid,
            displayName: defaultName,
            city: 'Bengaluru',
            photoURL: defaultPhoto,
          });
        } else {
          const data = publicSnap.data();
          setPublicProfile({
            uid: String(data.uid || currentUser.uid),
            displayName: String(data.displayName || defaultName),
            city: String(data.city || 'Bengaluru'),
            photoURL: String(data.photoURL || ''),
          });
        }

        let privateSnap;
        try {
          privateSnap = await getDoc(privateRef);
        } catch (err) {
          handleFirestoreError(err, OperationType.GET, `users/${currentUser.uid}/private/info`);
        }

        const safeEmail = sanitizeText(currentUser.email || '', 160);
        if (!privateSnap.exists()) {
          const initialPrivate = {
            uid: currentUser.uid,
            email: safeEmail,
            phone: '',
            neighborhood: '',
            updatedAt: serverTimestamp(),
          };
          try {
            await setDoc(privateRef, initialPrivate);
          } catch (err) {
            handleFirestoreError(err, OperationType.CREATE, `users/${currentUser.uid}/private/info`);
          }
          setPrivateProfile({
            uid: currentUser.uid,
            email: safeEmail,
            phone: '',
            neighborhood: '',
          });
        } else {
          const pData = privateSnap.data();
          setPrivateProfile({
            uid: String(pData.uid || currentUser.uid),
            email: String(pData.email || safeEmail),
            phone: String(pData.phone || ''),
            neighborhood: String(pData.neighborhood || ''),
          });
        }
      } catch (err) {
        console.error('Failed to initialize user profile:', err);
      } finally {
        setAuthReady(true);
      }
    });

    return () => unsubscribe();
  }, []);

  const signInWithGoogle = async (): Promise<User | null> => {
    setSigningIn(true);
    setAuthError(null);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      return cred.user;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to complete Google sign-in.';
      setAuthError(msg.includes('popup-closed-by-user') ? 'Sign-in window was closed.' : msg);
      return null;
    } finally {
      setSigningIn(false);
    }
  };

  const logout = async (): Promise<void> => {
    setAuthError(null);
    await signOut(auth);
  };

  const saveUserProfile = async (updates: {
    displayName: string;
    city: string;
    phone: string;
    neighborhood: string;
  }): Promise<void> => {
    if (!user) throw new Error('Please sign in first.');

    const displayName =
      sanitizeText(updates.displayName, VALIDATION_LIMITS.displayName.max) || 'Community Member';
    const city =
      sanitizeText(updates.city, VALIDATION_LIMITS.city.max).length >= VALIDATION_LIMITS.city.min
        ? sanitizeText(updates.city, VALIDATION_LIMITS.city.max)
        : 'Bengaluru';
    const phone = sanitizeText(updates.phone, VALIDATION_LIMITS.phone.max);
    const neighborhood = sanitizeText(updates.neighborhood, VALIDATION_LIMITS.neighborhood.max);

    const publicRef = doc(db, 'users', user.uid);
    const privateRef = doc(db, 'users', user.uid, 'private', 'info');

    try {
      await updateDoc(publicRef, {
        displayName,
        city,
        photoURL: sanitizeText(user.photoURL || '', 500),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
    }

    try {
      await updateDoc(privateRef, {
        email: sanitizeText(user.email || '', 160),
        phone,
        neighborhood,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}/private/info`);
    }

    setPublicProfile((prev) =>
      prev
        ? { ...prev, displayName, city }
        : { uid: user.uid, displayName, city, photoURL: user.photoURL || '' }
    );
    setPrivateProfile((prev) =>
      prev
        ? { ...prev, phone, neighborhood }
        : { uid: user.uid, email: user.email || '', phone, neighborhood }
    );
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        signingIn,
        authError,
        publicProfile,
        privateProfile,
        signInWithGoogle,
        logout,
        saveUserProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
