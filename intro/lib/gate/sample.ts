import type { GateResult } from "./types";

/**
 * The illustrative gate run the page falls back to when no endpoint is
 * configured.
 *
 * This is sample data, not a result. It is confined to this file, it is never
 * merged with anything a live endpoint returns, and `loadGateResult` reports it
 * as `source: "sample"` so the page can label it as a sample in the rendered
 * page itself. Replace it by pointing BISCUIT_GATE_API_URL at a real record.
 */
export const SAMPLE_GATE_RESULT: GateResult = {
  repositoryUrl: "https://github.com/MRiARC/biscuit",
  pullRequest: 2041,
  commitSha: "b41e7c9",
  checkedAt: "2026-12-22T16:12:00Z",
  executionMode: "AUDIT_DRY_RUN",
  verdict: "ABSTAINED_UNCERTAIN",
  action: "LOGGED_ONLY",
  checks: [
    {
      key: "decision_state",
      satisfied: true,
      detail: "lifecycle_status is REJECTED",
    },
    {
      key: "authoritative_ruling",
      satisfied: false,
      detail:
        "Core Maintainer consensus requires the ruling author plus one other distinct verified Core Maintainer sign-off",
    },
    {
      key: "alternative_code_anchor",
      satisfied: true,
      detail: "the pull request touches an anchor recorded for this alternative",
    },
    {
      key: "ast_structural_equivalence",
      satisfied: true,
      detail: "hunk 2 normalizes to the same AST as the recorded anchor",
    },
  ],
  record: {
    decision: {
      id: "0042",
      title: "coalesce() must not return undefined",
      sourceLabel: "discuss/1099 #12",
      sourceUrl: null,
    },
    alternative: {
      id: "alt-0042-3",
      proposal: "coalesce() falls through to undefined when the left operand is missing",
      lifecycle: "REJECTED",
      similarity: 0.83,
    },
    ruling: {
      authority: "CORE_MAINTAINER_CONSENSUS",
      actor: "@dana",
      decidedAt: "2019-08-12",
    },
    evidence: {
      quote: "Returning undefined hides the failure from every caller upstream.",
      author: "@dana",
      verification: "VERIFIED_EXACT",
      sha256: "4f9c…a1d2",
    },
    anchor: {
      symbol: "coalesce",
      path: "src/core/coalesce.ts",
      line: 41,
      state: "CURRENT",
    },
  },
};
