import { useEffect, useRef } from "react";
import { connect, syncNow, wasSignedIn } from "../lib/cloud";
import { useStore } from "../store";

/** Invisible: keeps the cloud copy up to date while the app is open. */
export default function CloudSync() {
  const { state, dispatch } = useStore();
  const ref = useRef(state);
  ref.current = state;
  useEffect(() => {
    const go = () => { if (wasSignedIn()) void connect({ get: () => ref.current, apply: s => { ref.current = s; dispatch({ t: "replaceAll", state: s }); } }).then(syncNow); };
    const back = () => { if (document.visibilityState === "visible") go(); };
    go();
    window.addEventListener("online", go);
    document.addEventListener("visibilitychange", back);
    return () => { window.removeEventListener("online", go); document.removeEventListener("visibilitychange", back); };
  }, [dispatch]);
  useEffect(() => {
    const id = setTimeout(() => void syncNow(), 2500); // wait until typing pauses
    return () => clearTimeout(id);
  }, [state]);
  return null;
}
