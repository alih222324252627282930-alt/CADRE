
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import {
  getAuth
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
  getDatabase
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js";

import {
  getStorage
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-storage.js";

const firebaseConfig = {
  apiKey: "AIzaSyD023OZh6M4lcPCKJWmv0wc7U6pZfzYiUc",
  authDomain: "alaq-9ac70.firebaseapp.com",
  databaseURL: "https://alaq-9ac70-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "alaq-9ac70",
  storageBucket: "alaq-9ac70.firebasestorage.app",
  messagingSenderId: "548317700515",
  appId: "1:548317700515:web:3482577c94d5117dc43a16"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getDatabase(app);
export const storage = getStorage(app);
