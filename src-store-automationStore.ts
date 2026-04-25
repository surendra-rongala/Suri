import { create } from 'zustand';
import { db } from '../services/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

export interface AutomationSettings {
  [key: string]: boolean | string | null | undefined;
  anniversaryReminder: boolean;
  checkInNudge: boolean;
  streakCelebration: boolean;
  lastNudgeSent?: string | null;
}

interface AutomationState {
  settings: AutomationSettings | null;
  loading: boolean;
  
  fetchSettings: (relationshipId: string) => Promise<void>;
  updateSettings: (relationshipId: string, data: Partial<AutomationSettings>) => Promise<void>;
}

export const useAutomationStore = create<AutomationState>((set) => ({
  settings: null,
  loading: false,

  fetchSettings: async (relationshipId) => {
    set({ loading: true });
    try {
      const snap = await getDoc(doc(db, 'automations', relationshipId));
      if (snap.exists()) {
        set({ settings: snap.data() as AutomationSettings, loading: false });
      } else {
        const defaultSettings: AutomationSettings = {
          anniversaryReminder: true,
          checkInNudge: true,
          streakCelebration: true,
        };
        await setDoc(doc(db, 'automations', relationshipId), defaultSettings);
        set({ settings: defaultSettings, loading: false });
      }
    } catch (error) {
      console.error("Failed to fetch automation settings", error);
      set({ loading: false });
    }
  },

  updateSettings: async (relationshipId, data) => {
    try {
      await setDoc(doc(db, 'automations', relationshipId), data, { merge: true });
      set((state) => ({
        settings: state.settings ? { ...state.settings, ...data } : null
      }));
    } catch (error) {
      console.error("Failed to update automation settings", error);
    }
  },
}));
