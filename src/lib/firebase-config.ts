/**
 * Web app settings from the Firebase console (Project settings → Your apps).
 * These values identify the project and are meant to be public; access is protected by Firestore rules.
 * While this is null, cloud sync is hidden.
 */
export const firebaseConfig: { apiKey: string; authDomain: string; projectId: string; appId: string } | null = null;
