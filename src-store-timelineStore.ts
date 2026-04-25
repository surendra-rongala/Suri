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
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../services/firebase';

export interface TimelinePost {
  id: string;
  text?: string | null;
  imageUrl?: string | null;
  userId: string;
  partnerId: string;
  createdAt: any;
}

interface TimelineState {
  posts: TimelinePost[];
  loading: boolean;
  uploading: boolean;
  uploadProgress: number;
  unsubscribe: (() => void) | null;
  
  initialize: (currentUserId: string, partnerId: string) => void;
  addPost: (userId: string, partnerId: string, text: string, file: File | null) => Promise<void>;
  cleanup: () => void;
}

export const useTimelineStore = create<TimelineState>((set, get) => ({
  posts: [],
  loading: true,
  uploading: false,
  uploadProgress: 0,
  unsubscribe: null,

  initialize: (currentUserId, partnerId) => {
    get().cleanup();

    if (!currentUserId || !partnerId) {
      set({ loading: false });
      return;
    }

    // Query posts where (userId == me AND partnerId == partner) OR (userId == partner AND partnerId == me)
    const q = query(
      collection(db, 'timeline'),
      or(
        and(where('userId', '==', currentUserId), where('partnerId', '==', partnerId)),
        and(where('userId', '==', partnerId), where('partnerId', '==', currentUserId))
      ),
      orderBy('createdAt', 'desc') // Newest first
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const posts: TimelinePost[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        posts.push({
          id: docSnap.id,
          text: data.text,
          imageUrl: data.imageUrl,
          userId: data.userId,
          partnerId: data.partnerId,
          createdAt: data.createdAt || null,
        });
      });
      
      // Handle null timestamps for local optimistic writes (place them at the top since it's desc)
      posts.sort((a, b) => {
        const timeA = a.createdAt ? a.createdAt.toMillis() : Date.now();
        const timeB = b.createdAt ? b.createdAt.toMillis() : Date.now();
        return timeB - timeA;
      });

      // Prevent duplicates
      const uniquePosts = Array.from(new Map(posts.map(p => [p.id, p])).values());

      set({ posts: uniquePosts, loading: false });
    }, (error) => {
      console.error("Error listening to timeline:", error);
      set({ loading: false });
    });

    set({ unsubscribe });
  },

  addPost: async (userId, partnerId, text, file) => {
    if (!text.trim() && !file) return;

    let imageUrl = null;

    if (file) {
      set({ uploading: true, uploadProgress: 0 });
      // Path based on user pairs to keep it organized
      const storageRef = ref(storage, `timeline/${userId}_${partnerId}/${Date.now()}_${file.name}`);
      const uploadTask = uploadBytesResumable(storageRef, file);

      await new Promise<void>((resolve, reject) => {
        uploadTask.on(
          'state_changed',
          (snapshot) => {
            const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
            set({ uploadProgress: progress });
          },
          (error) => {
            set({ uploading: false });
            reject(error);
          },
          async () => {
            imageUrl = await getDownloadURL(uploadTask.snapshot.ref);
            resolve();
          }
        );
      });
    }

    await addDoc(collection(db, 'timeline'), {
      text: text.trim() || null,
      imageUrl,
      userId,
      partnerId,
      createdAt: serverTimestamp(),
    });

    set({ uploading: false, uploadProgress: 0 });
  },

  cleanup: () => {
    const unsub = get().unsubscribe;
    if (unsub) {
      unsub();
      set({ unsubscribe: null, posts: [] });
    }
  },
}));
