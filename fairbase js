
import { auth, db } from "./firebase.js";
import {
  collection, doc, getDoc, setDoc,
  updateDoc, runTransaction, serverTimestamp,
  onSnapshot
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

function currentUser() {
  if (!auth.currentUser) throw new Error("Login required.");
  return auth.currentUser;
}

export async function createShoppingGroup(name) {
  const user = currentUser();

  const groupRef = doc(collection(db, "shoppingGroups"));

  await setDoc(groupRef, {
    name: name.trim(),
    ownerId: user.uid,
    participants: [user.uid],
    maxParticipants: 5,
    createdAt: serverTimestamp()
  });

  return groupRef.id;
}

export async function joinShoppingGroup(groupId) {
  const user = currentUser();
  const groupRef = doc(db, "shoppingGroups", groupId);

  await runTransaction(db, async transaction => {
    const snapshot = await transaction.get(groupRef);

    if (!snapshot.exists()) throw new Error("Group not found.");

    const data = snapshot.data();
    const members = data.participants || [];

    if (members.includes(user.uid)) return;

    if (members.length >= 5) {
      throw new Error("Group is full.");
    }

    transaction.update(groupRef, {
      participants: [...members, user.uid]
    });
  });

  return true;
}

export function listenShoppingGroup(groupId, callback) {
  return onSnapshot(
    doc(db, "shoppingGroups", groupId),
    snapshot => {
      callback(snapshot.exists()
        ? { id: snapshot.id, ...snapshot.data() }
        : null);
    }
  );
}
