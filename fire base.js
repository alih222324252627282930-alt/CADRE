
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import { getAuth } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import { getFirestore } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

import { getStorage } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-storage.js";

import { getDatabase } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyD023OZh6M4lcPCKJWmv0wc7U6pZfzYiUc",
  authDomain: "alaq-9ac70.firebaseapp.com",
  databaseURL: "https://alaq-9ac70-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "alaq-9ac70",
  storageBucket: "alaq-9ac70.firebasestorage.app",
  messagingSenderId: "548317700515",
  appId: "1:548317700515:web:3482577c94d5117dc43a16",
  measurementId: "G-2W2PK2X7XR"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);
const realtimeDB = getDatabase(app);

export {
  app,
  auth,
  db,
  storage,
  realtimeDB
};
