
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { useAppDispatch, useAppSelector } from "../hooks/reduxHooks";
import { useAuth } from "../contexts/AuthContext";
import {
  fetchCollections,
  addCollection,
  editCollection,
  removeCollection,
} from "../redux/collections/collectionsSlice";

export default function Collections() {
  const dispatch = useAppDispatch();
  const { user } = useAuth();

  const collections = useAppSelector((state) => state.collections.items);
  const loading = useAppSelector((state) => state.collections.loading);
  const saving = useAppSelector((state) => state.collections.saving);
  const error = useAppSelector((state) => state.collections.error);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [notes, setNotes] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState("");
  const [notice, setNotice] = useState("");
  const [showCreateForm, setShowCreateForm] = useState(false);

  useEffect(() => {
    if (user) {
      dispatch(fetchCollections(user.uid));
    }
  }, [dispatch, user]);

  async function handleCreate(event) {
    event.preventDefault();

    if (!name.trim()) return;

    try {
      await dispatch(
        addCollection({
          uid: user.uid,
          collectionData: {
            name: name.trim(),
            description: description.trim(),
            notes: notes.trim(),
          },
        })
      ).unwrap();

      setName("");
      setDescription("");
      setNotes("");
      setNotice("Collection created.");
      setShowCreateForm(false);
    } catch (error) {
      setNotice(
        typeof error === "string"
          ? error
          : "Could not create collection."
      );
    }
  }

  function startEditing(collection) {
    setEditingId(collection.id);
    setEditingName(collection.name);
    setNotice("");
  }

  async function handleRename(collectionId) {
    if (!editingName.trim()) return;

    try {
      await dispatch(
        editCollection({
          uid: user.uid,
          collectionId,
          changes: {
            name: editingName.trim(),
          },
        })
      ).unwrap();

      setEditingId(null);
      setNotice("Collection renamed.");
    } catch (error) {
      setNotice(
        typeof error === "string"
          ? error
          : "Could not rename collection."
      );
    }
  }

  async function handleDelete(collectionId) {
    if (
      !window.confirm(
        "Delete this collection? Its games will remain in your library."
      )
    ) {
      return;
    }

    try {
      await dispatch(
        removeCollection({
          uid: user.uid,
          collectionId,
        })
      ).unwrap();

      setNotice("Collection deleted.");
    } catch (error) {
      setNotice(
        typeof error === "string"
          ? error
          : "Could not delete collection."
      );
    }
  }

  return (
    <main className="page-container">
      <section className="page-heading">
        <div>
          <p className="eyebrow">YOUR PERSONAL COLLECTIONS</p>
          <h1>My Collections<span>.</span></h1>
          <p className="page-description">
            Organize your games into personal collections.
          </p>
        </div>
      </section>

      <button
        className="add-button collection-create-toggle"
        onClick={() => setShowCreateForm((value) => !value)}
      >
        {showCreateForm ? "Cancel" : "+ Create Collection"}
      </button>

      {showCreateForm && (
        <form className="collection-form" onSubmit={handleCreate}>
          <h2>Create a collection</h2>
      
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Collection name"
            maxLength={50}
            required
          />

          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Description (optional)"
            rows={3}
            maxLength={500}
          />

          <textarea
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="Personal notes (optional)"
            rows={4}
            maxLength={5000}
          />

          <button type="submit" disabled={saving || !name.trim()}>
            Create Collection
          </button>
        </form>
      )}

      {notice && <p className="form-notice">{notice}</p>}
      {error && <p className="error-message">{error}</p>}

      <section className="collections-section">
        <h2>Your collections</h2>

        {loading ? (
          <p>Loading collections...</p>
        ) : collections.length === 0 ? (
          <p>You haven't created any collections yet.</p>
        ) : (
          <div className="collections-grid">
            {collections.map((collection) => (
              <article className="collection-card" key={collection.id}>
                {editingId === collection.id ? (
                  <div className="collection-edit">
                    <input
                      value={editingName}
                      onChange={(event) =>
                        setEditingName(event.target.value)
                      }
                      maxLength={50}
                      autoFocus
                    />

                    <div className="collection-actions">
                      <button
                        onClick={() => handleRename(collection.id)}
                        disabled={saving || !editingName.trim()}
                      >
                        Save
                      </button>

                      <button onClick={() => setEditingId(null)}>
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <h3>{collection.name}</h3>

                    <p className="collection-game-count">
                      {collection.gameCount ?? 0} {collection.gameCount === 1 ? "game" : "games"}
                    </p>

                    <p>
                      {collection.description || "No description."}
                    </p>

                    <Link to={`/collections/${collection.id}`}>
                      View Collection
                    </Link>

                    <div className="collection-actions">
                      <button onClick={() => startEditing(collection)}>
                        Rename
                      </button>

                      <button
                        className="cancel-button"
                        onClick={() => handleDelete(collection.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
