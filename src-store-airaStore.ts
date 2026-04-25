import { create } from 'zustand';
import { type AiraMessage } from '../services/airaMock';
import { processAiraCommand } from '../services/airaService';
import { db } from '../services/firebase';
import { collection, addDoc, serverTimestamp, query, orderBy, limit, getDocs, doc, updateDoc } from 'firebase/firestore';

interface AiraState {
  isOpen: boolean;
  isTyping: boolean;
  messages: AiraMessage[];
  
  toggleDrawer: () => void;
  openDrawer: () => void;
  closeDrawer: () => void;
  sendMessage: (text: string, profile: any, context?: any) => Promise<void>;
  continueFree: (text: string, profile: any, context?: any) => Promise<void>;
  trackClick: (userId: string, itemName: string) => Promise<void>;
  clearHistory: () => void;
}

// Initial greeting
const INITIAL_MESSAGE: AiraMessage = {
  id: 'aira-init-1',
  sender: 'aira',
  text: "Hi! I'm AIRA. I specialize in helping you plan the perfect Anniversary gift, finding the right way to Apologize, or planning a Surprise gesture. How can I help your relationship today?",
};

export const useAiraStore = create<AiraState>((set, get) => ({
  isOpen: false,
  isTyping: false,
  messages: [INITIAL_MESSAGE],

  toggleDrawer: () => set((state) => ({ isOpen: !state.isOpen })),
  openDrawer: () => set({ isOpen: true }),
  closeDrawer: () => set({ isOpen: false }),

  sendMessage: async (text: string, profile: any, context = {}) => {
    if (!text.trim() || !profile) return;

    // Subscription Limit Logic
    const today = new Date().toISOString().split('T')[0];
    const isPremium = profile.plan === 'premium';
    const usageCount = profile.lastAiraDate === today ? profile.airaCount : 0;
    
    const isHardLocked = !isPremium && usageCount >= 3;
    const shouldShowPaywall = !isPremium && usageCount === 2;

    if (isHardLocked) {
      set((state) => ({
        messages: [...state.messages, {
          id: 'hard-lock-' + Date.now(),
          sender: 'aira',
          text: "You've used your 3 free daily requests. Your access is now locked for 24 hours.",
          type: 'text',
          title: "Access Locked"
        }],
      }));
      return;
    }

    const userMsg: AiraMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: text.trim(),
    };

    const nextMessages = [...get().messages, userMsg];

    if (shouldShowPaywall) {
      nextMessages.push({
        id: 'paywall-' + Date.now(),
        sender: 'aira',
        text: "Unlock the full power of AIRA to get better gift ideas that actually work.",
        title: "Get better gift ideas that actually work",
        type: 'text', // We will render a special card for this in the UI
        items: [] // Placeholder to trigger special rendering
      });
    }

    set({ messages: nextMessages, isTyping: !shouldShowPaywall });
    
    // If we showed the paywall, we don't proceed to AI yet (or maybe we do after they click "Continue Free")
    // The user said "After 2 uses... show paywall". This usually means BEFORE the 3rd use.
    if (shouldShowPaywall) return;

    try {
      // Fetch trending items to provide as context
      const clicksQ = query(collection(db, 'aira_clicks'), orderBy('timestamp', 'desc'), limit(10));
      const clicksSnap = await getDocs(clicksQ);
      const trending = clicksSnap.docs.map(d => d.data().itemName);

      const responseData = await processAiraCommand(text, { ...context, trending });
      
      const airaMsg: AiraMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'aira',
        text: responseData.description,
        title: responseData.title,
        items: responseData.items, 
      };

      set((state) => ({
        messages: [...state.messages, airaMsg],
        isTyping: false,
      }));

      // Update usage count in Firestore
      const userRef = doc(db, 'users', profile.uid);
      const newCount = profile.lastAiraDate === today ? (profile.airaCount || 0) + 1 : 1;
      await updateDoc(userRef, {
        airaCount: newCount,
        lastAiraDate: today
      });
    } catch (error) {
      set((state) => ({
        messages: [...state.messages, {
          id: (Date.now() + 1).toString(),
          sender: 'aira',
          text: 'Oops, something went wrong with my brain. Try again?',
        }],
        isTyping: false,
      }));
    }
  },

  continueFree: async (text: string, profile: any, context = {}) => {
    set({ isTyping: true });
    const today = new Date().toISOString().split('T')[0];
    
    try {
      const clicksQ = query(collection(db, 'aira_clicks'), orderBy('timestamp', 'desc'), limit(10));
      const clicksSnap = await getDocs(clicksQ);
      const trending = clicksSnap.docs.map(d => d.data().itemName);

      const responseData = await processAiraCommand(text, { ...context, trending });
      
      const airaMsg: AiraMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'aira',
        text: responseData.description,
        title: responseData.title,
        items: responseData.items, 
      };

      set((state) => ({
        messages: [...state.messages, airaMsg],
        isTyping: false,
      }));

      const userRef = doc(db, 'users', profile.uid);
      const newCount = profile.lastAiraDate === today ? (profile.airaCount || 0) + 1 : 1;
      await updateDoc(userRef, {
        airaCount: newCount,
        lastAiraDate: today
      });
    } catch (error) {
      set((state) => ({
        messages: [...state.messages, {
          id: (Date.now() + 1).toString(),
          sender: 'aira',
          text: 'Oops, something went wrong. Try again?',
        }],
        isTyping: false,
      }));
    }
  },

  trackClick: async (userId, itemName) => {
    try {
      await addDoc(collection(db, 'aira_clicks'), {
        userId,
        itemName,
        timestamp: serverTimestamp(),
      });
    } catch (error) {
      console.error("Failed to track click", error);
    }
  },

  clearHistory: () => set({ messages: [INITIAL_MESSAGE] }),
}));
