import { parseGateResponse } from "./parse";
import { SAMPLE_GATE_RESULT } from "./sample";
import type { GateResult } from "./types";

/**
 * Where the page's record comes from.
 *
 * `live` means a document was read from BISCUIT_GATE_API_URL. `sample` means no
 * endpoint is configured and the page is showing the illustrative record in
 * `sample.ts`, which the page must label as a sample on screen.
 */
export type GateSource = "live" | "sample";

export type GateLoad =
  | { status: "ok"; source: GateSource; result: GateResult }
  | { status: "empty"; source: GateSource }
  | { status: "error"; reason: string };

const ENDPOINT = process.env.BISCUIT_GATE_API_URL?.trim() ?? "";
const TIMEOUT_MS = 5000;

/**
 * Reads one gate result. Never throws: a page that cannot reach its record
 * still has to render, so every failure is returned as an error state with a
 * reason the page can show.
 */
export async function loadGateResult(): Promise<GateLoad> {
  if (ENDPOINT === "") {
    return { status: "ok", source: "sample", result: SAMPLE_GATE_RESULT };
  }

  let response: Response;
  try {
    response = await fetch(ENDPOINT, {
      cache: "no-store",
      headers: { accept: "application/json" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (error) {
    return { status: "error", reason: describeFailure(error) };
  }

  if (response.status === 204) return { status: "empty", source: "live" };
  if (!response.ok) {
    return { status: "error", reason: `The record endpoint answered ${response.status}` };
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    return { status: "error", reason: "The record endpoint did not return JSON" };
  }

  const parsed = parseGateResponse(payload);
  if (parsed === "empty") return { status: "empty", source: "live" };
  if (parsed === "invalid") {
    return { status: "error", reason: "The record endpoint returned a document this page cannot read" };
  }
  return { status: "ok", source: "live", result: parsed };
}

function describeFailure(error: unknown): string {
  if (error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError")) {
    return "The record endpoint did not answer in time";
  }
  return "The record endpoint could not be reached";
}
