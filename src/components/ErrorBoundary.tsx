import { Component, type ReactNode } from "react";

/** Shows a recovery screen instead of a blank page; stored data is left untouched. */
export default class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" className="grid min-h-screen place-items-center p-6 text-center">
        <div className="space-y-4">
          <h1 className="text-2xl font-black">Nəsə səhv getdi</h1>
          <p className="text-mut">Məlumatın cihazda qalır. Səhifəni yenidən yüklə.</p>
          <button onClick={() => location.reload()} className="rounded-2xl btn-grad px-6 py-3 font-bold">Yenidən yüklə</button>
        </div>
      </div>
    );
  }
}
