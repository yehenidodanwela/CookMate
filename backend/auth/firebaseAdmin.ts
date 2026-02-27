import admin from "firebase-admin";

const serviceAccount = (await import("./serviceAccountKey.json", { assert: { type: "json" } })).default as admin.ServiceAccount;

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

export const auth = admin.auth();
export const db = admin.firestore();