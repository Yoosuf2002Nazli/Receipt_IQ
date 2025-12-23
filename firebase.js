import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Firebase configuration
// PASTE YOUR NEW FIREBASE CONFIG HERE
const firebaseConfig = {
    apiKey: "AIzaSyC8lF0gpT23tR2vdgUQRMgPvjmOMwl4NP4",
    authDomain: "receipt-iq-e08a1.firebaseapp.com",
    projectId: "receipt-iq-e08a1",
    storageBucket: "receipt-iq-e08a1.firebasestorage.app",
    messagingSenderId: "714265245122",
    appId: "1:714265245122:web:9862872546c36b03a2125b",
    measurementId: "G-HSNXT0LZCT"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);

export const db = getFirestore(app); // Database reference

// Initialize Firebase Storage and get a reference to the service
export const storage = getStorage(app);

// Initialize Google Auth Provider
export const googleProvider = new GoogleAuthProvider();

export const signInWithGoogle = async () => {
    try {
        const result = await signInWithPopup(auth, googleProvider);
        return result.user;
    } catch (error) {
        console.error("Login Error:", error);
        alert(error.message);
    }
};

export default app;