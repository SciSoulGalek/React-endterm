
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  getCustomGames,
  createCustomGame as createCustomGameRequest,
  updateCustomGame,
  deleteCustomGame,
} from "../../services/customGamesService";

export const fetchCustomGames = createAsyncThunk(
  "customGames/fetch",
  async (uid, { rejectWithValue }) => {
    try {
      return await getCustomGames(uid);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

export const addCustomGame = createAsyncThunk(
  "customGames/create",
  async ({ uid, gameData }, { rejectWithValue }) => {
    try {
      return await createCustomGameRequest(uid, gameData);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

export const editCustomGame = createAsyncThunk(
  "customGames/update",
  async ({ uid, gameId, changes }, { rejectWithValue }) => {
    try {
      return await updateCustomGame(uid, gameId, changes);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

export const removeCustomGame = createAsyncThunk(
  "customGames/delete",
  async ({ uid, gameId }, { rejectWithValue }) => {
    try {
      return await deleteCustomGame(uid, gameId);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

const customGamesSlice = createSlice({
  name: "customGames",
  initialState: {
    items: [],
    loading: false,
    saving: false,
    error: null,
    activeUid: null,
    requestId: null,
  },
  reducers: {
    clearCustomGames: (state) => {
      state.items = [];
      state.loading = false;
      state.saving = false;
      state.error = null;
      state.activeUid = null;
      state.requestId = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCustomGames.pending, (state, action) => {
        state.activeUid = action.meta.arg;
        state.requestId = action.meta.requestId;
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCustomGames.fulfilled, (state, action) => {
        if (
          state.activeUid !== action.meta.arg ||
          state.requestId !== action.meta.requestId
        ) return;

        state.loading = false;
        state.items = action.payload;
        state.requestId = null;
      })
      .addCase(fetchCustomGames.rejected, (state, action) => {
        if (
          state.activeUid !== action.meta.arg ||
          state.requestId !== action.meta.requestId
        ) return;

        state.loading = false;
        state.error = action.payload || action.error.message;
        state.requestId = null;
      })
      .addCase(addCustomGame.pending, (state, action) => {
        state.activeUid = action.meta.arg.uid;
        state.saving = true;
        state.error = null;
      })
      .addCase(addCustomGame.fulfilled, (state, action) => {
        if (state.activeUid !== action.meta.arg.uid) return;

        state.saving = false;
        state.items.push(action.payload);
      })
      .addCase(addCustomGame.rejected, (state, action) => {
        if (state.activeUid !== action.meta.arg.uid) return;

        state.saving = false;
        state.error = action.payload || action.error.message;
      })
      .addCase(editCustomGame.pending, (state, action) => {
        state.activeUid = action.meta.arg.uid;
        state.saving = true;
        state.error = null;
      })
      .addCase(editCustomGame.fulfilled, (state, action) => {
        if (state.activeUid !== action.meta.arg.uid) return;

        state.saving = false;
        state.items = state.items.map((game) =>
          game.id === action.payload.id ? action.payload : game,
        );
      })
      .addCase(editCustomGame.rejected, (state, action) => {
        if (state.activeUid !== action.meta.arg.uid) return;

        state.saving = false;
        state.error = action.payload || action.error.message;
      })
      .addCase(removeCustomGame.pending, (state, action) => {
        state.activeUid = action.meta.arg.uid;
        state.saving = true;
        state.error = null;
      })
      .addCase(removeCustomGame.fulfilled, (state, action) => {
        if (state.activeUid !== action.meta.arg.uid) return;

        state.saving = false;
        state.items = state.items.filter(
          (game) => game.id !== action.payload.id,
        );
      })
      .addCase(removeCustomGame.rejected, (state, action) => {
        if (state.activeUid !== action.meta.arg.uid) return;

        state.saving = false;
        state.error = action.payload || action.error.message;
      });
  },
});

export const { clearCustomGames } = customGamesSlice.actions;

export default customGamesSlice.reducer;
