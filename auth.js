
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import { auth, db } from "./firebase.js";

import {
  doc,
  setDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

// CUSTOMER / SELLER REGISTRATION
export async function registerUser(name, email, password, role = "customer") {
  try {
    if (!["customer", "seller"].includes(role)) {
      throw new Error("Invalid account type");
    }

    const result = await createUserWithEmailAndPassword(
      auth, email, password
    );

    await setDoc(doc(db, "users", result.user.uid), {
      name,
      email,
      role,
      createdAt: serverTimestamp()
    });

    return result.user;
  } catch (error) {
    throw error;
  }
}

// LOGIN
export async function loginUser(email, password) {
  const result = await signInWithEmailAndPassword(
    auth, email, password
  );
  return result.user;
}

// LOGOUT
export async function logoutUser() {
  await signOut(auth);
}

// CHECK LOGIN STATUS
export function checkUser(callback) {
  return onAuthStateChanged(auth, callback);
}
