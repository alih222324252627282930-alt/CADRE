
import { auth, rtdb } from "./firebase.js";

import {
  ref, set, get, push, remove,
  onChildAdded, serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js";

function getUser() {
  if (!auth.currentUser) throw new Error("Login required.");
  return auth.currentUser;
}

export async function createVoiceRoom(roomId) {
  const user = getUser();

  await set(ref(rtdb, `voiceRooms/${roomId}`), {
    ownerId: user.uid,
    createdAt: serverTimestamp(),
    members: {
      [user.uid]: true
    }
  });

  return roomId;
}

export async function joinVoiceRoom(roomId) {
  const user = getUser();
  const roomRef = ref(rtdb, `voiceRooms/${roomId}`);

  const snapshot = await get(roomRef);

  if (!snapshot.exists()) throw new Error("Room not found.");

  const members = snapshot.child("members").val() || {};

  if (!members[user.uid] && Object.keys(members).length >= 5) {
    throw new Error("Voice room is full.");
  }

  await set(ref(rtdb, `voiceRooms/${roomId}/members/${user.uid}`), true);

  return true;
}

export async function sendVoiceSignal(roomId, targetUid, type, payload) {
  const user = getUser();

  const signalRef = push(
    ref(rtdb, `voiceRooms/${roomId}/signals/${targetUid}`)
  );

  await set(signalRef, {
    from: user.uid,
    type,
    payload,
    createdAt: serverTimestamp()
  });

  return signalRef.key;
}

export function listenVoiceSignals(roomId, callback) {
  const user = getUser();

  return onChildAdded(
    ref(rtdb, `voiceRooms/${roomId}/signals/${user.uid}`),
    snapshot => {
      callback({
        id: snapshot.key,
        ...snapshot.val()
      });
    }
  );
}

export async function leaveVoiceRoom(roomId) {
  const user = getUser();

  await remove(
    ref(rtdb, `voiceRooms/${roomId}/members/${user.uid}`)
  );
}
