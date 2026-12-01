import {
  GoogleAuthProvider,
  onAuthStateChanged,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { auth, db, PRIMARY_ADMIN_EMAIL } from '../firebase/config';
import { seedInitialPortfolioDataIfEmpty } from '../services/seedService';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  isAdmin: boolean;
  isVerified: boolean;
  adminCheckComplete: boolean;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  sendVerification: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

async function checkIsAuthorizedAdmin(firebaseUser: User | null): Promise<boolean> {
  if (!firebaseUser || !firebaseUser.emailVerified) {
    return false;
  }
  if (firebaseUser.email?.toLowerCase() === PRIMARY_ADMIN_EMAIL.toLowerCase()) {
    return true;
  }
  try {
    const snap = await getDoc(doc(db, 'admins', firebaseUser.uid));
    return snap.exists() && snap.data()?.role === 'admin';
  } catch {
    return false;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminCheckComplete, setAdminCheckComplete] = useState(false);

  const evaluateUser = useCallback(async (firebaseUser: User | null) => {
    setUser(firebaseUser);
    if (!firebaseUser) {
      setIsAdmin(false);
      setAdminCheckComplete(true);
      setLoading(false);
      return;
    }

    const authorized = await checkIsAuthorizedAdmin(firebaseUser);
    setIsAdmin(authorized);
    setAdminCheckComplete(true);
    setLoading(false);

    if (authorized) {
      try {
        await seedInitialPortfolioDataIfEmpty();
      } catch (err) {
        console.error('Initial portfolio seed notice:', err);
      }
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      void evaluateUser(firebaseUser);
    });
    return unsubscribe;
  }, [evaluateUser]);

  const loginWithEmail = useCallback(async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email.trim(), password);
  }, []);

  const loginWithGoogle = useCallback(async () => {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    await signInWithPopup(auth, provider);
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
  }, []);

  const sendVerification = useCallback(async () => {
    if (auth.currentUser && !auth.currentUser.emailVerified) {
      await sendEmailVerification(auth.currentUser);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    if (auth.currentUser) {
      await auth.currentUser.reload();
      await evaluateUser(auth.currentUser);
    }
  }, [evaluateUser]);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAdmin,
        isVerified: Boolean(user?.emailVerified),
        adminCheckComplete,
        loginWithEmail,
        loginWithGoogle,
        logout,
        sendVerification,
        refreshUser,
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
