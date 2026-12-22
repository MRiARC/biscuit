import { Mark } from "@/components/mark";

export function TopBar() {
  return (
    <header className="bar">
      <a className="bar__left" href="#top" aria-label="Biscuit, back to the top">
        <Mark size={24} />
        <span className="bar__word">Biscuit</span>
        <span className="bar__meta">v0.1 · Apache-2.0</span>
      </a>
      <nav className="bar__nav" aria-label="Sections">
        <a href="#how">How it works</a>
        <a href="#gate">The gate</a>
        <a href="#install">Install</a>
      </nav>
      <a
        className="bar__cta"
        href="https://github.com/MRiARC/biscuit"
        target="_blank"
        rel="noreferrer"
      >
        GitHub <span aria-hidden="true">→</span>
      </a>
    </header>
  );
}
