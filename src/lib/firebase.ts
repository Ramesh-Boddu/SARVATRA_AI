import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { initializeFirestore } from 'firebase/firestore';

// Default empty config to prevent crash during build/init if not set up
const firebaseConfig = {
  apiKey: "AIzaSyDKizv0qQ_QQcgeDz3oCPZvfyJK4sGGPcM",
  authDomain: "zippy-ellipse-c8gvj.firebaseapp.com",
  projectId: "zippy-ellipse-c8gvj",
  storageBucket: "zippy-ellipse-c8gvj.firebasestorage.app",
  messagingSenderId: "1069321962921",
  appId: "1:1069321962921:web:d9f7a2ee76d9ded751f0b8"
};

const app = initializeApp(firebaseConfig);
export const db = initializeFirestore(app, {
  experimentalForceLongPolling: true,
  // @ts-ignore
  useFetchStreams: false,
}, "ai-studio-c3a42705-74d4-40c2-a7f0-347d2d5fded7");
export const auth = getAuth(app);
