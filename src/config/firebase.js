import { initializeApp, getApps } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

/**
 * Shared Firebase configuration used by BOTH:
 *  - Aurelia Medicity Main Website (this repo)
 *  - Aurelia Medicity Admin Website (companion repo)
 *
 * Leave values empty or keep placeholder values to run in full Interactive Demo Mode
 * (persisted locally in localStorage — perfect for instant GitHub Pages previews!).
 *
 * To connect your real Firebase project:
 *   Option A: Add Vite env variables in `.env` (or GitHub Actions secrets):
 *     VITE_FIREBASE_API_KEY=...
 *     VITE_FIREBASE_AUTH_DOMAIN=...
 *     VITE_FIREBASE_PROJECT_ID=...
 *     VITE_FIREBASE_STORAGE_BUCKET=...
 *     VITE_FIREBASE_MESSAGING_SENDER_ID=...
 *     VITE_FIREBASE_APP_ID=...
 *   Option B: Paste values directly into the fallback strings below (for public client web config).
 */
export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyAx_yndIhfst6V_XZ-7wV8bT_1ZiCbKQFE',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'hospital-211bf.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'hospital-211bf',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'hospital-211bf.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '226374261421',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:226374261421:web:0a8c9fc72c8ed854900424',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-WT5R8KHPDN',
};

const hasRealConfig = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.projectId &&
    firebaseConfig.appId &&
    !firebaseConfig.apiKey.includes('YOUR_') &&
    !firebaseConfig.projectId.includes('your-')
);

export const IS_FIREBASE_CONFIGURED = hasRealConfig;

let app = null;
let auth = null;
let db = null;
let googleProvider = null;

if (IS_FIREBASE_CONFIGURED) {
  try {
    app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
    googleProvider = new GoogleAuthProvider();
    googleProvider.setCustomParameters({ prompt: 'select_account' });
  } catch (err) {
    console.warn('[Firebase] Failed to initialize, falling back to Demo Mode:', err);
  }
}

export const firebaseReady = Boolean(app && auth && db);
export { app, auth, db, googleProvider };

// Canonical Firestore collection names — MUST stay identical across Main & Admin apps.
export const COLLECTIONS = {
  USERS: 'users',
  HOSPITAL_STATS: 'hospital_stats',
  DEPARTMENTS: 'departments',
  DOCTORS: 'doctors',
  HEALTH_PACKAGES: 'health_packages',
  APPOINTMENTS: 'appointments',
  APPOINTMENT_SLOTS: 'appointment_slots',
  PACKAGE_BOOKINGS: 'package_bookings',
  MEDICAL_RECORDS: 'medical_records',
  INVOICES: 'invoices',
  EMERGENCY_REQUESTS: 'emergency_requests',
  MAIL_MESSAGES: 'mail_messages',
  MAIL_QUEUE: 'mail_queue',
  REVIEWS: 'reviews',
  INQUIRIES: 'inquiries',
  ANNOUNCEMENTS: 'announcements',
  AUDIT_LOGS: 'audit_logs',
};
