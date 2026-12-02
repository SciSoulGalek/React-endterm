import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase";
import { getGame } from "./gamesApi";
import { getCustomGames } from "./customGamesService";
import { invalidateCache } from "./cacheService";

function getLibraryCollection(uid) {
  if (!uid) throw new Error("You must be logged in.");
  return collection(db, "users", uid, "library");
}

export async function getUserLibrary(uid, query = "") {
  const snapshot = await getDocs(getLibraryCollection(uid));

  const entries = snapshot.docs.map((item) => {
    const data = item.data();

    return {
      libraryId: item.id,
      ...data,
      addedAt: data.addedAt?.toDate?.().toISOString() || null,
    };
  });

  const customGameIds = entries
    .filter((entry) => entry.sourceType === "custom")
    .map((entry) => String(entry.customGameId));

  const hasCustomGames = entries.some(
    (entry) => entry.sourceType === "custom",
  );

  const customGames = hasCustomGames
    ? await getCustomGames(uid)
    : [];

  const customGamesById = new Map(
    customGames.map((game) => [game.id, game]),
  );

  const results = await Promise.allSettled(
    entries.map(async (entry) => {
      let game;

      if (entry.sourceType === "custom") {
        game = customGamesById.get(entry.customGameId);
      } else if (entry.sourceType === "catalog") {
        game = await getGame(entry.gameId, uid);
      }

      if (!game) return null;

      return {
        ...game,
        id: entry.sourceType === "custom"
          ? entry.customGameId
          : entry.gameId,
        libraryId: entry.libraryId,
        inLibrary: true,
        status: entry.status,
        sourceType: entry.sourceType,
        addedAt: entry.addedAt,
      };
    }),
  );

  let games = results
    .filter((result) => result.status === "fulfilled" && result.value)
    .map((result) => result.value);

  const params = new URLSearchParams(query);
  const search = (params.get("search") || "").toLowerCase();
  const genre = params.get("genre") || "all";
  const platform = params.get("platform") || "all";
  const status = params.get("status") || "all";
  const sort = params.get("sort") || "name";
  const page = Math.max(1, Number(params.get("page")) || 1);
  const limit = Math.max(1, Number(params.get("limit")) || 12);

  if (search) {
    games = games.filter((game) =>
      [game.name, game.description, game.genre, game.developer].some(
        (value) => value?.toLowerCase().includes(search),
      ),
    );
  }

  if (genre !== "all") {
    games = games.filter((game) => game.genre === genre);
  }

  if (platform !== "all") {
    games = games.filter((game) => game.platforms?.includes(platform));
  }

  if (status !== "all") {
    games = games.filter((game) => game.status === status);
  }

  games.sort((a, b) => {
    switch (sort) {
      case "name-desc":
        return b.name.localeCompare(a.name);
      case "rating":
        return b.rating - a.rating;
      case "rating-asc":
        return a.rating - b.rating;
      case "year":
        return b.releaseYear - a.releaseYear;
      case "year-asc":
        return a.releaseYear - b.releaseYear;
      default:
        return a.name.localeCompare(b.name);
    }
  });

  const total = games.length;
  const totalPages = Math.ceil(total / limit);
  const currentPage = Math.min(page, Math.max(1, totalPages));
  const start = (currentPage - 1) * limit;

  return {
    data: games.slice(start, start + limit),
    total,
    page: currentPage,
    limit,
    totalPages,
    customGameIds,
  };
}

export async function addToUserLibrary(
  uid,
  gameId,
  status = "Want to Play",
  sourceType = "catalog",
) {
  const library = getLibraryCollection(uid);
  const libraryId =
    sourceType === "custom"
      ? `custom_${gameId}`
      : `catalog_${gameId}`;

  const entryRef = doc(library, libraryId);
  const existingEntry = await getDoc(entryRef);

  if (existingEntry.exists()) {
    return {
      id: gameId,
      libraryId,
      sourceType,
      status: existingEntry.data().status,
      alreadyInLibrary: true,
    };
  }

  await setDoc(entryRef, {
    ...(sourceType === "custom"
      ? { customGameId: gameId }
      : { gameId: Number(gameId) }),
    sourceType,
    status,
    addedAt: serverTimestamp(),
  });

  invalidateCache("games:");

  return {
    id: gameId,
    libraryId,
    sourceType,
    status,
    alreadyInLibrary: false,
  };
}

export async function removeFromUserLibrary(
  uid,
  gameId,
  sourceType = "catalog",
) {
  const libraryId =
    sourceType === "custom"
      ? `custom_${gameId}`
      : `catalog_${gameId}`;

  await deleteDoc(doc(getLibraryCollection(uid), libraryId));

  invalidateCache("games:");

  return { success: true, id: gameId, libraryId, sourceType };
}

export async function updateUserGameStatus(
  uid,
  gameId,
  status,
  sourceType = "catalog",
) {
  const libraryId =
    sourceType === "custom"
      ? `custom_${gameId}`
      : `catalog_${gameId}`;

  await updateDoc(doc(getLibraryCollection(uid), libraryId), {
    status,
  });

  invalidateCache("games:");

  return { id: gameId, libraryId, sourceType, status };
}
