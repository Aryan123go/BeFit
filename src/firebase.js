import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";
import { getFirestore, doc, setDoc, getDoc } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyB6lEb52RiIaeab6sLDjMD37MZbCsKpAoE",
  authDomain: "befit-b935f.firebaseapp.com",
  projectId: "befit-b935f",
  storageBucket: "befit-b935f.firebasestorage.app",
  messagingSenderId: "925859403955",
  appId: "1:925859403955:web:9c342350d32bd5096478c6"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();

export const loginWithGoogle = () => signInWithPopup(auth, googleProvider);
export const logoutUser = () => signOut(auth);

// Firestore Sync Helpers
export const syncToCloud = async (userId, localData) => {
  if (!userId) return;
  try {
    const userDoc = doc(db, 'users', userId);
    await setDoc(userDoc, { state: localData, lastSynced: new Date().toISOString() });
    console.log('Firebase: Successfully backed up data to Cloud.');
  } catch (err) {
    console.error('Firebase Backup Error:', err);
  }
};

export const fetchFromCloud = async (userId) => {
  if (!userId) return null;
  try {
    const userDoc = doc(db, 'users', userId);
    const snap = await getDoc(userDoc);
    if (snap.exists()) {
      return snap.data().state;
    }
    return null;
  } catch (err) {
    console.error('Firebase Fetch Error:', err);
    return null;
  }
};
