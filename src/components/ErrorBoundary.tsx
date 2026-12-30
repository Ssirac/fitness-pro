import { Component, type ReactNode } from "react";
import { isLoadError, mayReload } from "../lib/stale";

interface State { failed: false | "load" | "crash"; reloading: boolean; }
/** Shows a recovery screen instead of a blank page; stored data is left untouched. */
export default class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { failed: false, reloading: false };
  static getDerivedStateFromError(e: unknown): Partial<State> { return { failed: isLoadError(e) ? "load" : "crash" }; }
  componentDidCatch(e: unknown) {
    let box: Storage;
    try { box = sessionStorage; } catch { return; }
    if (isLoadError(e) && navigator.onLine && mayReload(box, Date.now())) { this.setState({ reloading: true }); location.reload(); }
  }
  render() {
    const { failed, reloading } = this.state;
    if (!failed) return this.props.children;
    if (reloading) return <p role="status" className="grid min-h-screen place-items-center text-mut">Yeni versiya yüklənir…</p>;
    return (
      <div role="alert" className="grid min-h-screen place-items-center p-6 text-center">
        <div className="space-y-4">
          <h1 className="text-2xl font-black">{failed === "load" ? "Səhifə yüklənmədi" : "Nəsə səhv getdi"}</h1>
          <p className="text-mut">Məlumatın cihazda qalır. {failed === "load" ? "İnterneti yoxla və səhifəni yenidən yüklə." : "Səhifəni yenidən yüklə."}</p>
          <button onClick={() => location.reload()} className="rounded-2xl btn-grad px-6 py-3 font-bold">Yenidən yüklə</button>
        </div>
      </div>
    );
  }
}
