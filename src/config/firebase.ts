import admin from "firebase-admin";
import path from "path";

const serviceAccountPath = path.resolve(__dirname, "../../firebaseServiceAccountKey.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccountPath),
  storageBucket: "your-bucket-name.appspot.com", // Replace with your bucket name
});

const bucket = admin.storage().bucket();

export { bucket };
