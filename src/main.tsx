import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import CloudSync from "./components/CloudSync";
import UpdateBanner from "./components/UpdateBanner";
import ErrorBoundary from "./components/ErrorBoundary";
import { StoreProvider } from "./store";
import { UndoProvider } from "./undo";
import { RestProvider } from "./rest";
import "./index.css";
import { watchInstall } from "./lib/install";
import { keepStorage } from "./lib/persist";

void keepStorage();
watchInstall();

createRoot(document.getElementById("root")!).render(
  <StrictMode><ErrorBoundary><StoreProvider><RestProvider><UndoProvider><UpdateBanner /><CloudSync /><App /></UndoProvider></RestProvider></StoreProvider></ErrorBoundary></StrictMode>
);

if ("serviceWorker" in navigator && import.meta.env.PROD) {
  const hadWorker = !!navigator.serviceWorker.controller; // the first install is not an "update"
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (hadWorker) window.dispatchEvent(new Event("fp-update")); });
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").then(reg => {
      document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") reg.update().catch(() => { /* offline */ }); });
    }).catch(() => { /* offline mode unavailable */ });
  });
}
