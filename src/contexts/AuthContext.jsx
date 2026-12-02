
import { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase";
import { useAppDispatch } from "../hooks/reduxHooks";
import {
  signup,
  login,
  loginWithGoogle,
  logout,
} from "../services/authService";
import { clearLibrary } from "../redux/library/librarySlice";
import { clearCustomGames } from "../redux/customGames/customGamesSlice";
import { clearCollections } from "../redux/collections/collectionsSlice";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const dispatch = useAppDispatch();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      dispatch(clearLibrary());
      dispatch(clearCustomGames());
      dispatch(clearCollections());

      setUser(currentUser);
      setLoading(false);
    });

    return unsubscribe;
  }, [dispatch]);

  const value = {
    user,
    loading,
    signup,
    login,
    loginWithGoogle,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
