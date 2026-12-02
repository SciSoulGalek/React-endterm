
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  getCollections,
  createCollection as createCollectionRequest,
  updateCollection as updateCollectionRequest,
  deleteCollection as deleteCollectionRequest,
  getCollectionDetails,
  addGameToCollection as addGameToCollectionRequest,
  removeGameFromCollection as removeGameFromCollectionRequest,
} from "../../services/collectionsService";

export const fetchCollections = createAsyncThunk(
  "collections/fetch",
  async (uid, { rejectWithValue }) => {
    try {
      return await getCollections(uid);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const addCollection = createAsyncThunk(
  "collections/create",
  async ({ uid, collectionData }, { rejectWithValue }) => {
    try {
      return await createCollectionRequest(uid, collectionData);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const editCollection = createAsyncThunk(
  "collections/update",
  async ({ uid, collectionId, changes }, { rejectWithValue }) => {
    try {
      return await updateCollectionRequest(uid, collectionId, changes);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const removeCollection = createAsyncThunk(
  "collections/delete",
  async ({ uid, collectionId }, { rejectWithValue }) => {
    try {
      return await deleteCollectionRequest(uid, collectionId);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchCollectionDetails = createAsyncThunk(
  "collections/fetchDetails",
  async ({ uid, collectionId }, { rejectWithValue }) => {
    try {
      return await getCollectionDetails(uid, collectionId);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const addGameToCollection = createAsyncThunk(
  "collections/addGame",
  async ({ uid, collectionId, game }, { rejectWithValue }) => {
    try {
      return await addGameToCollectionRequest(uid, collectionId, game);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const removeGameFromCollection = createAsyncThunk(
  "collections/removeGame",
  async ({ uid, collectionId, libraryId }, { rejectWithValue }) => {
    try {
      return await removeGameFromCollectionRequest(
        uid,
        collectionId,
        libraryId
      );
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  items: [],
  current: null,
  loading: false,
  saving: false,
  error: null,
  activeUid: null,
  listRequestId: null,
  currentRequestId: null,
};

const collectionActions = [
  addCollection,
  editCollection,
  removeCollection,
  addGameToCollection,
  removeGameFromCollection,
];

const collectionsSlice = createSlice({
  name: "collections",
  initialState,
  reducers: {
    clearCollectionDetails(state) {
      state.current = null;
      state.currentRequestId = null;
      state.error = null;
    },
    clearCollections() {
      return { ...initialState };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCollections.pending, (state, action) => {
        state.activeUid = action.meta.arg;
        state.listRequestId = action.meta.requestId;
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCollections.fulfilled, (state, action) => {
        if (
          state.activeUid !== action.meta.arg ||
          state.listRequestId !== action.meta.requestId
        ) return;

        state.loading = false;
        state.items = action.payload;
        state.listRequestId = null;
      })
      .addCase(fetchCollections.rejected, (state, action) => {
        if (
          state.activeUid !== action.meta.arg ||
          state.listRequestId !== action.meta.requestId
        ) return;

        state.loading = false;
        state.error = action.payload || action.error.message;
        state.listRequestId = null;
      })

      .addCase(fetchCollectionDetails.pending, (state, action) => {
        state.activeUid = action.meta.arg.uid;
        state.currentRequestId = action.meta.requestId;
        state.loading = true;
        state.current = null;
        state.error = null;
      })
      .addCase(fetchCollectionDetails.fulfilled, (state, action) => {
        if (
          state.activeUid !== action.meta.arg.uid ||
          state.currentRequestId !== action.meta.requestId
        ) return;

        state.loading = false;
        state.current = action.payload;
        state.currentRequestId = null;
      })
      .addCase(fetchCollectionDetails.rejected, (state, action) => {
        if (
          state.activeUid !== action.meta.arg.uid ||
          state.currentRequestId !== action.meta.requestId
        ) return;

        state.loading = false;
        state.error = action.payload || action.error.message;
        state.currentRequestId = null;
      });

    collectionActions.forEach((asyncAction) => {
      builder
        .addCase(asyncAction.pending, (state, action) => {
          state.activeUid = action.meta.arg.uid;
          state.saving = true;
          state.error = null;
        })
        .addCase(asyncAction.fulfilled, (state, action) => {
          if (state.activeUid !== action.meta.arg.uid) return;

          state.saving = false;

          switch (asyncAction.typePrefix) {
            case "collections/create":
              state.items.push(action.payload);
              break;

            case "collections/update":
              state.items = state.items.map((item) =>
                item.id === action.payload.id
                  ? { ...item, ...action.payload }
                  : item
              );

              if (state.current?.id === action.payload.id) {
                state.current = { ...state.current, ...action.payload };
              }
              break;

            case "collections/delete":
              state.items = state.items.filter(
                (item) => item.id !== action.payload.id
              );

              if (state.current?.id === action.payload.id) {
                state.current = null;
              }
              break;

            case "collections/removeGame":
              if (state.current) {
                state.current.games = state.current.games.filter(
                  (game) => game.libraryId !== action.payload.libraryId
                );
              }
              break;
          }
        })
        .addCase(asyncAction.rejected, (state, action) => {
          if (state.activeUid !== action.meta.arg.uid) return;

          state.saving = false;
          state.error = action.payload || action.error.message;
        });
    });
  },
});

export const {
  clearCollectionDetails,
  clearCollections,
} = collectionsSlice.actions;

export default collectionsSlice.reducer;
