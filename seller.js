
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
  doc,
  setDoc,
  getDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

import { auth, db } from "./firebase.js";

// SELLER REGISTER
export async function registerSeller(name, email, password, phone) {
  try {
    const result = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );

    const sellerId = result.user.uid;

    await setDoc(doc(db, "sellers", sellerId), {
      sellerId,
      name,
      email,
      phone,
      accountType: "seller",
      status: "pending",
      createdAt: serverTimestamp()
    });

    return sellerId;

  } catch (error) {
    console.error("Seller Registration Error:", error);
    throw error;
  }
}

// SELLER LOGIN
export async function loginSeller(email, password) {
  try {
    const result = await signInWithEmailAndPassword(
      auth,
      email,
      password
    );

    const sellerDoc = await getDoc(
      doc(db, "sellers", result.user.uid)
    );

    if (!sellerDoc.exists() || sellerDoc.data().status !== "approved") {
      await signOut(auth);
      throw new Error("Your seller account is not approved yet.");
    }

    return result.user;

  } catch (error) {
    console.error("Seller Login Error:", error);
    throw error;
  }
}

// GET SELLER PROFILE
export async function getSellerProfile(sellerId) {
  const sellerDoc = await getDoc(
    doc(db, "sellers", sellerId)
  );

  if (!sellerDoc.exists()) return null;

  return {
    id: sellerDoc.id,
    ...sellerDoc.data()
  };
}

// SELLER LOGOUT
export async function logoutSeller() {
  await signOut(auth);
}
