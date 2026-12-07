
import {
  collection,
  addDoc,
  getDocs,
  getDoc,
  doc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  query,
  orderBy
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

import { db } from "./firebase.js";

const productsCollection = collection(db, "products");

// ADD PRODUCT
export async function addProduct(productData) {
  try {
    const product = {
      name: productData.name,
      description: productData.description || "",
      price: Number(productData.price),
      category: productData.category || "",
      imageUrl: productData.imageUrl || "",
      sellerId: productData.sellerId,
      stock: Number(productData.stock || 0),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };

    if (!product.name || !product.sellerId || !Number.isFinite(product.price) || product.price < 0) {
      throw new Error("Invalid product information.");
    }

    const result = await addDoc(productsCollection, product);
    return result.id;
  } catch (error) {
    console.error("Add Product Error:", error);
    throw error;
  }
}

// GET ALL PRODUCTS
export async function getProducts() {
  try {
    const q = query(productsCollection, orderBy("createdAt", "desc"));
    const snapshot = await getDocs(q);

    return snapshot.docs.map(item => ({
      id: item.id,
      ...item.data()
    }));
  } catch (error) {
    console.error("Get Products Error:", error);
    throw error;
  }
}

// GET SINGLE PRODUCT
export async function getProduct(productId) {
  const productRef = doc(db, "products", productId);
  const snapshot = await getDoc(productRef);

  if (!snapshot.exists()) return null;

  return {
    id: snapshot.id,
    ...snapshot.data()
  };
}

// UPDATE PRODUCT
export async function updateProduct(productId, changes) {
  const allowed = [
    "name",
    "description",
    "price",
    "category",
    "imageUrl",
    "stock"
  ];

  const safeChanges = {};

  for (const key of allowed) {
    if (changes[key] !== undefined) {
      safeChanges[key] = key === "price" || key === "stock"
        ? Number(changes[key])
        : changes[key];
    }
  }

  safeChanges.updatedAt = serverTimestamp();

  await updateDoc(doc(db, "products", productId), safeChanges);
}

// DELETE PRODUCT
export async function deleteProduct(productId) {
  await deleteDoc(doc(db, "products", productId));
}
