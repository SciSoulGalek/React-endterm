import { useCallback, useEffect, useState } from "react";
import { Link, useParams, useNavigate, useLocation } from "react-router";
import { useAppDispatch, useAppSelector } from "../hooks/reduxHooks";
import {
  addGameToLibrary,
  removeGameFromLibrary,
  changeGameStatus,
  fetchLibrary,
} from "../redux/library/librarySlice";
import { selectLibraryMutationError } from "../redux/library/librarySelectors";
import { useAuth } from "../contexts/AuthContext";
import { useFetch } from "../hooks/useFetch";
import { getGame } from "../services/gamesApi";

export default function GameDetails() {
  const { id } = useParams();
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const [notice, setNotice] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  const mutationError = useAppSelector(selectLibraryMutationError);

  const fetchGame = useCallback(
    () => getGame(id, user?.uid || null),
    [id, user?.uid]
  );

  const {
    data: game,
    loading,
    error,
    retry,
  } = useFetch(fetchGame, [fetchGame]);

  useEffect(() => {
    setNotice("");
  }, [id]);

  async function refreshGame() {
    retry();

    if (user) {
      dispatch(fetchLibrary({ uid: user.uid, query: "limit=1000" }));
    }
  }

  async function handleAddToLibrary() {
    if (!user) {
      navigate("/login", {
        state: { from: location },
      });
      return;
    }

    setNotice("");

    try {
      await dispatch(
        addGameToLibrary({ uid: user.uid, gameId: id })
      ).unwrap();

      setNotice("Game added to your library.");
      refreshGame();
    } catch (error) {
      setNotice(typeof error === "string" ? error : "Could not add game.");
    }
  }

  async function handleStatusChange(event) {
    try {
      await dispatch(
        changeGameStatus({
          uid: user.uid,
          id,
          status: event.target.value,
        })
      ).unwrap();

      refreshGame();
    } catch (error) {
      setNotice(typeof error === "string" ? error : "Could not update status.");
    }
  }

  async function handleRemoveFromLibrary() {
    try {
      await dispatch(
        removeGameFromLibrary({ uid: user.uid, gameId: id })
      ).unwrap();

      setNotice("Game removed from your library.");
      refreshGame();
    } catch (error) {
      setNotice(typeof error === "string" ? error : "Could not remove game.");
    }
  }

  if (loading) {
    return <p className="status-message">Loading game details...</p>;
  }

  if (error || !game) {
    return (
      <main className="page-container">
        <div className="status-message error-message">
          <h2>{error === "Game not found" ? "Game not found" : "Something went wrong"}</h2>
          <p>{error || "This game does not exist."}</p>
          <Link to="/games">Back to games</Link>
          <button onClick={retry}>Try again</button>
        </div>
      </main>
    );
  }

  return (
    <main className="page-container">
      <Link to="/games">← Back to games</Link>

      {notice && <p className="success-message">{notice}</p>}

      <section className="game-details-page">
        <p className="eyebrow">GAME DETAILS</p>
        <h1>{game.name}</h1>

        <div className="details-grid">
          <p><strong>Genre:</strong> {game.genre}</p>
          <p><strong>Release year:</strong> {game.releaseYear}</p>
          <p><strong>Developer:</strong> {game.developer}</p>
          <p><strong>Rating:</strong> {game.rating}/10</p>
          <p><strong>Platforms:</strong> {game.platforms?.join(", ") || "Unknown"}</p>
          <p><strong>Library status:</strong> {game.inLibrary ? game.status || "In library" : "Not in library"}</p>
          <p><strong>Game ID:</strong> {game.id}</p>
        </div>

        {mutationError && (
          <p className="error-message">{mutationError}</p>
        )}

        <section className="details-actions">
          {game.inLibrary ? (
            <>
              <label htmlFor="game-status">Library status:</label>
              <select
                id="game-status"
                value={game.status}
                onChange={handleStatusChange}
              >
                {["Want to Play", "Playing", "Completed", "Dropped"].map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>

              <button className="cancel-button" onClick={handleRemoveFromLibrary}>
                Remove from library
              </button>
            </>
          ) : (
            <button className="add-button" onClick={handleAddToLibrary}>
              Add to library
            </button>
          )}
        </section>

        <section>
          <h2>About this game</h2>
          <p>{game.description || "No description available."}</p>
        </section>
      </section>
    </main>
  );
}