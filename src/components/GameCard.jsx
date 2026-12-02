
import { useState } from "react";

const statuses = ["Want to Play", "Playing", "Completed", "Dropped"];

export default function GameCard({
  game,
  onSelect,
  view,
  onAddToLibrary,
  onStatusChange,
  onRemove,
  onEdit,
  onDelete,
}) {
  const isCustom = game.sourceType === "custom";
  const [statusMenuOpen, setStatusMenuOpen] = useState(false);

  const statusClass = (status) =>
    `status-${status.toLowerCase().replaceAll(" ", "-")}`;

  function handleStatusSelect(status) {
    onStatusChange?.(
      game.id,
      status,
      game.sourceType || "catalog"
    );
    setStatusMenuOpen(false);
  }

  return (
    <article className={`game-card ${isCustom ? "custom-game-card" : ""}`}>
      <button
        type="button"
        className="game-cover"
        onClick={() => !isCustom && onSelect?.(game.id)}
        disabled={isCustom}
        aria-label={`View ${game.name} details`}
      >
        {game.cover ? (
          <img src={game.cover} alt="" />
        ) : (
          <div className="cover-placeholder">
            <span>Q</span>
            <small>{game.genre}</small>
          </div>
        )}

        <span className="rating">★ {game.rating}</span>

        {isCustom && (
          <span className="custom-card-label">CUSTOM GAME</span>
        )}
      </button>

      <div className="game-card-info">
        <div>
          <h3>{game.name}</h3>
          <p>{game.genre} · {game.releaseYear}</p>
        </div>

        {!isCustom && (
          <button
            type="button"
            className="card-arrow"
            aria-label={`View ${game.name} details`}
            onClick={() => onSelect?.(game.id)}
          >
            ↗
          </button>
        )}
      </div>

      {view === "library" ? (
        <div className="library-card-controls">
          <span className={`game-status ${statusClass(game.status)}`}>
            {game.status}
          </span>

          <div className="library-card-actions">
            <div className="status-picker">
              <button
                type="button"
                className="status-picker-trigger"
                aria-expanded={statusMenuOpen}
                aria-haspopup="true"
                onClick={() => setStatusMenuOpen((open) => !open)}
              >
                <span>Change status</span>
                <span className="status-picker-chevron">
                  {statusMenuOpen ? "⌃" : "⌄"}
                </span>
              </button>

              {statusMenuOpen && (
                <div className="status-picker-menu">
                  <p>SET GAME STATUS</p>

                  {statuses.map((status) => (
                    <button
                      type="button"
                      key={status}
                      className={`status-picker-option ${
                        game.status === status ? "active" : ""
                      }`}
                      onClick={() => handleStatusSelect(status)}
                    >
                      <span className={`status-picker-dot ${statusClass(status).replace("status-", "dot-")}`} />
                      <span>{status}</span>
                      {game.status === status && (
                        <span className="status-picker-check">✓</span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              className="game-remove-control"
              onClick={() =>
                onRemove?.(game.id, game.sourceType || "catalog")
              }
            >
              Remove
            </button>
          </div>
        </div>
      ) : isCustom ? (
        <div className="custom-game-controls">
          <button
            type="button"
            className="custom-game-add"
            disabled={Boolean(game.inLibrary)}
            onClick={() => onAddToLibrary?.(game.id)}
          >
            {game.inLibrary ? "In your library" : "+ Add to Library"}
          </button>

          <div className="custom-game-secondary">
            <button
              type="button"
              className="custom-game-edit"
              onClick={() => onEdit?.(game)}
            >
              Edit
            </button>

            <button
              type="button"
              className="custom-game-delete"
              onClick={() => onDelete?.(game.id)}
            >
              Delete
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          className="custom-game-add"
          disabled={Boolean(game.inLibrary)}
          onClick={() => onAddToLibrary?.(game.id)}
        >
          {game.inLibrary ? "In your library" : "+ Add to Library"}
        </button>
      )}
    </article>
  );
}
