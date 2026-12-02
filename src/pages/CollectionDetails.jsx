
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { useAppDispatch, useAppSelector } from "../hooks/reduxHooks";
import { useAuth } from "../contexts/AuthContext";
import { fetchLibrary } from "../redux/library/librarySlice";
import { selectLibraryGames } from "../redux/library/librarySelectors";
import {
  fetchCollectionDetails,
  addGameToCollection,
  removeGameFromCollection,
  editCollection,
  clearCollectionDetails,
} from "../redux/collections/collectionsSlice";

export default function CollectionDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { user } = useAuth();

  const collection = useAppSelector(
    (state) => state.collections.current
  );
  const loading = useAppSelector(
    (state) => state.collections.loading
  );
  const saving = useAppSelector(
    (state) => state.collections.saving
  );
  const error = useAppSelector(
    (state) => state.collections.error
  );
  const libraryGames = useAppSelector(selectLibraryGames);

  const [selectedGame, setSelectedGame] = useState("");
  const [notice, setNotice] = useState("");
  const [editingInfo, setEditingInfo] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (!user) return;

    dispatch(fetchCollectionDetails({
      uid: user.uid,
      collectionId: id,
    }));

    dispatch(fetchLibrary({
      uid: user.uid,
      query: "view=library&page=1&limit=1000",
    }));

    return () => {
      dispatch(clearCollectionDetails());
    };
  }, [dispatch, user, id]);

  useEffect(() => {
    if (collection?.id === id) {
      setName(collection.name || "");
      setDescription(collection.description || "");
      setNotes(collection.notes || "");
    }
  }, [collection, id]);

  const availableGames = useMemo(() => {
    const existingIds = new Set(
      (collection?.games || []).map((game) => game.libraryId)
    );

    return libraryGames.filter(
      (game) => !existingIds.has(game.libraryId)
    );
  }, [libraryGames, collection]);

  async function handleSaveInfo(event) {
    if (saving) return;

    event.preventDefault();

    if (!name.trim()) {
      setNotice("Collection name cannot be empty.");
      return;
    }

    try {
      await dispatch(editCollection({
        uid: user.uid,
        collectionId: id,
        changes: {
          name: name.trim(),
          description: description.trim(),
          notes: notes.trim(),
        },
      })).unwrap();

      setEditingInfo(false);
      setNotice("Collection information saved.");
    } catch (error) {
      setNotice(
        typeof error === "string"
          ? error
          : "Could not save collection information."
      );
    }
  }

  function handleCancelInfo() {
    setName(collection.name || "");
    setDescription(collection.description || "");
    setNotes(collection.notes || "");
    setEditingInfo(false);
  }

  async function handleAddGame(event) {
    if (saving) return;

    event.preventDefault();

    const game = libraryGames.find(
      (item) => item.libraryId === selectedGame
    );

    if (!game) return;

    try {
      await dispatch(addGameToCollection({
        uid: user.uid,
        collectionId: id,
        game: {
          id: game.id,
          sourceType: game.sourceType || "catalog",
        },
      })).unwrap();

      await dispatch(fetchCollectionDetails({
        uid: user.uid,
        collectionId: id,
      })).unwrap();

      setSelectedGame("");
      setNotice("Game added to collection.");
    } catch (error) {
      setNotice(
        typeof error === "string"
          ? error
          : "Could not add game."
      );
    }
  }

  async function handleRemoveGame(libraryId) {
    if (saving) return;
    try {
      await dispatch(removeGameFromCollection({
        uid: user.uid,
        collectionId: id,
        libraryId,
      })).unwrap();

      setNotice("Game removed from collection.");
    } catch (error) {
      setNotice(
        typeof error === "string"
          ? error
          : "Could not remove game."
      );
    }
  }

  if (loading && (!collection || collection.id !== id)) {
    return (
      <main className="page-container">
        <p>Loading collection...</p>
      </main>
    );
  }

  if (error && (!collection || collection.id !== id)) {
    return (
      <main className="page-container">
        <section className="status-message error-message">
          <h2>Could not load this collection</h2>
          <p>{error}</p>
    
          <div className="games-actions">
            <button
              className="add-button"
              onClick={() => dispatch(fetchCollectionDetails({
                uid: user.uid,
                collectionId: id,
              }))}
            >
              Try again
            </button>
            
            <button
              className="cancel-button"
              onClick={() => navigate("/collections")}
            >
              Back to Collections
            </button>
          </div>
        </section>
      </main>
    );
  }

  if (!collection || collection.id !== id) {
    return (
      <main className="page-container">
        <h1>Collection not found</h1>
        <button onClick={() => navigate("/collections")}>
          Back to Collections
        </button>
      </main>
    );
  }

  return (
    <main className="page-container">
      <button
        className="cancel-button"
        onClick={() => navigate("/collections")}
      >
        ← Back to Collections
      </button>

      <section className="page-heading">
        <div>
          <p className="eyebrow">YOUR COLLECTION</p>
          <h1>{collection.name}<span>.</span></h1>
          <p className="page-description">
            {collection.description || "No description."}
          </p>
        </div>

        <div className="library-count">
          <strong>{collection.games?.length || 0}</strong>
          <span>GAMES</span>
        </div>
      </section>

      {notice && <p className="status-message">{notice}</p>}
      {error && <p className="error-message">{error}</p>}

      <section className="collection-info-section">
        <div className="results-heading">
          <h2>Collection information</h2>

          <button
            className="cancel-button"
            disabled={saving}
            onClick={() => {
              if (editingInfo) {
                handleCancelInfo();
              } else {
                setEditingInfo(true);
              }
            }}
          >
            {editingInfo ? "Cancel" : "Edit information"}
          </button>
        </div>

        {editingInfo ? (
          <form onSubmit={handleSaveInfo}>
            <label htmlFor="collection-name">
              Collection name
            </label>
            <input
              id="collection-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={50}
              required
            />

            <label htmlFor="collection-description">
              Description
            </label>
            <textarea
              id="collection-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="What is this collection about?"
              rows={3}
              maxLength={500}
            />

            <label htmlFor="collection-notes">
              Personal notes
            </label>
            <textarea
              id="collection-notes"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Write your plans, goals, reminders, or other notes..."
              rows={6}
              maxLength={5000}
            />

            <button
              className="add-button"
              type="submit"
              disabled={saving || !name.trim()}
            >
              Save Changes
            </button>
          </form>
        ) : (
          <div>
            <h3>Description</h3>
            <p>{collection.description || "No description yet."}</p>

            <h3>Personal notes</h3>
            <p className="collection-notes">
              {collection.notes || "No notes yet."}
            </p>
          </div>
        )}
      </section>

      <section className="collection-add-section">
        <h2>Add a game</h2>

        {availableGames.length === 0 ? (
          <p>
            All games in your library are already in this collection,
            or your library is empty.
          </p>
        ) : (
          <form onSubmit={handleAddGame} className="games-actions">
            <select
              value={selectedGame}
              onChange={(event) => setSelectedGame(event.target.value)}
            >
              <option value="">
                Choose a game from your library
              </option>

              {availableGames.map((game) => (
                <option key={game.libraryId} value={game.libraryId}>
                  {game.name}
                  {game.sourceType === "custom" ? " (Custom)" : ""}
                </option>
              ))}
            </select>

            <button
              className="add-button"
              type="submit"
              disabled={!selectedGame || saving}
            >
              Add to Collection
            </button>
          </form>
        )}
      </section>

      <section className="collections-section">
        <h2>Games in this collection</h2>

        {!collection.games?.length ? (
          <div className="status-message empty-message">
            <h3>This collection is empty</h3>
            <p>Add games from your library to get started.</p>
          </div>
        ) : (
          <div className="game-grid">
            {collection.games.map((game) => (
              <article className="game-card collection-game-card" key={game.libraryId}>
                <div className="game-cover">
                  {game.cover ? (
                    <img src={game.cover} alt={`${game.name} cover`} />
                  ) : (
                    <div className="cover-placeholder">
                      <span>Q</span>
                      <small>{game.genre}</small>
                    </div>
                  )}
                </div>
                
                <div className="game-card-info">
                  <h3>{game.name}</h3>
                  <p>{game.genre} · {game.releaseYear || "Unknown year"}</p>
                
                  <span className={`game-status status-${(game.status || "want-to-play").toLowerCase().replaceAll(" ", "-")}`}>
                    {game.status || "Want to Play"}
                  </span>
                
                  <p className="collection-card-type">
                    {game.sourceType === "custom" ? "Custom game" : "Catalog game"}
                  </p>
                
                  <button
                    className="game-remove-control"
                    onClick={() => handleRemoveGame(game.libraryId)}
                    disabled={saving}
                  >
                    Remove from Collection
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
