import admin from "firebase-admin";
import serviceAccount from "./serviceAccountKey.json" ;
import fs from "fs";

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount as admin.ServiceAccount),
});

export const auth = admin.auth();
export const db = admin.firestore();