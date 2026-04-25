import { create } from 'zustand';
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  addDoc,
  serverTimestamp,
  where,
  or,
  and,
} from 'firebase/firestore';
import { db } from '../services/firebase';

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  text: string;
  timestamp: any;
}

interface ChatState {
  messages: Message[];
  loading: boolean;
  unsubscribe: (() => void) | null;
  
  initialize: (currentUserId: string, partnerId: string) => void;
  sendMessage: (senderId: string, receiverId: string, text: string) => Promise<void>;
  cleanup: () => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  messages: [],
  loading: true,
  unsubscribe: null,

  initialize: (currentUserId, partnerId) => {
    get().cleanup();

    if (!currentUserId || !partnerId) {
      set({ loading: false });
      return;
    }

    // Query messages where (sender == me AND receiver == partner) OR (sender == partner AND receiver == me)
    // Note: Firestore requires a composite index for this query.
    const q = query(
      collection(db, 'messages'),
      or(
        and(where('senderId', '==', currentUserId), where('receiverId', '==', partnerId)),
        and(where('senderId', '==', partnerId), where('receiverId', '==', currentUserId))
      ),
      orderBy('timestamp', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs: Message[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        msgs.push({
          id: docSnap.id,
          senderId: data.senderId,
          receiverId: data.receiverId,
          text: data.text,
          timestamp: data.timestamp || null,
        });
      });

      // Handle null timestamps for local optimistic writes (place them at the end)
      msgs.sort((a, b) => {
        const timeA = a.timestamp ? a.timestamp.toMillis() : Date.now();
        const timeB = b.timestamp ? b.timestamp.toMillis() : Date.now();
        return timeA - timeB;
      });

      // Prevent duplicate messages
      const uniqueMsgs = Array.from(new Map(msgs.map(m => [m.id, m])).values());

      set({ messages: uniqueMsgs, loading: false });
    }, (error) => {
      console.error("Error listening to messages:", error);
      set({ loading: false });
    });

    set({ unsubscribe });
  },

  sendMessage: async (senderId, receiverId, text) => {
    if (!text.trim() || !senderId || !receiverId) return;
    
    await addDoc(collection(db, 'messages'), {
      senderId,
      receiverId,
      text: text.trim(),
      timestamp: serverTimestamp(),
    });
  },

  cleanup: () => {
    const { unsubscribe } = get();
    if (unsubscribe) unsubscribe();
    set({ unsubscribe: null, messages: [] });
  },
}));
