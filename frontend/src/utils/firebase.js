// src/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBhIhVQvrMad8KFXMw0zxe7LtfqdV-dvJ8",
  authDomain: "socialmedia-76e3a.firebaseapp.com",
  projectId: "socialmedia-76e3a",
  storageBucket: "socialmedia-76e3a.firebasestorage.app",
  messagingSenderId: "652812176955",
  appId: "1:652812176955:web:bb076aef4cd3996599161e",
  measurementId: "G-ERZDRD8SXQ"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
