import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyC7WRk3jZyGAZNqG8BRl-2BZZmSu4emZJI",
  authDomain: "quietly-7a949.firebaseapp.com",
  projectId: "quietly-7a949",
  storageBucket: "quietly-7a949.firebasestorage.app",
  messagingSenderId: "833795853436",
  appId: "1:833795853436:web:de06423f43047677328df9"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);