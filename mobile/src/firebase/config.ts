import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getAuth } from 'firebase/auth';

// TODO: Replace with your Firebase project config
// Go to: Firebase Console → Project Settings → Your apps → SDK setup and configuration
const firebaseConfig = {
  apiKey: "AIzaSyC80_WgnxC6XPCL2JlO1AaXEWwYjInDjto",
  authDomain: "sp61-a03b8.firebaseapp.com",
  projectId: "sp61-a03b8",
  storageBucket: "sp61-a03b8.firebasestorage.app",
  messagingSenderId: "1036645794585",
  appId: "1:1036645794585:web:241cb03ad654d48f0f7b88",
  measurementId: "G-8L3BMB044K"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const storage = getStorage(app);
export const auth = getAuth(app);
