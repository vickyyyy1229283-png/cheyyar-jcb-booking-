
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-app.js";

import { initializeFirestore } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-firestore.js";

import { getAuth } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyBEZ55AY7139HKs5qu-lX2AujulQK9efVY",
  authDomain: "cheyyar-jcb-booking.firebaseapp.com",
  projectId: "cheyyar-jcb-booking",
  storageBucket: "cheyyar-jcb-booking.firebasestorage.app",
  messagingSenderId: "267369468789",
  appId: "1:267369468789:web:eb3bf303dc59d76e9b793c",
  measurementId: "G-8RN7ZB99G8"
};

const app = initializeApp(firebaseConfig);

export const db = initializeFirestore(app, {
  experimentalAutoDetectLongPolling: true
});

export const auth = getAuth(app);
