import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  getUserLibrary,
  addToUserLibrary,
  removeFromUserLibrary,
  updateUserGameStatus,
} from "../../services/libraryService";

function getErrorMessage(error) {
  if (
    !navigator.onLine ||
    error.code === "unavailable" ||
    error.code === "network-request-failed"
  ) {
    return "No internet connection.";
  }

  return error.message || "Something went wrong.";
}

export const fetchLibrary = createAsyncThunk(
  "library/fetchLibrary",
  async ({ uid, query }, { rejectWithValue }) => {
    try {
      return await getUserLibrary(uid, query);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const addGameToLibrary = createAsyncThunk(
  "library/addGame",
  async ({ uid, gameId, status, sourceType }, { rejectWithValue }) => {
    try {
      return await addToUserLibrary(uid, gameId, status, sourceType);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const removeGameFromLibrary = createAsyncThunk(
  "library/removeGame",
  async ({ uid, gameId, sourceType }, { rejectWithValue }) => {
    try {
      return await removeFromUserLibrary(uid, gameId, sourceType);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const changeGameStatus = createAsyncThunk(
  "library/changeGameStatus",
  async ({ uid, id, status, sourceType }, { rejectWithValue }) => {
    try {
      return await updateUserGameStatus(uid, id, status, sourceType);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

const librarySlice = createSlice({
  name: "library",
  initialState: {
    games: [],
    customGameIds: [],
    loading: false,
    error: null,
    requestId: null,
    mutationLoading: false,
    mutationError: null,
    total: 0,
    totalPages: 0,
  },
  reducers: {
    clearLibrary(state) {
      state.games = [];
      state.customGameIds = [];
      state.loading = false;
      state.error = null;
      state.requestId = null;
      state.mutationLoading = false;
      state.mutationError = null;
      state.total = 0;
      state.totalPages = 0;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchLibrary.pending, (state, action) => {
        state.loading = true;
        state.error = null;
        state.requestId = action.meta.requestId;
      })
      .addCase(fetchLibrary.fulfilled, (state, action) => {
        if (state.requestId !== action.meta.requestId) return;

        state.loading = false;
        state.games = action.payload.data;
        state.customGameIds = action.payload.customGameIds || [];
        state.total = action.payload.total;
        state.totalPages = action.payload.totalPages;
        state.requestId = null;
      })
      .addCase(fetchLibrary.rejected, (state, action) => {
        if (state.requestId !== action.meta.requestId) return;

        state.loading = false;
        state.error = action.payload || action.error.message;
        state.requestId = null;
      })
      .addCase(addGameToLibrary.fulfilled, (state, action) => {
        if (action.meta.arg.sourceType === "custom") {
          const id = String(action.meta.arg.gameId);
        
          if (!state.customGameIds.includes(id)) {
            state.customGameIds.push(id);
          }
        }
      })
      .addCase(removeGameFromLibrary.fulfilled, (state, action) => {
        if (action.meta.arg.sourceType === "custom") {
          const id = String(action.meta.arg.gameId);
        
          state.customGameIds = state.customGameIds.filter(
            (item) => item !== id
          );
        }
      })
      .addMatcher(
        (action) =>
          [
            addGameToLibrary.pending.type,
            removeGameFromLibrary.pending.type,
            changeGameStatus.pending.type,
          ].includes(action.type),
        (state) => {
          state.mutationLoading = true;
          state.mutationError = null;
        },
      )
      .addMatcher(
        (action) =>
          [
            addGameToLibrary.fulfilled.type,
            removeGameFromLibrary.fulfilled.type,
            changeGameStatus.fulfilled.type,
          ].includes(action.type),
        (state) => {
          state.mutationLoading = false;
        },
      )
      .addMatcher(
        (action) =>
          [
            addGameToLibrary.rejected.type,
            removeGameFromLibrary.rejected.type,
            changeGameStatus.rejected.type,
          ].includes(action.type),
        (state, action) => {
          state.mutationLoading = false;
          state.mutationError = action.payload || action.error.message;
        },
      );
  },
});

export const { clearLibrary } = librarySlice.actions;

export default librarySlice.reducer;
