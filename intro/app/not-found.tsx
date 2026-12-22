import { TopBar } from "@/components/top-bar";

export default function NotFound() {
  return (
    <main className="page">
      <TopBar />
      <section className="notice">
        <p className="label">
          <i />
          404 · not on the record
        </p>
        <h1 className="notice__title">This page is not on the record.</h1>
        <p className="notice__body">
          Nothing was decided here. <a className="link" href="/">Back to Biscuit</a> — the decision
          memory is intact.
        </p>
      </section>
    </main>
  );
}
