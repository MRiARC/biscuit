/**
 * The shape of one gate run, as the intro page needs it.
 *
 * These types mirror what the Python side already produces —
 * `biscuit.watchdog.types.AuthorizationResult`, `CandidateEvaluation`,
 * `InvariantCheck`, `EvidenceSpanRecord`, `CodeAnchorRecord` — with the joins
 * the page displays already resolved into `record`.
 *
 * Nothing here is story data. The page renders whatever a document of this
 * shape contains, and `parseGateResponse` rejects anything else.
 */

export const INVARIANT_KEYS = [
  "decision_state",
  "authoritative_ruling",
  "alternative_code_anchor",
  "ast_structural_equivalence",
] as const;

export type InvariantKey = (typeof INVARIANT_KEYS)[number];

export interface InvariantCheck {
  key: InvariantKey;
  satisfied: boolean;
  /** The gate's own reason, verbatim. Shown when a check fails. */
  detail: string;
}

export type ExecutionMode = "AUDIT_DRY_RUN" | "INTERACTIVE_HITL" | "PRODUCTION_COMMENT";

export type Verdict =
  | "WARNING_AUTHORIZED"
  | "ABSTAINED_UNCERTAIN"
  | "NO_REJECTED_MATCH"
  | "ALTERNATIVE_MISMATCH";

export type GateAction =
  | "LOGGED_ONLY"
  | "HITL_PENDING"
  | "HITL_CARD_POSTED"
  | "COMMENT_AUTHORIZED"
  | "COMMENT_PUBLISHED"
  | "DISPATCH_FAILED"
  | "PUBLISH_FAILED";

export type AnchorState =
  | "HISTORICAL"
  | "CURRENT"
  | "MIGRATED"
  | "SPLIT"
  | "MERGED"
  | "DELETED"
  | "AMBIGUOUS";

export type VerificationStatus = "VERIFIED_EXACT" | "STALE_EDITED" | "UNVERIFIED" | "UNAVAILABLE";

export interface DecisionSummary {
  /** The decision's own identifier. Displayed as given, shortened only if long. */
  id: string;
  title: string;
  /** Where the decision came from, as a label the reader can place: "discuss/1099 #12". */
  sourceLabel: string | null;
  sourceUrl: string | null;
}

export interface EvidenceSummary {
  quote: string;
  author: string;
  verification: VerificationStatus;
  /** First bytes of the pinned body hash, if the store recorded one. */
  sha256: string | null;
}

export interface AnchorSummary {
  symbol: string;
  path: string;
  line: number | null;
  state: AnchorState;
}

export interface RulingSummary {
  authority: string;
  actor: string | null;
  /** ISO date the ruling was made, if known. */
  decidedAt: string | null;
}

export interface AlternativeSummary {
  id: string;
  proposal: string;
  /** ProposalLifecycle value, e.g. REJECTED. */
  lifecycle: string;
  similarity: number | null;
}

export interface GateRecord {
  decision: DecisionSummary;
  alternative: AlternativeSummary;
  ruling: RulingSummary | null;
  evidence: EvidenceSummary | null;
  anchor: AnchorSummary | null;
}

export interface GateResult {
  repositoryUrl: string;
  pullRequest: number;
  commitSha: string;
  /** ISO 8601 timestamp of the run. */
  checkedAt: string;
  executionMode: ExecutionMode;
  verdict: Verdict;
  action: GateAction;
  /** All four invariants, in canonical order. */
  checks: InvariantCheck[];
  record: GateRecord;
}
