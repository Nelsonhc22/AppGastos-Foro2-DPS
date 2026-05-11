import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAk5skzBIl3et4YjLG9ctSRuhoqwH78x68",
  authDomain: "appgastosfinal.firebaseapp.com",
  projectId: "appgastosfinal",
  storageBucket: "appgastosfinal.firebasestorage.app",
  messagingSenderId: "1063455716118",
  appId: "1:1063455716118:web:8921188560a000e66cd637"
};

// Inicialización segura
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);
export const db = getFirestore(app);