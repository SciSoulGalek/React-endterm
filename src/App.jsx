import { createBrowserRouter, RouterProvider } from "react-router";
import { lazy } from "react";
import RootLayout from "./layouts/RootLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import OnlineRequired from "./components/OnlineRequired";
import Offline from "./pages/Offline";

const Home = lazy(() => import("./pages/Home"));
const About = lazy(() => import("./pages/About"));
const Games = lazy(() => import("./pages/Games"));
const Library = lazy(() => import("./pages/Library"));
const GameDetails = lazy(() => import("./pages/GameDetails"));
const Collections = lazy(() => import("./pages/Collections"));
const CollectionDetails = lazy(() => import("./pages/CollectionDetails"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Login = lazy(() => import("./pages/Login"));
const Signup = lazy(() => import("./pages/Signup"));
const Profile = lazy(() => import("./pages/Profile"));
const SignInRequired = lazy(() => import("./pages/SignInRequired"));
const NotFound = lazy(() => import("./pages/NotFound"));

const router = createBrowserRouter(
  [
    {
      path: "/",
      element: <RootLayout />,
      children: [
        { index: true, element: <Home /> },
        { path: "about", element: <About /> },
        { path: "games", element: <Games /> },
        { path: "games/:id", element: <GameDetails /> },
        { path: "offline", element: <Offline /> },
      
        {
          element: <OnlineRequired />,
          children: [
            { path: "login", element: <Login /> },
            { path: "signup", element: <Signup /> },
            { path: "sign-in-required", element: <SignInRequired /> },
          
            {
              element: <ProtectedRoute />,
              children: [
                { path: "dashboard", element: <Dashboard /> },
                { path: "library", element: <Library /> },
                { path: "collections", element: <Collections /> },
                { path: "collections/:id", element: <CollectionDetails /> },
                { path: "profile", element: <Profile /> },
              ],
            },
          
            { path: "*", element: <NotFound /> },
          ],
        },
      ],
    }
  ],
  { basename: import.meta.env.BASE_URL }
);

export default function App() {
  return <RouterProvider router={router} />;
}
