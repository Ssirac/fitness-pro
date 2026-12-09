import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import ErrorBoundary from "./components/ErrorBoundary";
import { StoreProvider } from "./store";
import { RestProvider } from "./rest";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode><ErrorBoundary><StoreProvider><RestProvider><App /></RestProvider></StoreProvider></ErrorBoundary></StrictMode>
);

if ("serviceWorker" in navigator && import.meta.env.PROD) {
  window.addEventListener("load", () => { navigator.serviceWorker.register("./sw.js").catch(() => { /* offline mode unavailable */ }); });
}
