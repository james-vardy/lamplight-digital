import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export function getRouter() {
  return createRouter({
    routeTree,
    scrollRestoration: true,
    defaultPreload: "intent",
    defaultNotFoundComponent: NotFound,
  });
}

function NotFound() {
  return (
    <main className="main-content page">
      <h1>Nobody's home.</h1>
      <p>
        There's nothing at this address. <a href="/">Back to the front page</a>.
      </p>
    </main>
  );
}
