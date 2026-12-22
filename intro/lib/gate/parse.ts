import {
  INVARIANT_KEYS,
  type AnchorState,
  type EvidenceSummary,
  type ExecutionMode,
  type GateAction,
  type GateRecord,
  type GateResult,
  type InvariantCheck,
  type InvariantKey,
  type RulingSummary,
  type Verdict,
} from "./types";

/**
 * Reads a gate document from an untrusted source.
 *
 * Returns `"empty"` when the endpoint answers with no record, `"invalid"` when
 * the document does not have the shape the page renders, and the typed result
 * otherwise. Checks are re-ordered into the canonical invariant order and any
 * key the page does not know is dropped, so a stray field can never reach the
 * render tree.
 */
export function parseGateResponse(payload: unknown): GateResult | "empty" | "invalid" {
  if (payload === null || payload === undefined) return "empty";
  if (!isObject(payload)) return "invalid";
  if (payload.record === null || payload.record === undefined) return "empty";

  const record = parseRecord(payload.record);
  const checks = parseChecks(payload.checks);
  if (record === null || checks === null) return "invalid";

  return {
    repositoryUrl: text(payload.repositoryUrl) ?? "",
    pullRequest: count(payload.pullRequest) ?? 0,
    commitSha: text(payload.commitSha) ?? "",
    checkedAt: text(payload.checkedAt) ?? "",
    executionMode: oneOf<ExecutionMode>(
      payload.executionMode,
      ["AUDIT_DRY_RUN", "INTERACTIVE_HITL", "PRODUCTION_COMMENT"],
      "AUDIT_DRY_RUN",
    ),
    verdict: oneOf<Verdict>(
      payload.verdict,
      ["WARNING_AUTHORIZED", "ABSTAINED_UNCERTAIN", "NO_REJECTED_MATCH", "ALTERNATIVE_MISMATCH"],
      "ABSTAINED_UNCERTAIN",
    ),
    action: oneOf<GateAction>(
      payload.action,
      [
        "LOGGED_ONLY",
        "HITL_PENDING",
        "HITL_CARD_POSTED",
        "COMMENT_AUTHORIZED",
        "COMMENT_PUBLISHED",
        "DISPATCH_FAILED",
        "PUBLISH_FAILED",
      ],
      "LOGGED_ONLY",
    ),
    checks,
    record,
  };
}

function parseChecks(value: unknown): InvariantCheck[] | null {
  if (!Array.isArray(value)) return null;
  const byKey = new Map<InvariantKey, InvariantCheck>();
  for (const entry of value) {
    if (!isObject(entry)) continue;
    const key = entry.key;
    if (!isInvariantKey(key)) continue;
    byKey.set(key, {
      key,
      satisfied: entry.satisfied === true,
      detail: text(entry.detail) ?? "",
    });
  }
  // The band always has four cells: a missing check is reported as unmet rather
  // than silently shortening the row.
  return INVARIANT_KEYS.map(
    (key) => byKey.get(key) ?? { key, satisfied: false, detail: "the gate did not report this invariant" },
  );
}

function parseRecord(value: unknown): GateRecord | null {
  if (!isObject(value)) return null;
  const decision = value.decision;
  const alternative = value.alternative;
  if (!isObject(decision) || !isObject(alternative)) return null;

  const id = text(decision.id);
  const title = text(decision.title);
  const alternativeId = text(alternative.id);
  if (id === null || title === null || alternativeId === null) return null;

  return {
    decision: {
      id,
      title,
      sourceLabel: text(decision.sourceLabel),
      sourceUrl: url(decision.sourceUrl),
    },
    alternative: {
      id: alternativeId,
      proposal: text(alternative.proposal) ?? "",
      lifecycle: text(alternative.lifecycle) ?? "UNRESOLVED",
      similarity: fraction(alternative.similarity),
    },
    ruling: parseRuling(value.ruling),
    evidence: parseEvidence(value.evidence),
    anchor: parseAnchor(value.anchor),
  };
}

function parseRuling(value: unknown): RulingSummary | null {
  if (!isObject(value)) return null;
  const authority = text(value.authority);
  if (authority === null) return null;
  return {
    authority,
    actor: text(value.actor),
    decidedAt: text(value.decidedAt),
  };
}

function parseEvidence(value: unknown): EvidenceSummary | null {
  if (!isObject(value)) return null;
  const quote = text(value.quote);
  const author = text(value.author);
  if (quote === null || author === null) return null;
  return {
    quote,
    author,
    verification: oneOf(
      value.verification,
      ["VERIFIED_EXACT", "STALE_EDITED", "UNVERIFIED", "UNAVAILABLE"],
      "UNVERIFIED",
    ),
    sha256: text(value.sha256),
  };
}

function parseAnchor(value: unknown): GateRecord["anchor"] {
  if (!isObject(value)) return null;
  const symbol = text(value.symbol);
  const path = text(value.path);
  if (symbol === null || path === null) return null;
  return {
    symbol,
    path,
    line: count(value.line),
    state: oneOf<AnchorState>(
      value.state,
      ["HISTORICAL", "CURRENT", "MIGRATED", "SPLIT", "MERGED", "DELETED", "AMBIGUOUS"],
      "CURRENT",
    ),
  };
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isInvariantKey(value: unknown): value is InvariantKey {
  return typeof value === "string" && (INVARIANT_KEYS as readonly string[]).includes(value);
}

function text(value: unknown): string | null {
  return typeof value === "string" && value.trim() !== "" ? value.trim() : null;
}

function url(value: unknown): string | null {
  const candidate = text(value);
  if (candidate === null) return null;
  return /^https?:\/\//i.test(candidate) ? candidate : null;
}

function count(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? Math.trunc(value) : null;
}

function fraction(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 1 ? value : null;
}

function oneOf<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return typeof value === "string" && (allowed as readonly string[]).includes(value) ? (value as T) : fallback;
}
