
import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  writeBatch,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase";

function getCustomGamesCollection(uid) {
  if (!uid) throw new Error("You must be logged in.");

  return collection(db, "users", uid, "customGames");
}

function getLibraryCollection(uid) {
  return collection(db, "users", uid, "library");
}

function getCollectionsCollection(uid) {
  return collection(db, "users", uid, "collections");
}

export async function getCustomGames(uid) {
  const snapshot = await getDocs(getCustomGamesCollection(uid));

  return snapshot.docs.map((item) => ({
    id: item.id,
    ...item.data(),
  }));
}

export async function createCustomGame(uid, gameData) {
  const docRef = await addDoc(getCustomGamesCollection(uid), {
    ...gameData,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return {
    id: docRef.id,
    ...gameData,
  };
}

export async function updateCustomGame(uid, gameId, changes) {
  const gameRef = doc(getCustomGamesCollection(uid), gameId);

  await updateDoc(gameRef, {
    ...changes,
    updatedAt: serverTimestamp(),
  });

  const updatedSnapshot = await getDoc(gameRef);

  if (!updatedSnapshot.exists()) {
    throw new Error("Custom game not found.");
  }

  return {
    id: updatedSnapshot.id,
    ...updatedSnapshot.data(),
  };
}

export async function getCustomGameUsage(uid, gameId) {
  const libraryId = `custom_${gameId}`;

  const librarySnapshot = await getDoc(
    doc(getLibraryCollection(uid), libraryId)
  );

  const collectionsSnapshot = await getDocs(
    getCollectionsCollection(uid)
  );

  const usedInCollections = [];

  for (const collectionDoc of collectionsSnapshot.docs) {
    const entriesSnapshot = await getDocs(
      collection(
        getCollectionsCollection(uid),
        collectionDoc.id,
        "entries"
      )
    );

    const isUsed = entriesSnapshot.docs.some((entry) => {
      const data = entry.data();

      return (
        entry.id === libraryId ||
        data.libraryId === libraryId ||
        data.customGameId === gameId
      );
    });

    if (isUsed) {
      usedInCollections.push({
        id: collectionDoc.id,
        name: collectionDoc.data().name,
      });
    }
  }

  return {
    inLibrary: librarySnapshot.exists(),
    collections: usedInCollections,
  };
}

export async function deleteCustomGame(uid, gameId) {
  const libraryId = `custom_${gameId}`;

  const usage = await getCustomGameUsage(uid, gameId);

  const collectionsSnapshot = await getDocs(
    getCollectionsCollection(uid)
  );

  const documentsToDelete = [];

  const libraryRef = doc(getLibraryCollection(uid), libraryId);
  const librarySnapshot = await getDoc(libraryRef);

  if (librarySnapshot.exists()) {
    documentsToDelete.push(libraryRef);
  }

  for (const collectionDoc of collectionsSnapshot.docs) {
    const entriesRef = collection(
      getCollectionsCollection(uid),
      collectionDoc.id,
      "entries"
    );

    const entriesSnapshot = await getDocs(entriesRef);

    entriesSnapshot.docs.forEach((entry) => {
      const data = entry.data();

      if (
        entry.id === libraryId ||
        data.libraryId === libraryId ||
        data.customGameId === gameId
      ) {
        documentsToDelete.push(entry.ref);
      }
    });
  }

  for (let i = 0; i < documentsToDelete.length; i += 450) {
    const batch = writeBatch(db);
    const chunk = documentsToDelete.slice(i, i + 450);

    chunk.forEach((documentRef) => {
      batch.delete(documentRef);
    });

    await batch.commit();
  }

  await deleteDoc(doc(getCustomGamesCollection(uid), gameId));

  return {
    success: true,
    id: gameId,
    usage,
  };
}
