import { configureStore } from "@reduxjs/toolkit";
import gamesReducer from "./games/gamesSlice";
import libraryReducer from "./library/librarySlice";
import dashboardReducer from "./dashboard/dashboardSlice";
import customGamesReducer from "./customGames/customGamesSlice";
import collectionsReducer from "./collections/collectionsSlice";

export const store = configureStore({
  reducer: {
    games: gamesReducer,
    library: libraryReducer,
    dashboard: dashboardReducer,
    customGames: customGamesReducer,
    collections: collectionsReducer,
  },
});
