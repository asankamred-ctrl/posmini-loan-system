// Pos Mini IT Solutions - Firebase Configuration
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.x/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.x/firebase-firestore.js";

// ඔබ ලබාගත් සැබෑ Firebase Config දත්ත මෙන්න
const firebaseConfig = {
  apiKey: "AIzaSyDY00x6tA_U6BVK9wWVStDONCJHZ7HVMYM",
  authDomain: "posmini-lone-system.firebaseapp.com",
  projectId: "posmini-lone-system",
  storageBucket: "posmini-lone-system.firebasestorage.app",
  messagingSenderId: "694111645379",
  appId: "1:694111645379:web:506a412c930f4b2fba7c76",
  measurementId: "G-LEGMX9K7J6"
};

// Firebase ආරම්භ කිරීම
const app = initializeApp(firebaseConfig);

// Firestore Database එක පිටතට (Export) ලබා දීම
export const db = getFirestore(app);