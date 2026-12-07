import { initializeApp, getApps } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, sendPasswordResetEmail } from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
};

export const isFirebaseClientConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.projectId
);

function getFirebaseAuthInstance() {
  if (!isFirebaseClientConfigured) return null;
  const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  return getAuth(app);
}

export async function signInWithGoogleFirebase(): Promise<{
  idToken: string;
  email: string;
  name: string;
} | null> {
  const auth = getFirebaseAuthInstance();
  if (!auth) return null;
  const provider = new GoogleAuthProvider();
  const result = await signInWithPopup(auth, provider);
  const idToken = await result.user.getIdToken();
  return {
    idToken,
    email: result.user.email || '',
    name: result.user.displayName || 'UniBuddy User',
  };
}

export async function sendFirebasePasswordReset(email: string): Promise<boolean> {
  const auth = getFirebaseAuthInstance();
  if (!auth) return false;
  await sendPasswordResetEmail(auth, email);
  return true;
}
