import { create } from 'zustand';
import {
  collection,
  query,
  where,
  getDocs,
  addDoc,
  serverTimestamp,
  updateDoc,
  doc,
  getDoc,
  orderBy,
  limit,
} from 'firebase/firestore';
import { db } from '../services/firebase';

export interface CheckIn {
  id: string;
  userId: string;
  partnerId: string;
  mood: string;
  note: string;
  createdAt: any;
  dateStr: string; // YYYY-MM-DD
}

interface CheckInState {
  userCheckIn: CheckIn | null;
  partnerCheckIn: CheckIn | null;
  loading: boolean;
  
  fetchTodayCheckIns: (userId: string, partnerId: string) => Promise<void>;
  submitCheckIn: (userId: string, partnerId: string, relationshipId: string, mood: string, note: string) => Promise<void>;
}

export const useCheckInStore = create<CheckInState>((set) => ({
  userCheckIn: null,
  partnerCheckIn: null,
  loading: true,

  fetchTodayCheckIns: async (userId, partnerId) => {
    set({ loading: true });
    try {
      const today = new Date().toISOString().split('T')[0];
      
      // Query for user's check-in today
      const userQ = query(
        collection(db, 'checkins'),
        where('userId', '==', userId),
        where('dateStr', '==', today),
        limit(1)
      );
      
      // Query for partner's check-in today
      const partnerQ = query(
        collection(db, 'checkins'),
        where('userId', '==', partnerId),
        where('dateStr', '==', today),
        limit(1)
      );
      
      const [userSnap, partnerSnap] = await Promise.all([
        getDocs(userQ),
        getDocs(partnerQ)
      ]);

      const userDoc = userSnap.docs[0];
      const partnerDoc = partnerSnap.docs[0];

      set({
        userCheckIn: userDoc ? { id: userDoc.id, ...userDoc.data() } as CheckIn : null,
        partnerCheckIn: partnerDoc ? { id: partnerDoc.id, ...partnerDoc.data() } as CheckIn : null,
        loading: false
      });
    } catch (error) {
      console.error("Failed to fetch check-ins", error);
      set({ loading: false });
    }
  },

  submitCheckIn: async (userId, partnerId, relationshipId, mood, note) => {
    const today = new Date().toISOString().split('T')[0];
    
    // 1. Check if already checked in today (extra safety)
    const q = query(
      collection(db, 'checkins'),
      where('userId', '==', userId),
      where('dateStr', '==', today)
    );
    const snap = await getDocs(q);
    if (!snap.empty) return;

    // 2. Save check-in to root collection
    const checkInData = {
      userId,
      partnerId,
      mood,
      note: note.trim().slice(0, 100),
      createdAt: serverTimestamp(),
      dateStr: today,
    };
    
    const docRef = await addDoc(collection(db, 'checkins'), checkInData);

    // 3. Streak logic on relationship document
    const relRef = doc(db, 'relationships', relationshipId);
    const relSnap = await getDoc(relRef);
    
    if (relSnap.exists()) {
      const data = relSnap.data();
      const lastStreakDate = data.lastStreakDate || '';
      
      // Check if partner already checked in today
      const partnerQ = query(
        collection(db, 'checkins'),
        where('userId', '==', partnerId),
        where('dateStr', '==', today)
      );
      const partnerSnap = await getDocs(partnerQ);
      
      if (!partnerSnap.empty) {
        // Both checked in today!
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split('T')[0];
        
        let newStreak = 1;
        if (lastStreakDate === yesterdayStr) {
          newStreak = (data.streak || 0) + 1;
        }
        
        await updateDoc(relRef, {
          streak: newStreak,
          lastStreakDate: today,
          lastActivity: serverTimestamp()
        });
      }
    }

    set((state) => ({
      userCheckIn: { id: docRef.id, ...checkInData, createdAt: new Date() } as CheckIn
    }));
  },
}));
