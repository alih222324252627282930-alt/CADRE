
import { auth, db, storage } from "./firebase.js";
import {
  ref, uploadBytes, getDownloadURL
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-storage.js";

import {
  collection, addDoc, serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

let recorder = null;
let audioChunks = [];

export async function startVoiceRecording() {
  if (!auth.currentUser) throw new Error("Login required.");

  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error("Microphone is not supported.");
  }

  const stream = await navigator.mediaDevices.getUserMedia({
    audio: true
  });

  audioChunks = [];

  recorder = new MediaRecorder(stream);

  recorder.ondataavailable = event => {
    if (event.data.size > 0) audioChunks.push(event.data);
  };

  recorder.start();

  return true;
}

export function stopVoiceRecording() {
  return new Promise((resolve, reject) => {
    if (!recorder || recorder.state === "inactive") {
      reject(new Error("No active recording."));
      return;
    }

    recorder.onstop = () => {
      const blob = new Blob(audioChunks, {
        type: recorder.mimeType || "audio/webm"
      });

      recorder.stream.getTracks().forEach(track => track.stop());
      recorder = null;

      resolve(blob);
    };

    recorder.stop();
  });
}

export async function sendVoiceMessage(chatId, audioBlob) {
  const user = auth.currentUser;

  if (!user) throw new Error("Login required.");
  if (!audioBlob || !audioBlob.size) throw new Error("Audio is empty.");
  if (audioBlob.size > 20 * 1024 * 1024) {
    throw new Error("Audio must be under 20 MB.");
  }

  const path = `chats/${chatId}/audio/${user.uid}/${Date.now()}.webm`;
  const audioRef = ref(storage, path);

  await uploadBytes(audioRef, audioBlob);

  const audioUrl = await getDownloadURL(audioRef);

  const messageRef = await addDoc(
    collection(db, "chats", chatId, "messages"),
    {
      senderId: user.uid,
      type: "voice",
      audioUrl,
      createdAt: serverTimestamp()
    }
  );

  return messageRef.id;
}
