import { initializeApp, getApps } from 'firebase/app';
import { getFirestore, doc, onSnapshot, setDoc, getDoc } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

// Initialize Firebase App
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

// Initialize Firestore with Database ID from config
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId || '(default)');

// Main Cloud State Document Reference
const STATE_DOC_REF = doc(db, 'app_cloud_state', 'global_data');

/**
 * Save state directly to Cloud Firestore
 */
export async function saveToCloudFirestore(key: string, data: any) {
  try {
    await setDoc(STATE_DOC_REF, { [key]: data, lastUpdated: Date.now() }, { merge: true });
  } catch (error) {
    console.error('Error writing to Firestore Cloud:', error);
  }
}

/**
 * Subscribe to real-time Cloud updates from Firestore
 */
export function subscribeCloudState(onStateUpdate: (cloudData: Record<string, any>) => void) {
  return onSnapshot(
    STATE_DOC_REF,
    (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        onStateUpdate(data);
      }
    },
    (error) => {
      console.warn('Firestore subscription status:', error.message);
    }
  );
}

/**
 * Fetch initial cloud snapshot
 */
export async function fetchCloudState() {
  try {
    const snap = await getDoc(STATE_DOC_REF);
    if (snap.exists()) {
      return snap.data();
    }
  } catch (e) {
    console.error('Error fetching cloud state:', e);
  }
  return null;
}
