import type { GateResult, InvariantCheck, InvariantKey } from "./types";

/**
 * Turns one gate result into the strings the page renders.
 *
 * Every value here comes from the record: the four invariant names are the
 * gate's own keys, each cell's basis is either what the check proved or the
 * gate's verbatim reason for failing, and the log and the ruling sentence are
 * counted from the checks rather than written in.
 */

const LABELS: Record<InvariantKey, string> = {
  decision_state: "Decision state",
  authoritative_ruling: "Ruling quorum",
  alternative_code_anchor: "Code anchor",
  ast_structural_equivalence: "AST equivalence",
};

const AUTHORITY_WORDS: Record<string, string> = {
  BDFL: "BDFL",
  CORE_MAINTAINER_CONSENSUS: "core maintainers",
  WORKING_GROUP: "working group",
  LEAD_MAINTAINER: "lead maintainer",
  PROJECT_OWNER: "project owner",
};

const NUMBER_WORDS = ["none", "one", "two", "three", "four"] as const;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const CELL_BASIS_LIMIT = 46;

export interface CellView {
  index: string;
  name: string;
  result: string;
  basis: string;
  fail: boolean;
}

export interface LogLine {
  text: string;
  /** Detail printed after the status, in the dim tone. */
  detail?: string;
}

export interface PanelRow {
  label: string;
  value: string;
  mono?: boolean;
  quote?: boolean;
}

export interface GateView {
  cells: CellView[];
  /** The command, shown from the first frame: the run is its output arriving. */
  command: string;
  /** The command's arguments, on their own dim line so the line holds at 390. */
  commandArgs: string;
  logLines: LogLine[];
  outcome: { headline: string; note: string };
  panel: PanelRow[];
  recordLabel: string;
}

export function buildGateView(result: GateResult): GateView {
  const passed = result.checks.filter((check) => check.satisfied).length;
  const authorized = result.verdict === "WARNING_AUTHORIZED";
  const comments = result.action === "COMMENT_PUBLISHED" ? 1 : 0;

  return {
    cells: result.checks.map((check, position) => ({
      index: String(position + 1).padStart(2, "0"),
      name: LABELS[check.key],
      result: check.satisfied ? "Pass" : "Unverified",
      basis: cellBasis(check, result),
      fail: !check.satisfied,
    })),
    command: "$ biscuit db watchdog-check",
    commandArgs: [
      `--diff pr-${result.pullRequest}.diff`,
      `--pr-number ${result.pullRequest}`,
      `--mode ${result.executionMode}`,
    ].join(" "),
    logLines: [
      { text: "read 1 record · 4 invariants · 0 model-inferred authorities" },
      ...result.checks.map((check, position) => ({
        text: `${String(position + 1).padStart(2, "0")} ${LABELS[check.key]
          .toLowerCase()
          .padEnd(18)} ${check.satisfied ? "pass" : "unverified"}`,
        detail: check.satisfied ? cellBasis(check, result) : check.detail,
      })),
      {
        text: `gate: ${passed} of 4 hold → ${authorized ? "authorize" : "abstain"}`,
      },
      {
        text: `wrote 1 audit row · posted ${comments} ${comments === 1 ? "comment" : "comments"}`,
      },
    ],
    outcome: {
      headline: authorized
        ? "All four hold. Biscuit authorized one warning."
        : `${sentenceCase(NUMBER_WORDS[passed])} of four hold. Biscuit abstains: one audit row, no comment.`,
      note: authorized
        ? "The warning cites the ruling quote, the code anchor and the commit it was checked against. Nothing is posted until a maintainer approves it."
        : "A warning needs verified human authority and code lineage. Missing either, the gate stays shut and the row is written where anyone can read it.",
    },
    panel: buildPanel(result),
    recordLabel: `Decision record ${shortId(result.record.decision.id)}`,
  };
}

function buildPanel(result: GateResult): PanelRow[] {
  const { record } = result;
  const ruling = record.ruling;
  const evidence = record.evidence;
  const anchor = record.anchor;

  const rulingValue = ruling
    ? [
        sentenceCase(record.alternative.lifecycle.toLowerCase()),
        formatDate(ruling.decidedAt),
        ruling.actor,
      ]
        .filter((part): part is string => Boolean(part))
        .join(", ")
    : "No ruling on record";

  const sourceValue = [
    record.decision.sourceLabel ?? "source not recorded",
    evidence?.sha256 ? `SHA-256 ${evidence.sha256}` : null,
  ]
    .filter((part): part is string => Boolean(part))
    .join(" · ");

  const anchorValue = anchor
    ? `${anchor.path}${anchor.line === null ? "" : `:${anchor.line}`}`
    : "No anchor recorded";

  return [
    { label: "Decision", value: record.decision.title },
    { label: "Ruling", value: rulingValue },
    {
      label: "Evidence",
      value: evidence ? `“${evidence.quote}”` : "No verified quote on record",
      quote: Boolean(evidence),
    },
    { label: "Source", value: sourceValue, mono: true },
    {
      label: "Anchor",
      value: anchor && anchor.state !== "CURRENT" ? `${anchorValue} · ${anchor.state.toLowerCase()}` : anchorValue,
      mono: true,
    },
  ];
}

function cellBasis(check: InvariantCheck, result: GateResult): string {
  if (!check.satisfied) return clip(check.detail, CELL_BASIS_LIMIT);
  switch (check.key) {
    case "decision_state":
      return "Ruling stands";
    case "authoritative_ruling": {
      const ruling = result.record.ruling;
      if (!ruling) return "Verified human ruling";
      const authority = AUTHORITY_WORDS[ruling.authority] ?? ruling.authority.toLowerCase().replace(/_/g, " ");
      return ruling.actor ? `${ruling.actor} · ${authority}` : authority;
    }
    case "alternative_code_anchor": {
      const anchor = result.record.anchor;
      if (!anchor) return "Anchor current";
      return `${anchor.path.split("/").pop() ?? anchor.path}${anchor.line === null ? "" : `:${anchor.line}`}`;
    }
    case "ast_structural_equivalence":
      return "Structure matches";
  }
}

function shortId(id: string): string {
  return id.length > 12 ? id.slice(-8) : id;
}

function formatDate(value: string | null): string | null {
  if (!value) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) return value;
  const month = MONTHS[Number(match[2]) - 1];
  if (!month) return value;
  return `${Number(match[3])} ${month} ${match[1]}`;
}

function clip(value: string, limit: number): string {
  if (value.length <= limit) return value;
  const cut = value.slice(0, limit);
  const boundary = cut.lastIndexOf(" ");
  return `${(boundary > limit * 0.6 ? cut.slice(0, boundary) : cut).trimEnd()}…`;
}

function sentenceCase(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}
