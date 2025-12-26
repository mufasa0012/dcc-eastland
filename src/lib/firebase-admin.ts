
'use server';

import * as admin from 'firebase-admin';

let db: admin.firestore.Firestore | null = null;
let isInitialized = false;

function initializeFirebaseAdmin() {
  if (isInitialized) {
    return;
  }

  // Check if running in a server environment where service account might be available
  const hasServiceAccount = !!process.env.FIREBASE_SERVICE_ACCOUNT_JSON || !!process.env.FIREBASE_CONFIG;
  
  if (!hasServiceAccount) {
    console.warn("Firebase Admin SDK service account not found. Server-side Firebase services will be disabled.");
    isInitialized = true;
    return;
  }

  isInitialized = true;

  if (admin.apps.length > 0) {
    db = admin.firestore();
    return;
  }

  try {
     const serviceAccount = JSON.parse(
        process.env.FIREBASE_SERVICE_ACCOUNT_JSON as string
      );

    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });

    console.log('Firebase Admin SDK initialized successfully.');
    db = admin.firestore();
  } catch (error) {
    // Log the actual error object for better debugging
    console.error('Firebase Admin SDK initialization error:', error);
  }
}

export async function getDb(): Promise<admin.firestore.Firestore | null> {
  initializeFirebaseAdmin();
  return db;
}
