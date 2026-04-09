import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInAnonymously,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../firebase/config';
import type { DemoRole, UserProfile } from '../types';

const DEMO_SHARED_SECRET = process.env.EXPO_PUBLIC_DEMO_PASSWORD;

const DEMO_USERS: Record<DemoRole, { email: string; displayName: string }> = {
  requester: {
    email: 'requester@demo.local',
    displayName: 'Demo Requester',
  },
  helper: {
    email: 'helper@demo.local',
    displayName: 'Demo Helper',
  },
};

async function ensureDemoUser(role: DemoRole) {
  const { email, displayName } = DEMO_USERS[role];
  const applyDemoProfile = async () => {
    if (!auth.currentUser) return;
    await setDoc(doc(db, 'users', auth.currentUser.uid), {
      userId: auth.currentUser.uid,
      displayName,
      block: role === 'requester' ? 'Block 412' : 'Block 413',
      skills: role === 'helper' ? ['Repairs'] : [],
      attributes: role === 'helper' ? ['Can Walk'] : [],
      createdAt: serverTimestamp(),
    }, { merge: true });
  };

  if (DEMO_SHARED_SECRET) {
    try {
      await signInWithEmailAndPassword(auth, email, DEMO_SHARED_SECRET);
      await applyDemoProfile();
      return;
    } catch (err: any) {
      const shouldCreate =
        err?.code === 'auth/user-not-found' ||
        err?.code === 'auth/invalid-credential' ||
        err?.code === 'auth/invalid-login-credentials';

      if (shouldCreate) {
        try {
          await createUserWithEmailAndPassword(auth, email, DEMO_SHARED_SECRET);
          await applyDemoProfile();
          return;
        } catch (createErr: any) {
          if (createErr?.code === 'auth/email-already-in-use') {
            throw new Error(
              'Demo account exists with another password. Update EXPO_PUBLIC_DEMO_PASSWORD or remove the demo users in Firebase Auth.'
            );
          }
        }
      }
    }
  }

  // Fallback: if Email/Password is not configured or env secret is missing,
  // still let demos proceed by anonymous auth with role-based profile identity.
  await signInAnonymously(auth);
  await applyDemoProfile();
}

interface AuthContextValue {
  firebaseUser: User | null;
  userProfile: UserProfile | null;
  isLoading: boolean;
  refreshProfile: () => Promise<void>;
  loginAsDemoUser: (role: DemoRole) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  firebaseUser: null,
  userProfile: null,
  isLoading: true,
  refreshProfile: async () => {},
  loginAsDemoUser: async () => {},
  logout: async () => {},
});

export function AuthProvider({ children }: Readonly<{ children: React.ReactNode }>) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadProfile = useCallback(async (uid: string) => {
    const ref = doc(db, 'users', uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      setUserProfile(snap.data() as UserProfile);
    } else {
      // First-time user — create a blank profile
      const newProfile: Omit<UserProfile, 'createdAt'> & { createdAt: ReturnType<typeof serverTimestamp> } = {
        userId: uid,
        displayName: '',
        block: 'Block 412',
        skills: [],
        attributes: [],
        createdAt: serverTimestamp(),
      };
      await setDoc(ref, newProfile);
      setUserProfile({ ...newProfile, createdAt: null as any });
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    if (firebaseUser) {
      await loadProfile(firebaseUser.uid);
    }
  }, [firebaseUser, loadProfile]);

  const loginAsDemoUser = useCallback(async (role: DemoRole) => {
    setIsLoading(true);
    try {
      await ensureDemoUser(role);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setFirebaseUser(user);
        await loadProfile(user.uid);
      } else {
        setFirebaseUser(null);
        setUserProfile(null);
      }
      setIsLoading(false);
    });
    return unsubscribe;
  }, [loadProfile]);

  const value = useMemo(
    () => ({
      firebaseUser,
      userProfile,
      isLoading,
      refreshProfile,
      loginAsDemoUser,
      logout,
    }),
    [firebaseUser, userProfile, isLoading, refreshProfile, loginAsDemoUser, logout]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
