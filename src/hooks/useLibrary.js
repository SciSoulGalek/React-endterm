import { useCallback } from "react";
import { useAppDispatch, useAppSelector } from "./reduxHooks";
import {
  fetchLibrary,
  addGameToLibrary,
  removeGameFromLibrary,
  changeGameStatus,
} from "../redux/library/librarySlice";
import {
  selectLibraryGames,
  selectLibraryTotal,
  selectLibraryTotalPages,
  selectLibraryLoading,
  selectLibraryError,
  selectLibraryMutationLoading,
  selectLibraryMutationError,
} from "../redux/library/librarySelectors";

export function useLibrary(uid) {
  const dispatch = useAppDispatch();

  const games = useAppSelector(selectLibraryGames);
  const total = useAppSelector(selectLibraryTotal);
  const totalPages = useAppSelector(selectLibraryTotalPages);
  const loading = useAppSelector(selectLibraryLoading);
  const error = useAppSelector(selectLibraryError);
  const mutationLoading = useAppSelector(selectLibraryMutationLoading);
  const mutationError = useAppSelector(selectLibraryMutationError);

  const refreshLibrary = useCallback(
    (query = "limit=1000") => {
      if (!uid) return;
      return dispatch(fetchLibrary({ uid, query }));
    },
    [dispatch, uid]
  );

  const addGame = useCallback(
    (gameId, sourceType = "catalog", status) => {
      if (!uid) return;
      return dispatch(addGameToLibrary({ uid, gameId, sourceType, status }));
    },
    [dispatch, uid]
  );

  const removeGame = useCallback(
    (gameId, sourceType = "catalog") => {
      if (!uid) return;
      return dispatch(removeGameFromLibrary({ uid, gameId, sourceType }));
    },
    [dispatch, uid]
  );

  const updateStatus = useCallback(
    (id, status, sourceType = "catalog") => {
      if (!uid) return;
      return dispatch(changeGameStatus({ uid, id, status, sourceType }));
    },
    [dispatch, uid]
  );

  return {
    games,
    total,
    totalPages,
    loading,
    error,
    mutationLoading,
    mutationError,
    refreshLibrary,
    addGame,
    removeGame,
    updateStatus,
  };
}