const admin = require("firebase-admin");
const dotenv = require("dotenv");

dotenv.config({ path: __dirname + "/.env" });

const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

admin.initializeApp({
  credential: admin.credential.cert({
    projectId: process.env.FIREBASE_PROJECT_ID,
    privateKeyId: process.env.FIREBASE_PRIVATE_KEY_ID,
    privateKey: privateKey,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    clientId: process.env.FIREBASE_CLIENT_ID,
  })
});

const db = admin.firestore();

async function checkUsers() {
  try {
    const snapshot = await db.collection("users").get();
    if (snapshot.empty) {
      console.log("No users found in Firestore 'users' collection.");
    } else {
      console.log(`Found ${snapshot.size} users:`);
      snapshot.forEach((doc) => {
        console.log(doc.id, "=>", doc.data());
      });
    }
  } catch (error) {
    console.error("Error fetching users:", error);
  }
}

checkUsers();
