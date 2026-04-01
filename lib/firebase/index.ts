import { getAuth, browserLocalPersistence, browserSessionPersistence } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { initializeApp, getApps, getApp } from "firebase/app";
import { firebaseConfig } from "./config";

// Lazy initialization - only initialize when accessed on client
let _auth: ReturnType<typeof getAuth> | null = null;
let _db: ReturnType<typeof getFirestore> | null = null;

function ensureFirebase() {
  if (typeof window === "undefined") {
    return false;
  }
  
  if (!_auth || !_db) {
    const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
    _auth = getAuth(app);
    _db = getFirestore(app);
    
    // Set persistence to LOCAL (default) - persists across browser sessions
    _auth.setPersistence(browserLocalPersistence).catch((error) => {
      console.error("Failed to set auth persistence:", error);
    });
  }
  
  return true;
}

// Export functions that initialize on first call
export function getAuthInstance() {
  if (!ensureFirebase()) {
    throw new Error("Firebase Auth is only available on the client side");
  }
  return _auth!;
}

export function getDbInstance() {
  if (!ensureFirebase()) {
    throw new Error("Firebase Firestore is only available on the client side");
  }
  return _db!;
}

// For client-side imports
export { browserLocalPersistence, browserSessionPersistence };

// Re-export types
export type { Auth, User } from "firebase/auth";
export type { Firestore } from "firebase/firestore";
