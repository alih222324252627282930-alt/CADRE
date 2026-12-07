
import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-storage.js";

import { storage } from "./firebase.js";

// UPLOAD PRODUCT IMAGE
export async function uploadProductImage(file, sellerId) {
  try {
    if (!file || !sellerId) {
      throw new Error("Image and seller ID are required.");
    }

    if (!file.type.startsWith("image/")) {
      throw new Error("Only image files are allowed.");
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {
      throw new Error("Please upload JPG, PNG or WEBP.");
    }

    if (file.size > 5 * 1024 * 1024) {
      throw new Error("Image must be smaller than 5 MB.");
    }

    const fileName = `${Date.now()}-${crypto.randomUUID()}`;

    const imageRef = ref(
      storage,
      `products/${sellerId}/${fileName}`
    );

    await uploadBytes(imageRef, file, {
      contentType: file.type
    });

    const imageUrl = await getDownloadURL(imageRef);

    return imageUrl;

  } catch (error) {
    console.error("Image Upload Error:", error);
    throw error;
  }
}

// DELETE PRODUCT IMAGE
export async function deleteProductImage(imagePath) {
  try {
    const imageRef = ref(storage, imagePath);
    await deleteObject(imageRef);

  } catch (error) {
    console.error("Delete Image Error:", error);
    throw error;
  }
}
