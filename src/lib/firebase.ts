import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { initializeFirestore, getFirestore, persistentLocalCache, persistentMultipleTabManager, setLogLevel } from "firebase/firestore";

// Silence internal Firebase SDK background sync retries
setLogLevel("silent");

const firebaseConfig = {
  apiKey: "AIzaSyBiPnl7VECQk7osFaCdd8nDiaypTZdxnKc",
  authDomain: "edunova-ac27f.firebaseapp.com",
  projectId: "edunova-ac27f",
  storageBucket: "edunova-ac27f.firebasestorage.app",
  messagingSenderId: "216541098741",
  appId: "1:216541098741:web:5fc7450d71277c63c4cbbc",
  measurementId: "G-CEFSD0NCLX"
};

// Initialize Firebase only once
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);

// Clear corrupted Firebase offline cache from the infinite loop that blew up browser storage
if (typeof window !== "undefined") {
  try {
    const keysToRemove = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.includes("firestore")) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach(key => localStorage.removeItem(key));
  } catch (e) {
    // ignore
  }
}

// Initialize Firestore with resilient connection settings.
// initializeFirestore can only be called once — on hot-reload, fall back to getFirestore.
function createFirestore() {
  try {
    return initializeFirestore(app, {
      experimentalAutoDetectLongPolling: true,
      // Temporarily disabled persistentLocalCache because the offline DB is full/corrupted
    });
  } catch {
    return getFirestore(app);
  }
}

export const db = createFirestore();

export const googleProvider = new GoogleAuthProvider();

// Force the account chooser popup every time
googleProvider.setCustomParameters({
  prompt: 'select_account'
});
