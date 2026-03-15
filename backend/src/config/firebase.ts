import * as admin from "firebase-admin";
import dotenv from "dotenv";

dotenv.config();


const initializeFirebase = (): void => {
  if (admin.apps.length > 0) return; // already initialized

  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

  if (!privateKey || !process.env.FIREBASE_PROJECT_ID || !process.env.FIREBASE_CLIENT_EMAIL) {
    throw new Error(
      "Missing Firebase credentials. Please check your .env file.\n" +
        "Required: FIREBASE_PROJECT_ID, FIREBASE_PRIVATE_KEY, FIREBASE_CLIENT_EMAIL"
    );
  }

  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      privateKeyId: process.env.FIREBASE_PRIVATE_KEY_ID,
      privateKey,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      clientId: process.env.FIREBASE_CLIENT_ID,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any),
  });

  console.log("✅ Firebase Admin SDK initialized");
};

initializeFirebase();

/** Firebase Auth instance */
export const auth = admin.auth();

/** Firestore database instance */
export const db = admin.firestore();

export default admin;