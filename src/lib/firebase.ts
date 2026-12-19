import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged,
  User
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  doc, 
  getDocs, 
  setDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  onSnapshot,
  query,
  where,
  getDoc
} from 'firebase/firestore';

// Read firebase configuration from generated config or environment
// Using credentials from generated firebase-applet-config.json
const firebaseConfig = {
  apiKey: "AIzaSyCQhuqlAU0dhZXptuy8vf6pHUXJNAM9PaM",
  authDomain: "gen-lang-client-0443567341.firebaseapp.com",
  projectId: "gen-lang-client-0443567341",
  storageBucket: "gen-lang-client-0443567341.firebasestorage.app",
  messagingSenderId: "645790037940",
  appId: "1:645790037940:web:2da0be54b532d6443ae4e1",
  firestoreDatabaseId: "ai-studio-leadttiva-2fcea16c-9de5-4b6b-a666-3496362e40ee"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId || "(default)");

// Authentication helper triggers
export const signInWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error) {
    console.error("Google Sign-In Error:", error);
    throw error;
  }
};

export const logoutUser = async () => {
  try {
    await signOut(auth);
  } catch (error) {
    console.error("Sign-Out Error:", error);
    throw error;
  }
};

export type { User };
export { onAuthStateChanged };
