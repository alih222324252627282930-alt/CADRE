
import {
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
  doc,
  updateDoc,
  collection,
  getDocs,
  query,
  where,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

import { auth, db } from "./firebase.js";

// VERIFY ADMIN ACCESS
export async function checkAdminAccess() {
  const user = auth.currentUser;

  if (!user) {
    return false;
  }

  const token = await user.getIdTokenResult(true);

  return token.claims.admin === true;
}

// REQUIRE ADMIN
export async function requireAdmin() {
  const allowed = await checkAdminAccess();

  if (!allowed) {
    throw new Error("Access denied. Admin permission required.");
  }

  return true;
}

// GET PENDING SELLERS
export async function getPendingSellers() {
  await requireAdmin();

  const q = query(
    collection(db, "sellers"),
    where("status", "==", "pending")
  );

  const snapshot = await getDocs(q);

  return snapshot.docs.map(item => ({
    id: item.id,
    ...item.data()
  }));
}

// APPROVE SELLER
export async function approveSeller(sellerId) {
  await requireAdmin();

  await updateDoc(doc(db, "sellers", sellerId), {
    status: "approved",
    approvedAt: serverTimestamp()
  });
}

// REJECT SELLER
export async function rejectSeller(sellerId) {
  await requireAdmin();

  await updateDoc(doc(db, "sellers", sellerId), {
    status: "rejected",
    updatedAt: serverTimestamp()
  });
}

// GET ADMIN ORDERS
export async function getAdminOrders() {
  await requireAdmin();

  const snapshot = await getDocs(
    collection(db, "orders")
  );

  return snapshot.docs.map(item => ({
    id: item.id,
    ...item.data()
  }));
}

// ADMIN UPDATE ORDER
export async function adminUpdateOrder(orderId, status) {
  await requireAdmin();

  const allowedStatuses = [
    "pending",
    "confirmed",
    "shipped",
    "delivered",
    "cancelled"
  ];

  if (!allowedStatuses.includes(status)) {
    throw new Error("Invalid order status.");
  }

  await updateDoc(doc(db, "orders", orderId), {
    orderStatus: status,
    updatedAt: serverTimestamp()
  });
}

// ADMIN AUTH STATUS
export function watchAdminStatus(callback) {
  return onAuthStateChanged(auth, async user => {
    if (!user) {
      callback(false);
      return;
    }

    try {
      callback(await checkAdminAccess());
    } catch (error) {
      console.error(error);
      callback(false);
    }
  });
}
