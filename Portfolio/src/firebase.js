import { initializeApp } from 'firebase/app';
import { getFirestore, doc, getDoc, setDoc } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId
);

let db = null;
if (isFirebaseConfigured) {
  const app = initializeApp(firebaseConfig);
  db = getFirestore(app);
}

/**
 * Verifies the entered admin password against the Firestore document:
 * Collection: "admin_config", Document: "auth", Field: "password"
 */
export async function verifyAdminPassword(inputPassword) {
  if (!isFirebaseConfigured || !db) {
    throw new Error(
      'Firebase is not configured yet. Add your VITE_FIREBASE_* keys to .env to enable Firestore Admin authentication.'
    );
  }
  const authRef = doc(db, 'admin_config', 'auth');
  const snap = await getDoc(authRef);
  if (!snap.exists()) {
    throw new Error(
      'Admin auth document not found in Firestore (expected admin_config/auth with field "password").'
    );
  }
  const storedPassword = snap.data()?.password;
  if (typeof storedPassword !== 'string' || !storedPassword.length) {
    throw new Error('Firestore admin_config/auth document is missing a valid "password" field.');
  }
  return inputPassword === storedPassword;
}

/**
 * Loads portfolio content from Firestore (portfolio_data/main) if available.
 */
export async function loadPortfolioFromFirestore() {
  if (!isFirebaseConfigured || !db) return null;
  const ref = doc(db, 'portfolio_data', 'main');
  const snap = await getDoc(ref);
  return snap.exists() ? snap.data() : null;
}

/**
 * Saves the entire portfolio state to Firestore (portfolio_data/main).
 */
export async function savePortfolioToFirestore(data) {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured. Cannot persist changes to Firestore.');
  }
  const ref = doc(db, 'portfolio_data', 'main');
  await setDoc(ref, { ...data, updatedAt: new Date().toISOString() }, { merge: true });
}
