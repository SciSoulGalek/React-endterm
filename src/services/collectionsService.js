
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase";
import { getGame } from "./gamesApi";
import { getCustomGames } from "./customGamesService";
import { invalidateCache } from "./cacheService";

function getCollectionsRef(uid) {
  if (!uid) throw new Error("You must be logged in.");
  return collection(db, "users", uid, "collections");
}

function getLibraryRef(uid) {
  if (!uid) throw new Error("You must be logged in.");
  return collection(db, "users", uid, "library");
}

function getEntriesRef(uid, collectionId) {
  return collection(getCollectionsRef(uid), collectionId, "entries");
}

export async function getCollections(uid) {
  const snapshot = await getDocs(getCollectionsRef(uid));

  return Promise.all(
    snapshot.docs.map(async (item) => {
      const entries = await getDocs(getEntriesRef(uid, item.id));

      return {
        id: item.id,
        ...item.data(),
        gameCount: entries.size,
      };
    })
  );
}

export async function createCollection(uid, collectionData) {
  const collectionRef = doc(getCollectionsRef(uid));

  await setDoc(collectionRef, {
    name: collectionData.name,
    description: collectionData.description || "",
    notes: collectionData.notes || "",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return {
    id: collectionRef.id,
    ...collectionData,
  };
}

export async function updateCollection(uid, collectionId, changes) {
  await setDoc(
    doc(getCollectionsRef(uid), collectionId),
    {
      ...changes,
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );

  return { id: collectionId, ...changes };
}

export async function deleteCollection(uid, collectionId) {
  const entriesSnapshot = await getDocs(getEntriesRef(uid, collectionId));

  await Promise.all(
    entriesSnapshot.docs.map((item) => deleteDoc(item.ref))
  );

  await deleteDoc(doc(getCollectionsRef(uid), collectionId));

  return { id: collectionId };
}

export async function getCollectionDetails(uid, collectionId) {
  const collectionSnapshot = await getDoc(
    doc(getCollectionsRef(uid), collectionId)
  );

  if (!collectionSnapshot.exists()) {
    throw new Error("Collection not found.");
  }

  const [entriesSnapshot, librarySnapshot, customGames] =
    await Promise.all([
      getDocs(getEntriesRef(uid, collectionId)),
      getDocs(getLibraryRef(uid)),
      getCustomGames(uid),
    ]);

  const libraryEntries = new Map(
    librarySnapshot.docs.map((item) => [
      item.id,
      { libraryId: item.id, ...item.data() },
    ])
  );

  const customGamesById = new Map(
    customGames.map((game) => [game.id, game])
  );

  const entries = entriesSnapshot.docs.map((item) => ({
    libraryId: item.id,
    ...item.data(),
  }));

  const results = await Promise.all(
    entries.map(async (entry) => {
      const libraryEntry = libraryEntries.get(entry.libraryId);

      if (!libraryEntry) return null;

      let game;

      if (entry.sourceType === "custom") {
        game = customGamesById.get(entry.customGameId);
      } else {
        game = await getGame(entry.gameId, uid);
      }

      if (!game) return null;

      return {
        ...game,
        libraryId: entry.libraryId,
        sourceType: entry.sourceType,
        status: libraryEntry.status || "Want to Play",
      };
    })
  );

  return {
    id: collectionSnapshot.id,
    ...collectionSnapshot.data(),
    games: results.filter(Boolean),
  };
}

export async function addGameToCollection(uid, collectionId, game) {
  if (!game?.id) throw new Error("Invalid game.");

  const sourceType = game.sourceType || "catalog";

  const libraryId =
    sourceType === "custom"
      ? `custom_${game.id}`
      : `catalog_${game.id}`;

  const libraryEntryRef = doc(getLibraryRef(uid), libraryId);
  const existingEntry = await getDoc(libraryEntryRef);

  if (!existingEntry.exists()) {
    await setDoc(libraryEntryRef, {
      sourceType,
      ...(sourceType === "custom"
        ? { customGameId: game.id }
        : { gameId: Number(game.id) }),
      status: "Want to Play",
      addedAt: serverTimestamp(),
    });
  }

  await setDoc(doc(getEntriesRef(uid, collectionId), libraryId), {
    libraryId,
    sourceType,
    ...(sourceType === "custom"
      ? { customGameId: game.id }
      : { gameId: Number(game.id) }),
    addedAt: serverTimestamp(),
  });

  invalidateCache("games:");

  return { libraryId, sourceType, id: game.id };
}

export async function removeGameFromCollection(uid, collectionId, libraryId) {
  await deleteDoc(doc(getEntriesRef(uid, collectionId), libraryId));

  return { libraryId };
}
