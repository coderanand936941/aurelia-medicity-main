import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile as firebaseUpdateProfile,
} from 'firebase/auth';
import { auth, firebaseReady, googleProvider } from '../config/firebase';
import { HOSPITAL_CONFIG } from '../config/hospitalConfig';
import {
  createUserProfile,
  ensureDemoPatientData,
  getUserProfile,
  updateUserProfile,
} from '../services/dataService';

const DEMO_SESSION_KEY = 'aurelia_medicity_demo_user_v1';
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (firebaseReady) {
      const unsub = onAuthStateChanged(auth, async (fbUser) => {
        if (!fbUser) {
          setUser(null);
          setLoading(false);
          return;
        }
        try {
          let profile = await getUserProfile(fbUser.uid);
          if (!profile) {
            profile = await createUserProfile({
              uid: fbUser.uid,
              email: fbUser.email,
              displayName: fbUser.displayName || fbUser.email?.split('@')[0] || 'Patient',
              photoURL: fbUser.photoURL || null,
            });
          }
          setUser(profile);
        } catch (err) {
          console.warn('[Auth] Profile sync warning:', err);
          setUser({
            uid: fbUser.uid,
            email: (fbUser.email || '').toLowerCase(),
            displayName: fbUser.displayName || 'Patient',
            role: 'patient',
          });
        } finally {
          setLoading(false);
        }
      });
      return () => unsub();
    }

    // Demo Mode persistence
    try {
      const saved = localStorage.getItem(DEMO_SESSION_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        ensureDemoPatientData(parsed);
        setUser(parsed);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  const persistDemoUser = (profile) => {
    localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(profile));
    ensureDemoPatientData(profile);
    setUser(profile);
    return profile;
  };

  const login = useCallback(async (email, password) => {
    const cleanEmail = email.trim().toLowerCase();
    if (firebaseReady) {
      const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
      const profile = await getUserProfile(cred.user.uid);
      return profile;
    }
    // Demo mode accepts any non-empty email/password or demo account
    const nameFromEmail = cleanEmail
      .split('@')[0]
      .replace(/[._-]+/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());
    const demoUid = `demo-${btoa(cleanEmail).replace(/[^a-zA-Z0-9]/g, '').slice(0, 12)}`;
    const existing = await getUserProfile(demoUid);
    if (existing) return persistDemoUser(existing);
    const created = await createUserProfile({
      uid: demoUid,
      email: cleanEmail,
      displayName:
        cleanEmail === HOSPITAL_CONFIG.demoPatientAccount.email
          ? HOSPITAL_CONFIG.demoPatientAccount.displayName
          : nameFromEmail,
      phone: HOSPITAL_CONFIG.demoPatientAccount.phone,
    });
    return persistDemoUser(created);
  }, []);

  const register = useCallback(async ({ displayName, email, phone, password }) => {
    const cleanEmail = email.trim().toLowerCase();
    if (firebaseReady) {
      const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
      await firebaseUpdateProfile(cred.user, { displayName: displayName.trim() });
      const profile = await createUserProfile({
        uid: cred.user.uid,
        email: cleanEmail,
        displayName: displayName.trim(),
        phone: (phone || '').trim(),
      });
      setUser(profile);
      return profile;
    }
    const demoUid = `demo-${btoa(cleanEmail).replace(/[^a-zA-Z0-9]/g, '').slice(0, 12)}`;
    const profile = await createUserProfile({
      uid: demoUid,
      email: cleanEmail,
      displayName: displayName.trim(),
      phone: (phone || '').trim(),
    });
    return persistDemoUser(profile);
  }, []);

  const loginWithGoogle = useCallback(async () => {
    if (firebaseReady && googleProvider) {
      const cred = await signInWithPopup(auth, googleProvider);
      let profile = await getUserProfile(cred.user.uid);
      if (!profile) {
        profile = await createUserProfile({
          uid: cred.user.uid,
          email: cred.user.email,
          displayName: cred.user.displayName || 'Patient',
          photoURL: cred.user.photoURL || null,
        });
      }
      setUser(profile);
      return profile;
    }
    // Demo mode 1-click Google sign-in emulation
    return login(HOSPITAL_CONFIG.demoPatientAccount.email, HOSPITAL_CONFIG.demoPatientAccount.password);
  }, [login]);

  const loginAsDemoPatient = useCallback(async () => {
    return login(HOSPITAL_CONFIG.demoPatientAccount.email, HOSPITAL_CONFIG.demoPatientAccount.password);
  }, [login]);

  const logout = useCallback(async () => {
    if (firebaseReady) {
      await firebaseSignOut(auth);
      setUser(null);
      return;
    }
    localStorage.removeItem(DEMO_SESSION_KEY);
    setUser(null);
  }, []);

  const saveProfile = useCallback(
    async (updates) => {
      if (!user?.uid) return null;
      const updated = await updateUserProfile(user.uid, updates);
      if (!firebaseReady) {
        localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(updated));
      }
      setUser(updated);
      return updated;
    },
    [user]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isLiveFirebase: firebaseReady,
        login,
        register,
        loginWithGoogle,
        loginAsDemoPatient,
        logout,
        saveProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
