# Biscuit

**A guardrail for open-source projects: it keeps a record of what the project decided against, and says so when a pull request brings it back.**

[![CI](https://github.com/MRiARC/biscuit/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/MRiARC/biscuit/actions/workflows/ci.yml)
[![Intro App CI](https://github.com/MRiARC/biscuit/actions/workflows/intro.yml/badge.svg?branch=main)](https://github.com/MRiARC/biscuit/actions/workflows/intro.yml)
[![Python](https://img.shields.io/badge/python-3.11%20%7C%203.12-blue.svg)](https://www.python.org/downloads/)
[![License](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)

Projects reject ideas all the time, in long threads that nobody reads twice. Three years later the same idea comes back as a pull request and the discussion starts over. Biscuit keeps a record of those decisions and checks new pull requests against it. When a change re-introduces something that was rejected, Biscuit can reply with the maintainer's exact words, the thread they came from, and the code the decision applies to. When no verified ruling backs it, it stays quiet.

## Who it is for

- Maintainers of long-lived projects, who are tired of settling the same question twice.
- Contributors, who want to know why the code looks the way it does before proposing a change.

## What it does

- **Checks a pull request against past decisions.** `/biscuit check` on a PR looks for decisions the diff may re-introduce: by file path, by function name, and by how close the change is to the rejected code.
- **Only warns with a human ruling behind it.** Four things must all hold: the alternative is recorded as rejected, the ruling is a verified quote from someone with the right role in that project, the decision's code anchor is touched by the diff, and the change is structurally the same as the rejected code. If any one is missing, the verdict is logged and nothing is posted. Fewer false warnings is a goal, not a guarantee.
- **Records a decision when a thread closes.** On `issues.closed` and `pull_request.closed` the bot stores the decision as a MADR record, with the maintainer's quotes and the code anchors, and skips trivial changes such as typos and CSS.
- **Four commands on a PR or issue.** `/biscuit check`, `/biscuit ruling`, `/biscuit record` and `/biscuit help`. The bot reacts, posts a placeholder comment, then fills in the answer.
- **Talks to agents too.** `biscuit serve` exposes `query_decisions`, `check_pr_diff` and `draft_living_decision` over MCP, with HMAC-signed callbacks and replay rejection.
- **Keeps the evidence exact.** Every quote is stored with its offsets and a SHA-256 digest of the exact bytes, and is re-checked before it can support a warning. A model's inference is never treated as a ruling.

## What is built, and what is not

On `main` today:

- The PR watchdog and its four-part authorization gate (`src/biscuit/watchdog/`).
- The GitHub ops-bot (`src/biscuit/watchdog/webhook_server.py`): the four `/biscuit` commands and the archive on thread close.
- The MCP server for Switch (`src/biscuit/switch/`), started with `biscuit serve`.
- A PostgreSQL 16 + pgvector store with a SQLite fallback, and the CLI: `biscuit db`, `biscuit decisions`, `biscuit export`, `biscuit serve`.

Not built yet:

- Reading old archives (Discourse topics, mbox, GitHub dumps) with local models. That code is parked in `archive/historical_pipeline/` and is not part of the installed package, so there is no `biscuit ingest` or `biscuit evaluate` command yet.
- A hosted demo, and nothing is published on PyPI yet. You run it from source.
- The 8 GB memory target has not been measured on target hardware.

## Try it

Checked on a fresh clone with Python 3.12:

```bash
git clone https://github.com/MRiARC/biscuit.git
cd biscuit
python -m venv .venv && source .venv/bin/activate
pip install -e ".[dev,grounding]"
pytest -q        # 177 passed, 4 skipped (the 4 need a live Postgres)
```

Run the watchdog on a diff, with no database server:

```bash
biscuit db init --db-url sqlite:///biscuit.db
biscuit db bootstrap-roles --file tests/fixtures/bootstrap/sample_roles.json --db-url sqlite:///biscuit.db
biscuit db watchdog-check --diff change.diff \
  --repository-url https://github.com/your-org/your-repo \
  --pr-number 1 --commit-sha <sha> --db-url sqlite:///biscuit.db
```

`change.diff` is a normal unified diff. On the sample store, which has no decisions imported, the last command prints `verdict=NO_REJECTED_MATCH action=LOGGED_ONLY`. That is the gate working: with nothing to check it logs the run and stays silent. `tests/test_cross_stream_wiring.py` seeds a decision and shows the same gate authorize a warning.

Point `--db-url` at PostgreSQL 16 with pgvector to use the full store. `biscuit db init` applies the trigger migration.

The bot runs with `python -m biscuit.watchdog.webhook_server`, on port 8000. It needs a GitHub App of your own (app id, installation id, private key path) and its webhook pointed at your host.

## How it works

- **Store.** Decisions, alternatives, evidence spans, code anchors and an append-only audit log live in one PostgreSQL 16 + pgvector database. SQLite is the fallback for tests and offline work.
- **Evidence.** A quote is kept with its start and end offsets plus a SHA-256 digest of the exact bytes, and is checked against the source again before it counts. Edited posts are flagged rather than trusted.
- **Gate.** The four invariants are decision state, verified ruling quorum, alternative code anchor, and AST structural equivalence. The default mode is `AUDIT_DRY_RUN`, so verdicts are logged before anything is posted.
- **Bridge.** Biscuit talks to Switch over Switch's published HTTP API and to agents over MCP. Callbacks are HMAC-SHA256 signed, with idempotency keys and replay rejection.

## Documentation

| Document | What it covers |
|----------|----------------|
| [`docs/CORE_IDEA.md`](docs/CORE_IDEA.md) | The problem, the idea, and what Biscuit does about it |
| [`docs/TWO_PILLAR_ARCHITECTURE.md`](docs/TWO_PILLAR_ARCHITECTURE.md) | The full architecture, including the part that is still parked |
| [`docs/CODE_GROUNDING_AND_AST.md`](docs/CODE_GROUNDING_AND_AST.md) | Candidate matching, AST fingerprints, the authorization gate |
| [`docs/LIVING_DECISION_INTELLIGENCE.md`](docs/LIVING_DECISION_INTELLIGENCE.md) | The Switch bridge, approval cards, callback security |
| [`docs/STORAGE_AND_RETRIEVAL.md`](docs/STORAGE_AND_RETRIEVAL.md) | The PostgreSQL schema and the evidence-span contract |
| [`docs/TECH_STACK.md`](docs/TECH_STACK.md) | Languages, libraries, and why they were picked |
| [`docs/INGESTION_AND_EXTRACTION.md`](docs/INGESTION_AND_EXTRACTION.md) | The archive pipeline parked in `archive/historical_pipeline/` |
| [`docs/EVALUATION_AND_BENCHMARKS.md`](docs/EVALUATION_AND_BENCHMARKS.md) | The offline benchmark for that parked pipeline |

## Contributing

Contributions are welcome. [`CONTRIBUTING.md`](CONTRIBUTING.md) has the workflow (fork, branch, PR, two approvals, squash merge), the commit conventions and the CI gate. By taking part you agree to the [Code of Conduct](CODE_OF_CONDUCT.md).

## Security

Found a security issue? Please do not open a public issue. See [`SECURITY.md`](SECURITY.md) for private reporting.

## License

Apache License 2.0. See [`LICENSE`](LICENSE).

## Team

**Chole Bhature**

- Adarsh Chauhan ([@mriarc-08](https://github.com/mriarc-08))
- Dakshesh Sharma ([@daksheshsharma2409](https://github.com/daksheshsharma2409))
- Utkarsh Singh ([@utksh1](https://github.com/utksh1))

Originally submitted as Problem 06, *Open Source Decision Intelligence and Knowledge Recovery*. See [`HACKATHON.md`](HACKATHON.md) for that submission.
