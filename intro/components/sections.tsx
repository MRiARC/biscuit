import { Mark } from "@/components/mark";
import type { GateLoad } from "@/lib/gate/load";

/**
 * The rest of the page: product copy that does not depend on the record.
 * Everything that does depend on it lives in the record panel and the gate.
 */

const STEPS = [
  {
    n: "01",
    name: "Read the thread",
    body: "Discourse, pull request reviews and mbox archives, in the order they happened.",
  },
  {
    n: "02",
    name: "Draft the record",
    body: "Proposal, arguments, ruling. Every quoted span checked against the stored source.",
  },
  {
    n: "03",
    name: "Wait for a person",
    body: "Nothing is authoritative until someone confirms it. A model cannot authorize a warning.",
  },
  {
    n: "04",
    name: "Watch what comes next",
    body: "New pull requests are read against the record. Silence by default, one audit row.",
  },
];

const LIMITS = [
  {
    lead: "No history mining yet.",
    body: " It starts today and works forward. The archive pass is the next release.",
  },
  {
    lead: "Not hosted.",
    body: " You run it where your code already lives. No account, no dashboard.",
  },
  {
    lead: "Not always right.",
    body: " When it cannot hold all four invariants it says nothing, which is most of the time.",
  },
];

export function HowItWorks() {
  return (
    <section className="how" id="how">
      <div className="how__head">
        <p className="label">
          <i />
          How it works
        </p>
        <h2 className="h2">Four steps, and one of them is a person.</h2>
      </div>
      <div className="steps">
        {STEPS.map((step) => (
          <div className="step" key={step.n}>
            <span className="idx">{step.n}</span>
            <h3 className="step__name">{step.name}</h3>
            <p className="step__body">{step.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Limits() {
  return (
    <section className="limits">
      <div className="limits__head">
        <p className="label">
          <i />
          What it does not do
        </p>
      </div>
      <ul className="limits__list">
        {LIMITS.map((limit) => (
          <li key={limit.lead}>
            <b>{limit.lead}</b>
            {limit.body}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Install() {
  return (
    <section className="install" id="install">
      <div className="install__copy">
        <p className="label label--inv">
          <i />
          Try it
        </p>
        <h2 className="h2">Clone it and run the tests.</h2>
        <p className="install__body">
          No PyPI release yet. Python 3.11 or newer, and the grounding extra for the tree-sitter
          parsers.
        </p>
      </div>
      <div className="install__code">
        <pre>{`$ git clone https://github.com/MRiARC/biscuit
$ cd biscuit
$ python -m venv .venv
$ . .venv/bin/activate
$ pip install -e ".[dev,grounding]"
$ pytest -q

$ biscuit decisions list
$ biscuit db watchdog-check \\
    --diff pr-1234.diff \\
    --pr-number 1234 \\
    --commit-sha <sha>`}</pre>
      </div>
    </section>
  );
}

export function SiteFooter({ load }: { load: GateLoad }) {
  return (
    <footer className="foot">
      <span className="foot__brand">
        <Mark size={16} />
        Biscuit
      </span>
      <span className="foot__meta">Apache-2.0 · MRiARC</span>
      <a className="foot__meta foot__link" href="/intro">
        Old introduction
      </a>
      <span className="foot__meta foot__note">{footerNote(load)}</span>
    </footer>
  );
}

function footerNote(load: GateLoad): string {
  if (load.status === "empty") return "No record on file";
  if (load.status === "error") return "Record unavailable";
  if (load.source === "sample") return "Sample record · not a live gate result";
  return `Checked ${formatCheckedAt(load.result.checkedAt)}`;
}

function formatCheckedAt(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "recently";
  const day = date.getUTCDate();
  const month = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][
    date.getUTCMonth()
  ];
  return `${day} ${month} ${date.getUTCFullYear()}`;
}
