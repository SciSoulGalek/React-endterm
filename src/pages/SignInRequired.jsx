
import { Link, useLocation } from "react-router";

const featureNames = {
  "/library": "your personal library",
  "/dashboard": "your gaming dashboard",
  "/collections": "your personal collections",
  "/profile": "your profile",
};

export default function SignInRequired() {
  const location = useLocation();
  const from = location.state?.from || { pathname: "/profile" };

  const pathname = from.pathname || "/profile";

  const feature =
    Object.entries(featureNames).find(([path]) =>
      pathname === path || pathname.startsWith(`${path}/`)
    )?.[1] || "this feature";

  return (
    <main className="page-container">
      <section className="page-heading">
        <div>
          <p className="eyebrow">ACCOUNT REQUIRED</p>
          <h1>Sign in to continue<span>.</span></h1>
          <p className="page-description">
            You need to sign in to access {feature}.
            Your games and personal data will be waiting for you.
          </p>

          <div className="games-actions">
            <Link
              to="/login"
              state={{ from }}
              className="add-button"
            >
              Sign in
            </Link>

            <Link to="/signup" className="cancel-button">
              Create account
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
