/**
 * The biscuit mark.
 *
 * A round biscuit on a 24 grid: a disc of radius 9.25, four docking holes of
 * radius 1.6 at the quincunx corners and centre, and a fifth hole of the same
 * size whose centre sits exactly on the rim so half of it cuts the edge. The
 * holes are counters inside one even-odd path rather than white discs, so the
 * same file inverts on ink without a second version.
 */

import type { CSSProperties } from "react";

export const MARK_PATH =
  "M12 2.75a9.25 9.25 0 1 0 0 18.5a9.25 9.25 0 1 0 0 -18.5ZM6.65 8.25a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0ZM14.15 8.25a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0ZM10.4 12a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0ZM6.65 15.75a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0ZM16.94 18.54a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0Z";

export function Mark({ size = 24, title }: { size?: number; title?: string }) {
  return (
    <svg
      className="mark"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {title ? <title>{title}</title> : null}
      <path d={MARK_PATH} fill="currentColor" fillRule="evenodd" />
    </svg>
  );
}

export function Lockup({ size = 24 }: { size?: number }) {
  return (
    <span className="lockup" style={{ "--mark": `${size}px` } as CSSProperties}>
      <Mark size={size} />
      <span className="lockup__word">Biscuit</span>
    </span>
  );
}
