import React from 'react';

export class AppErrorBoundary extends React.Component<React.PropsWithChildren, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="workbook-sheet mx-auto mt-8 max-w-lg rounded-xl p-6" role="alert">
        <h1 className="text-2xl font-semibold">Cursive Camp needs to reopen</h1>
        <p className="my-4">Your saved work stays on this device. Reopen Cursive Camp to try again.</p>
        <button type="button" className="secondary-action" onClick={() => window.location.reload()}>Reopen Cursive Camp</button>
      </main>
    );
  }
}
