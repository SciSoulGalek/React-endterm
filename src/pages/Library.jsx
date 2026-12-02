import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router";
import GameCard from "../components/GameCard";
import GameFilters from "../components/GameFilters";
import GameForm from "../components/GameForm";
import Pagination from "../components/Pagination";
import { initialDataSample } from "../services/initial-data-sample";
import { useAppDispatch, useAppSelector } from "../hooks/reduxHooks";
import { useAuth } from "../contexts/AuthContext";
import { useLibrary } from "../hooks/useLibrary";
import {
  fetchCustomGames,
  addCustomGame,
  editCustomGame,
  removeCustomGame,
} from "../redux/customGames/customGamesSlice";
import { getCustomGameUsage } from "../services/customGamesService";
import { selectCustomGameIds } from "../redux/library/librarySelectors";

const genres = [
  ...new Set(initialDataSample.map((game) => game.genre)),
].sort();

export default function Library() {
  const dispatch = useAppDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();

  const {
    games,
    total,
    totalPages,
    loading,
    error,
    refreshLibrary,
    addGame,
    removeGame,
    updateStatus,
  } = useLibrary(user?.uid);

  const customGames = useAppSelector((state) => state.customGames.items);
  const customGamesLoading = useAppSelector(
    (state) => state.customGames.loading
  );
  const customGamesError = useAppSelector(
    (state) => state.customGames.error
  );
  const customGameIdsInLibrary = useAppSelector(selectCustomGameIds);

  const [showForm, setShowForm] = useState(false);
  const [editingGame, setEditingGame] = useState(null);
  const [customGameNotice, setCustomGameNotice] = useState("");

  const search = searchParams.get("search") || "";
  const genre = searchParams.get("genre") || "all";
  const platform = searchParams.get("platform") || "all";
  const status = searchParams.get("status") || "all";
  const sort = searchParams.get("sort") || "name";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);

  function updateFilters(changes) {
    const nextParams = new URLSearchParams(searchParams);

    Object.entries(changes).forEach(([key, value]) => {
      if (!value || value === "all" || (key === "page" && value === 1)) {
        nextParams.delete(key);
      } else {
        nextParams.set(key, String(value));
      }
    });

    setSearchParams(nextParams);
  }

  const query = new URLSearchParams({
    search,
    genre,
    platform,
    status,
    sort,
    view: "library",
    page: String(page),
    limit: "12",
  }).toString();

  useEffect(() => {
    if (authLoading || !user) return;

    refreshLibrary(query);
    dispatch(fetchCustomGames(user.uid));
  }, [authLoading, user, query, refreshLibrary, dispatch]);

  async function handleStatusChange(id, newStatus, sourceType) {
    try {
      await updateStatus(id, newStatus, sourceType).unwrap();
      await refreshLibrary(query).unwrap();
    } catch (error) {
      console.error("Could not update game status:", error);
    }
  }

  async function handleRemove(id, sourceType) {
    try {
      await removeGame(id, sourceType).unwrap();
      await refreshLibrary(query).unwrap();
    } catch (error) {
      console.error("Could not remove game:", error);
    }
  }

  function handleCreateClick() {
    setEditingGame(null);
    setShowForm(true);
    setCustomGameNotice("");
  }

  function handleEditClick(game) {
    setEditingGame(game);
    setShowForm(true);
    setCustomGameNotice("");
  }

  function handleCancelForm() {
    setShowForm(false);
    setEditingGame(null);
  }

  async function handleCustomGameSubmit(gameData) {
    try {
      if (editingGame) {
        await dispatch(
          editCustomGame({
            uid: user.uid,
            gameId: editingGame.id,
            changes: gameData,
          })
        ).unwrap();

        setCustomGameNotice("Custom game updated successfully.");
      } else {
        await dispatch(
          addCustomGame({
            uid: user.uid,
            gameData,
          })
        ).unwrap();

        setCustomGameNotice("Custom game created successfully.");
      }

      setShowForm(false);
      setEditingGame(null);
    } catch (error) {
      setCustomGameNotice(
        typeof error === "string"
          ? error
          : "Could not save your custom game."
      );
    }
  }

  async function handleCustomGameAdd(gameId) {
    try {
      await addGame(gameId, "custom").unwrap();
      await refreshLibrary(query).unwrap();

      setCustomGameNotice("Custom game added to your library.");
    } catch (error) {
      setCustomGameNotice(
        typeof error === "string" ? error : "Could not add game to library."
      );
    }
  }

  async function handleCustomGameDelete(gameId) {
    const game = customGames.find((item) => item.id === gameId);

    if (!game) return;

    try {
      const usage = await getCustomGameUsage(user.uid, gameId);

      const locations = [];

      if (usage.inLibrary) {
        locations.push("- Your Library");
      }

      usage.collections.forEach((item) => {
        locations.push(`- Collection: ${item.name}`);
      });

      const usageText = locations.length
        ? locations.join("\n")
        : "This game isn't currently used in your Library or collections.";

      const confirmed = window.confirm(
        `Delete "${game.name}"?\n\n` +
        `Currently used in:\n${usageText}\n\n` +
        `Deleting this game will permanently remove it from your custom games, Library, and all collections.\n\n` +
        `This action cannot be undone.`
      );

      if (!confirmed) return;

      await dispatch(
        removeCustomGame({
          uid: user.uid,
          gameId,
        })
      ).unwrap();

      await refreshLibrary(query).unwrap();

      setCustomGameNotice(
        `"${game.name}" was deleted from your custom games, Library, and collections.`
      );
    } catch (error) {
      setCustomGameNotice(
        typeof error === "string"
          ? error
          : "Could not delete your custom game."
      );
    }
  }

  if (authLoading) {
    return <p className="status-message">Checking account...</p>;
  }

  return (
    <main className="page-container">
      <section className="page-heading">
        <div>
          <p className="eyebrow">YOUR PERSONAL COLLECTION</p>
          <h1>My library<span>.</span></h1>
          <p className="page-description">
            Keep track of the games you want to play, are playing, or have completed.
          </p>
        </div>

        <div className="library-count">
          <strong>{total}</strong>
          <span>GAMES</span>
        </div>
      </section>

      <div className="games-actions">
        <button
          className="cancel-button"
          onClick={() => navigate("/games")}
        >
          Discover games
        </button>

        <button
          className="cancel-button"
          onClick={() => setSearchParams({})}
        >
          Clear filters
        </button>
      </div>

      <GameFilters
        view="library"
        search={search}
        setSearch={(value) => updateFilters({ search: value, page: 1 })}
        genre={genre}
        setGenre={(value) => updateFilters({ genre: value, page: 1 })}
        platform={platform}
        setPlatform={(value) => updateFilters({ platform: value, page: 1 })}
        status={status}
        setStatus={(value) => updateFilters({ status: value, page: 1 })}
        sort={sort}
        setSort={(value) => updateFilters({ sort: value, page: 1 })}
        genres={genres}
      />

      {error && (
        <div className="status-message error-message">
          <p>{error}</p>
          <button onClick={() => refreshLibrary(query)}>
            Try again
          </button>
        </div>
      )}

      {loading && (
        <p className="status-message">Loading your library...</p>
      )}

      {!loading && !error && games.length === 0 && (
        <div className="status-message empty-message">
          <h2>Your library is empty</h2>
          <p>Add games from Discover to start building your collection.</p>
          <button
            className="add-button"
            onClick={() => navigate("/games")}
          >
            Explore games
          </button>
        </div>
      )}

      {!loading && !error && games.length > 0 && (
        <>
          <div className="results-heading">
            <span>Showing {games.length} of {total} games</span>
          </div>

          <div className="game-grid">
            {games.map((game) => (
              <GameCard
                key={game.libraryId || game.id}
                game={game}
                view="library"
                onSelect={(id) => navigate(`/games/${id}`)}
                onStatusChange={handleStatusChange}
                onRemove={handleRemove}
              />
            ))}
          </div>

          <Pagination
            page={page}
            totalPages={totalPages}
            onChange={(value) => updateFilters({ page: value })}
          />
        </>
      )}

      <section className="custom-games-section">
        <div className="page-heading">
          <div>
            <p className="eyebrow">PERSONAL COLLECTION</p>
            <h2>Custom games<span>.</span></h2>
            <p className="page-description">
              Add and manage games that aren't available in the public catalog.
            </p>
          </div>

          <button
            className="add-button"
            onClick={handleCreateClick}
          >
            Add custom game
          </button>
        </div>

        {customGameNotice && (
          <div className="status-message">
            {customGameNotice}
          </div>
        )}

        {showForm && (
          <GameForm
            genres={genres}
            initialData={editingGame}
            onSubmit={handleCustomGameSubmit}
            onCancel={handleCancelForm}
          />
        )}

        {customGamesLoading && (
          <p className="status-message">Loading custom games...</p>
        )}

        {customGamesError && (
          <div className="status-message error-message">
            <p>{customGamesError}</p>
            <button onClick={() => dispatch(fetchCustomGames(user.uid))}>
              Try again
            </button>
          </div>
        )}

        {!customGamesLoading && !customGamesError && customGames.length === 0 && (
          <div className="status-message empty-message">
            <h3>No custom games yet</h3>
            <p>Create your own entries for games missing from Discover.</p>
          </div>
        )}

        {!customGamesLoading && customGames.length > 0 && (
          <div className="game-grid">
  
            {customGames.map((game) => {
              const inLibrary = customGameIdsInLibrary.includes(String(game.id));
                      
              return (
                <GameCard
                  key={game.id}
                  game={{
                    ...game,
                    sourceType: "custom",
                    inLibrary: customGameIdsInLibrary.includes(String(game.id)),
                  }}
                  view="custom"
                  onAddToLibrary={handleCustomGameAdd}
                  onEdit={handleEditClick}
                  onDelete={handleCustomGameDelete}
                />
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}