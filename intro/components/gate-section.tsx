"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { GateView } from "@/lib/gate/view";

/**
 * The band and the check log, with the run applied to them.
 *
 * The markup is server-rendered in its finished state and stays that way unless
 * this component arms the run after mount, so the page reads correctly with
 * JavaScript off and under prefers-reduced-motion. The run only starts when the
 * band is still below the fold, which keeps a visitor from seeing the finished
 * state flash and then rewind.
 */

const TIMING = { cell: 320, gap: 620, log: 2820, logGap: 110, outcome: 3820 };

const cellAt = (index: number) => TIMING.cell + index * TIMING.gap;
const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

export function GateSection({ view }: { view: GateView }) {
  const band = useRef<HTMLDivElement>(null);
  const [running, setRunning] = useState(false);
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    const element = band.current;
    if (!element) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    setArmed(true);

    // A band that is already on screen runs straight away: on a laptop the whole
    // hero fits above it, so waiting for a scroll would mean most visitors never
    // see the run at all. Below the fold, wait until it comes into view.
    const start = () => setRunning(true);
    const viewport = window.innerHeight || 800;
    if (element.getBoundingClientRect().top < viewport * 0.92) {
      start();
      return;
    }
    if (typeof IntersectionObserver !== "function") {
      start();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          start();
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const replay = () => {
    setRunning(false);
    window.setTimeout(() => setRunning(true), 80);
  };

  const lastCheckIndex = view.logLines.length - 2;

  return (
    <section className={`gate${running ? " is-running" : ""}`} id="gate">
      <div className="band" ref={band}>
        {view.cells.map((cell, index) => (
          <div
            key={cell.index}
            className={`cell${cell.fail ? " cell--fail" : ""}`}
            style={cell.fail ? delay(cellAt(index)) : undefined}
          >
            <div className="cell__top rv" style={delay(cellAt(index))}>
              <span className="idx">{cell.index}</span>
              <span className="cell__name">{cell.name}</span>
            </div>
            <p className="cell__result rv" style={delay(cellAt(index) + 110)}>
              {cell.fail ? (
                <span className="hollow" aria-hidden="true" />
              ) : (
                <span className="fill" aria-hidden="true" />
              )}
              {cell.result}
            </p>
            <p className="cell__basis rv" style={delay(cellAt(index) + 170)}>
              {cell.basis}
            </p>
          </div>
        ))}
      </div>

      <div className="log">
        {/* The command is not part of the run: it is on screen from the first
            frame, so the log reads as a command waiting to run rather than as a
            blank reserved area. Only its output animates. */}
        <p className="log__cmd">
          {view.command}
          <span className="log__args">{view.commandArgs}</span>
        </p>
        {view.logLines.map((line, index) => (
          <p
            key={`${index}-${line.text}`}
            className={`log__line rv${index === lastCheckIndex ? " log__line--out" : ""}`}
            style={delay(TIMING.log + TIMING.logGap * (index + 1))}
          >
            {line.text}
            {line.detail ? <span className="dim"> {line.detail}</span> : null}
          </p>
        ))}
        <div className="outcome">
          <p className="outcome__big rv" style={delay(TIMING.outcome)}>
            {view.outcome.headline}
          </p>
          <p className="outcome__small rv" style={delay(TIMING.outcome + 200)}>
            {view.outcome.note}
          </p>
        </div>
      </div>

      {armed ? (
        <button className="replay" type="button" onClick={replay}>
          Run it again
        </button>
      ) : null}
    </section>
  );
}
