import { useEffect, useState } from "react";

const currentRoute = () =>
  location.hash.startsWith("#/") ? location.hash.slice(1) : location.pathname.replace(/\/$/, "") || "/";

export function useHashRoute() {
  const [route, setRoute] = useState(currentRoute);
  useEffect(() => {
    const update = () => {
      setRoute(currentRoute());
      requestAnimationFrame(() => {
        if (location.hash.startsWith("#/")) window.scrollTo(0, 0);
        else if (location.hash.length > 1)
          document
            .getElementById(location.hash.slice(1))
            ?.scrollIntoView({ behavior: "smooth" });
      });
    };
    update();
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  return route;
}
