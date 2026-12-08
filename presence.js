
import { auth, rtdb } from "./firebase.js";

import {
  ref, onValue, onDisconnect,
  set, serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js";

export function startPresence() {
  const user = auth.currentUser;

  if (!user) throw new Error("Login required.");

  const userStatusRef = ref(rtdb, `status/${user.uid}`);
  const connectedRef = ref(rtdb, ".info/connected");

  const unsubscribe = onValue(connectedRef, async snapshot => {
    if (snapshot.val() !== true) return;

    await onDisconnect(userStatusRef).set({
      online: false,
      lastChanged: serverTimestamp()
    });

    await set(userStatusRef, {
      online: true,
      lastChanged: serverTimestamp()
    });
  });

  return unsubscribe;
}

export function listenPresence(userId, callback) {
  return onValue(ref(rtdb, `status/${userId}`), snapshot => {
    callback(snapshot.val() || {
      online: false
    });
  });
}
