import { create } from 'zustand';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, googleProvider } from '../services/firebase';

interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  partnerCode: string;
  partnerId: string | null;
  relationshipId: string | null;
  onboarded: boolean;
  createdAt: unknown;
  anniversaryDate?: string | null;
  plan: 'free' | 'premium';
  airaCount: number;
  lastAiraDate: string | null;
}

interface AuthState {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  error: string | null;

  // Actions
  initialize: () => () => void;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  signupWithEmail: (email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  fetchProfile: (uid: string) => Promise<UserProfile | null>;
  updateProfile: (uid: string, data: Partial<UserProfile>) => Promise<void>;
  checkoutPremium: () => Promise<void>;
  clearError: () => void;
}

function generatePartnerCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  profile: null,
  loading: true,
  error: null,

  initialize: () => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const profile = await get().fetchProfile(user.uid);
        set({ user, profile, loading: false });
      } else {
        set({ user: null, profile: null, loading: false });
      }
    });
    return unsubscribe;
  },

  loginWithEmail: async (email, password) => {
    set({ loading: true, error: null });
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Login failed';
      set({ error: message, loading: false });
      throw err;
    }
  },

  signupWithEmail: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      // Create initial profile
      const partnerCode = generatePartnerCode();
      const profile: UserProfile = {
        uid: cred.user.uid,
        email: cred.user.email || email,
        displayName: '',
        photoURL: '',
        partnerCode,
        partnerId: null,
        relationshipId: null,
        onboarded: false,
        createdAt: serverTimestamp(),
        plan: 'free',
        airaCount: 0,
        lastAiraDate: null,
      };
      await setDoc(doc(db, 'users', cred.user.uid), profile);
      set({ profile });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Signup failed';
      set({ error: message, loading: false });
      throw err;
    }
  },

  loginWithGoogle: async () => {
    set({ loading: true, error: null });
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      // Check if profile exists
      const existing = await get().fetchProfile(cred.user.uid);
      if (!existing) {
        const partnerCode = generatePartnerCode();
        const profile: UserProfile = {
          uid: cred.user.uid,
          email: cred.user.email || '',
          displayName: cred.user.displayName || '',
          photoURL: cred.user.photoURL || '',
          partnerCode,
          partnerId: null,
          relationshipId: null,
          onboarded: false,
          createdAt: serverTimestamp(),
          plan: 'free',
          airaCount: 0,
          lastAiraDate: null,
        };
        await setDoc(doc(db, 'users', cred.user.uid), profile);
        set({ profile });
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Google login failed';
      set({ error: message, loading: false });
      throw err;
    }
  },

  logout: async () => {
    await signOut(auth);
    set({ user: null, profile: null });
  },

  fetchProfile: async (uid) => {
    try {
      const snap = await getDoc(doc(db, 'users', uid));
      if (snap.exists()) {
        const profile = snap.data() as UserProfile;
        set({ profile });
        return profile;
      }
      return null;
    } catch {
      return null;
    }
  },

  updateProfile: async (uid, data) => {
    try {
      await setDoc(doc(db, 'users', uid), data, { merge: true });
      const current = get().profile;
      if (current) {
        set({ profile: { ...current, ...data } });
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Update failed';
      set({ error: message });
    }
  },

  checkoutPremium: async () => {
    const { user, profile, updateProfile } = get();
    if (!user) return;

    return new Promise((resolve, reject) => {
      const options = {
        key: "rzp_test_HhWvIeYqTfGhUv",
        amount: 9900,
        currency: "INR",
        name: "Love Link",
        description: "Premium Subscription",
        handler: async function (response: any) {
          if (response.razorpay_payment_id) {
            try {
              await updateProfile(user.uid, { plan: 'premium' });
              resolve();
            } catch (err) {
              reject(err);
            }
          } else {
            reject(new Error("Payment failed"));
          }
        },
        prefill: {
          email: user.email,
          name: profile?.displayName || ""
        },
        theme: { color: "#8B5CF6" },
        modal: {
          ondismiss: () => reject(new Error("Payment cancelled"))
        }
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    });
  },

  clearError: () => set({ error: null }),
}));
