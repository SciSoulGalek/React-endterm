import { useEffect, useState } from "react";
import { Outlet } from "react-router";

export default function OnlineRequired() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  if (!isOnline) {
    return (
      <main className="connection-required">
        <h2>Internet connection required</h2>
        <p>
          This feature needs an active internet connection.
          Please reconnect and try again.
        </p>
        <button onClick={() => window.location.reload()}>
          Try again
        </button>
      </main>
    );
  }

  return <Outlet />;
}
