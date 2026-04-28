import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyCBooJvE5ADuJ3Owq1DyveTFvU3RMjXUYs",
  authDomain: "unbiased-ai-715d6.firebaseapp.com",
  databaseURL: "https://unbiased-ai-715d6-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "unbiased-ai-715d6",
  storageBucket: "unbiased-ai-715d6.firebasestorage.app",
  messagingSenderId: "390513766223",
  appId: "1:390513766223:web:9a56734d7efbc6fb9ddf3a"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const database = getDatabase(app);
export const storage = getStorage(app);
export default app;