
import { auth, db, storage } from "./firebase.js";

import {
  ref, uploadBytes, getDownloadURL
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-storage.js";

import {
  collection, addDoc, serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

export async function sendChatMedia(chatId, file) {
  const user = auth.currentUser;

  if (!user) throw new Error("Login required.");
  if (!file) throw new Error("Select a file.");

  const allowed = ["image/jpeg", "image/png", "image/webp", "video/mp4", "video/webm"];

  if (!allowed.includes(file.type)) {
    throw new Error("Unsupported media format.");
  }

  if (file.size > 50 * 1024 * 1024) {
    throw new Error("Maximum file size is 50 MB.");
  }

  const type = file.type.startsWith("image/") ? "image" : "video";

  const path = `chats/${chatId}/media/${user.uid}/${Date.now()}_${file.name}`;

  const mediaRef = ref(storage, path);

  await uploadBytes(mediaRef, file);

  const mediaUrl = await getDownloadURL(mediaRef);

  const messageRef = await addDoc(
    collection(db, "chats", chatId, "messages"),
    {
      senderId: user.uid,
      type,
      mediaUrl,
      fileName: file.name,
      createdAt: serverTimestamp()
    }
  );

  return messageRef.id;
}
