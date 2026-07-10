import { useEffect } from 'react';
import { onAuthStateChanged, signInWithPopup, signInWithEmailAndPassword,
  createUserWithEmailAndPassword, signOut, sendPasswordResetEmail } from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, googleProvider } from '@/lib/firebase';
import { useAuthStore } from '@/store/authStore';
import { User } from '@/types';

const SUPER_ADMIN_EMAIL = 'mugilans2401@gmail.com';

async function upsertUser(firebaseUser: import('firebase/auth').User): Promise<User> {
  const role = firebaseUser.email === SUPER_ADMIN_EMAIL ? 'superadmin' : 'user';
  const now = new Date().toISOString();

  // Build a local user from Firebase Auth data as fallback
  const localUser: User = {
    uid: firebaseUser.uid,
    name: firebaseUser.displayName || 'User',
    email: firebaseUser.email || '',
    photoURL: firebaseUser.photoURL || '',
    role,
    createdAt: now,
    lastLogin: now,
  };

  // Try to sync with Firestore, but don't block login if it fails
  try {
    const userRef = doc(db, 'users', firebaseUser.uid);
    const snap = await getDoc(userRef);

    if (!snap.exists()) {
      await setDoc(userRef, { ...localUser, createdAt: serverTimestamp(), lastLogin: serverTimestamp() });
      return localUser;
    } else {
      await setDoc(userRef, { lastLogin: serverTimestamp() }, { merge: true });
      const data = snap.data();
      return {
        uid: firebaseUser.uid,
        name: data.name || firebaseUser.displayName || 'User',
        email: data.email || firebaseUser.email || '',
        photoURL: data.photoURL || firebaseUser.photoURL || '',
        role: data.email === SUPER_ADMIN_EMAIL ? 'superadmin' : (data.role || 'user'),
        createdAt: data.createdAt?.toDate?.()?.toISOString() || now,
        lastLogin: now,
      };
    }
  } catch (err) {
    console.warn('Firestore sync failed, using local auth data:', err);
    return localUser;
  }
}

export function useAuthListener() {
  const { setUser, setLoading } = useAuthStore();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const user = await upsertUser(firebaseUser);
          setUser(user);
        } catch {
          setUser(null);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, [setUser, setLoading]);
}

export async function loginWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return upsertUser(result.user);
}

export async function loginWithEmail(email: string, password: string): Promise<User> {
  const result = await signInWithEmailAndPassword(auth, email, password);
  return upsertUser(result.user);
}

export async function signupWithEmail(name: string, email: string, password: string): Promise<User> {
  const result = await createUserWithEmailAndPassword(auth, email, password);
  // Set display name
  const { updateProfile } = await import('firebase/auth');
  await updateProfile(result.user, { displayName: name });
  return upsertUser(result.user);
}

export async function resetPassword(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email);
}

export async function logout(): Promise<void> {
  await signOut(auth);
}
