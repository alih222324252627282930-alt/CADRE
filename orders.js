
import {
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  query,
  where,
  orderBy,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

import { db } from "./firebase.js";

const ordersCollection = collection(db, "orders");

// CREATE NEW ORDER
export async function createOrder(orderData) {
  try {
    if (
      !orderData.customerId ||
      !Array.isArray(orderData.items) ||
      orderData.items.length === 0 ||
      !Number.isFinite(Number(orderData.totalAmount)) ||
      Number(orderData.totalAmount) <= 0
    ) {
      throw new Error("Invalid order information.");
    }

    const order = {
      customerId: orderData.customerId,
      sellerId: orderData.sellerId || "",
      items: orderData.items,
      totalAmount: Number(orderData.totalAmount),
      shippingAddress: orderData.shippingAddress || "",
      paymentMethod: orderData.paymentMethod || "",
      paymentStatus: "pending",
      orderStatus: "pending",
      createdAt: serverTimestamp()
    };

    const result = await addDoc(ordersCollection, order);

    return result.id;

  } catch (error) {
    console.error("Create Order Error:", error);
    throw error;
  }
}

// GET CUSTOMER ORDERS
export async function getCustomerOrders(customerId) {
  const q = query(
    ordersCollection,
    where("customerId", "==", customerId),
    orderBy("createdAt", "desc")
  );

  const snapshot = await getDocs(q);

  return snapshot.docs.map(item => ({
    id: item.id,
    ...item.data()
  }));
}

// GET SELLER ORDERS
export async function getSellerOrders(sellerId) {
  const q = query(
    ordersCollection,
    where("sellerId", "==", sellerId),
    orderBy("createdAt", "desc")
  );

  const snapshot = await getDocs(q);

  return snapshot.docs.map(item => ({
    id: item.id,
    ...item.data()
  }));
}

// UPDATE ORDER STATUS
export async function updateOrderStatus(orderId, status) {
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
