import { 
  collection, 
  addDoc, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  serverTimestamp,
  doc,
  getDoc,
  setDoc,
  increment
} from 'firebase/firestore';
import { db } from './firebase';

export async function saveMemory(userId: string, memoryData: any) {
  const localId = `local_${Date.now()}`;
  const localMemory = {
    id: localId,
    ...memoryData,
    userId,
    createdAt: { toDate: () => new Date() },
  };

  try {
    const memory = {
      ...memoryData,
      userId,
      createdAt: serverTimestamp(),
    };
    const docRef = await addDoc(collection(db, 'memories'), memory);
    
    // Increment user memories count
    try {
      const userRef = doc(db, 'users', userId);
      await setDoc(userRef, {
        stats: { memoriesCount: increment(1) }
      }, { merge: true });
    } catch (e) {
      console.warn("Could not increment user count on Firestore server:", e);
    }

    // Refresh localStorage memories cache
    try {
      const cached = localStorage.getItem(`memories_${userId}`);
      const memories = cached ? JSON.parse(cached) : [];
      // Clean previous local fallback if it had the exact same fields
      const filteredMemories = memories.filter((m: any) => m.id !== localId);
      const updatedMemories = [{ id: docRef.id, ...memoryData, createdAt: { toDate: () => new Date() } }, ...filteredMemories];
      localStorage.setItem(`memories_${userId}`, JSON.stringify(updatedMemories));
    } catch (e) {
      console.warn("Failed to update memories in localStorage:", e);
    }

    // Refresh localStorage stats cache
    try {
      const statsCached = localStorage.getItem(`stats_${userId}`);
      const stats = statsCached ? JSON.parse(statsCached) : {
        countriesVisited: 0,
        citiesExplored: 0,
        totalDistance: 0,
        memoriesCount: 0
      };
      stats.memoriesCount = (stats.memoriesCount || 0) + 1;
      localStorage.setItem(`stats_${userId}`, JSON.stringify(stats));
    } catch (e) {
      console.warn("Failed to update stats in localStorage:", e);
    }

    return docRef.id;
  } catch (error) {
    console.error("Save Memory Server Error (saving to localStorage as offline-first fallback):", error);
    
    // Fallback to storing in localStorage
    try {
      const cached = localStorage.getItem(`memories_${userId}`);
      const memories = cached ? JSON.parse(cached) : [];
      const updatedMemories = [localMemory, ...memories];
      localStorage.setItem(`memories_${userId}`, JSON.stringify(updatedMemories));

      const statsCached = localStorage.getItem(`stats_${userId}`);
      const stats = statsCached ? JSON.parse(statsCached) : {
        countriesVisited: 1,
        citiesExplored: 1,
        totalDistance: 120,
        memoriesCount: 0
      };
      stats.memoriesCount = (stats.memoriesCount || 0) + 1;
      localStorage.setItem(`stats_${userId}`, JSON.stringify(stats));
    } catch (e) {
      console.error("Failed to store local memory on extreme local-storage failure:", e);
    }

    return localId;
  }
}

export function subscribeToMemories(userId: string, callback: (memories: any[]) => void) {
  try {
    const q = query(
      collection(db, 'memories'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );

    return onSnapshot(q, (snapshot) => {
      const memories = snapshot.docs.map(doc => {
        const data = doc.data();
        let createdAtDate = new Date();
        if (data.createdAt) {
          if (typeof data.createdAt.toDate === 'function') {
            createdAtDate = data.createdAt.toDate();
          } else if (data.createdAt.seconds) {
            createdAtDate = new Date(data.createdAt.seconds * 1000);
          } else {
            createdAtDate = new Date(data.createdAt);
          }
        }
        return { 
          id: doc.id, 
          ...data,
          createdAt: { toDate: () => createdAtDate }
        };
      });
      const seenIds = new Set();
      const uniqueMemories = memories.filter(m => {
        if (!m || !m.id || seenIds.has(m.id)) return false;
        seenIds.add(m.id);
        return true;
      });
      localStorage.setItem(`memories_${userId}`, JSON.stringify(uniqueMemories));
      callback(uniqueMemories);
    }, (error) => {
      console.warn("subscribeToMemories subscription failed (using offline localStorage fallback):", error);
      const cached = localStorage.getItem(`memories_${userId}`);
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          const hydrated = parsed.map((m: any) => ({
            ...m,
            createdAt: { toDate: () => new Date(m.createdAt?.seconds ? m.createdAt.seconds * 1000 : (m.createdAt || Date.now())) }
          }));
          const seenIds = new Set();
          const uniqueHydrated = hydrated.filter((m: any) => {
            if (!m || !m.id || seenIds.has(m.id)) return false;
            seenIds.add(m.id);
            return true;
          });
          callback(uniqueHydrated);
        } catch (e) {
          callback([]);
        }
      } else {
        callback([]);
      }
    });
  } catch (error) {
    console.warn("subscribeToMemories query setup failed (using offline localStorage fallback):", error);
    const cached = localStorage.getItem(`memories_${userId}`);
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        const hydrated = parsed.map((m: any) => ({
          ...m,
          createdAt: { toDate: () => new Date(m.createdAt?.seconds ? m.createdAt.seconds * 1000 : (m.createdAt || Date.now())) }
        }));
        const seenIds = new Set();
        const uniqueHydrated = hydrated.filter((m: any) => {
          if (!m || !m.id || seenIds.has(m.id)) return false;
          seenIds.add(m.id);
          return true;
        });
        callback(uniqueHydrated);
      } catch (e) {
        callback([]);
      }
    } else {
      callback([]);
    }
    return () => {};
  }
}

export async function getUserStats(userId: string) {
  try {
    const docRef = doc(db, 'users', userId);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) {
      // Create initial stats if they don't exist
      const initialStats = {
        countriesVisited: 3,
        citiesExplored: 8,
        totalDistance: 14500,
        memoriesCount: 0
      };
      try {
        await setDoc(docRef, { stats: initialStats }, { merge: true });
      } catch (e) {
        console.warn("Could not save initial stats on server:", e);
      }
      localStorage.setItem(`stats_${userId}`, JSON.stringify(initialStats));
      return initialStats;
    }
    const stats = docSnap.data().stats;
    localStorage.setItem(`stats_${userId}`, JSON.stringify(stats));
    return stats;
  } catch (error: any) {
    console.warn("Get User Stats Error (falling back to offline localStorage stats):", error);
    const statsCached = localStorage.getItem(`stats_${userId}`);
    if (statsCached) {
      try {
        return JSON.parse(statsCached);
      } catch (e) {
        // ignore
      }
    }
    return {
      countriesVisited: 3,
      citiesExplored: 8,
      totalDistance: 14500,
      memoriesCount: 0
    };
  }
}
