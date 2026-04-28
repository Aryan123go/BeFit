import React, { useEffect } from 'react';
import { auth, syncToCloud, fetchFromCloud } from '../firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { useStore } from '../store/useStore';

export default function SyncEngine({ onUserAuth }) {
  useEffect(() => {
    let syncTimeout;

    // 1. Auth & Initial Pull
    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      onUserAuth(user);
      if (user) {
        console.log("Pulling Cloud Data for:", user.email);
        const cloudData = await fetchFromCloud(user.uid);
        if (cloudData) {
          useStore.setState((state) => ({ ...state, ...cloudData }));
        }
      }
    });

    // 2. Debounced Store Push
    const unsubStore = useStore.subscribe((state) => {
      const user = auth.currentUser;
      if (!user) return;
      
      clearTimeout(syncTimeout);
      syncTimeout = setTimeout(() => {
        syncToCloud(user.uid, state);
      }, 5000); // 5 sec debounce minimum prevents quota exhaustion while typing in Diary
    });

    // 3. Emergency Exit Sync
    const handleBeforeUnload = () => {
       const user = auth.currentUser;
       if (user) {
         syncToCloud(user.uid, useStore.getState());
       }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      unsubAuth();
      unsubStore();
      clearTimeout(syncTimeout);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [onUserAuth]);

  return null;
}
