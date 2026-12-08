
import { auth, db } from "./firebase.js";
import {
  collection, addDoc, query, orderBy,
  onSnapshot, serverTimestamp, doc,
  setDoc, getDoc, updateDoc
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

function requireUser() {
  if (!auth.currentUser) throw new Error("Please login first.");
  return auth.currentUser;
}

export async function createChat(otherUserId) {
  const user = requireUser();
  if (!otherUserId || otherUserId === user.uid) {
    throw new Error("Invalid user.");
  }

  const participants = [user.uid, otherUserId].sort();
  const chatId = participants.join("_");
  const chatRef = doc(db, "chats", chatId);

  const existing = await getDoc(chatRef);

  if (!existing.exists()) {
    await setDoc(chatRef, {
      participants,
      createdAt: serverTimestamp(),
      lastMessage: "",
      updatedAt: serverTimestamp()
    });
  }

  return chatId;
}

export async function sendMessage(chatId, text) {
  const user = requireUser();
  const message = text.trim();

  if (!message) throw new Error("Message is empty.");

  const chatRef = doc(db, "chats", chatId);
  const chat = await getDoc(chatRef);

  if (!chat.exists() || !chat.data().participants.includes(user.uid)) {
    throw new Error("Chat access denied.");
  }

  const messageRef = await addDoc(
    collection(db, "chats", chatId, "messages"),
    {
      senderId: user.uid,
      text: message,
      type: "text",
      createdAt: serverTimestamp()
    }
  );

  await updateDoc(chatRef, {
    lastMessage: message,
    updatedAt: serverTimestamp()
  });

  return messageRef.id;
}

export function listenMessages(chatId, callback) {
  const q = query(
    collection(db, "chats", chatId, "messages"),
    orderBy("createdAt", "asc")
  );

  return onSnapshot(q, snapshot => {
    callback(snapshot.docs.map(d => ({
      id: d.id,
      ...d.data()
    })));
  }, error => {
    console.error("Chat error:", error);
  });
}
