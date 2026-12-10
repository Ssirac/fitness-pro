/**
 * Web app settings from the Firebase console (Project settings → Your apps).
 * These values identify the project and are meant to be public; access is protected by Firestore rules.
 * While this is null, cloud sync is hidden.
 */
export const firebaseConfig: { apiKey: string; authDomain: string; projectId: string; appId: string } | null = {
  apiKey: "AIzaSyDh8sGeJNHF96KMiShoVSXUg_pc9mXFNnI", // public web key, not a secret
  authDomain: "fitness-pro-67f02.firebaseapp.com",
  projectId: "fitness-pro-67f02",
  appId: "1:386546959487:web:e1ae64ed12f3a3d80e2b4a"
};
