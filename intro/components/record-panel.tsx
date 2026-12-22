import type { GateLoad } from "@/lib/gate/load";
import type { GateView } from "@/lib/gate/view";

/**
 * The record panel beside the opening line. Every row comes from the gate
 * result; nothing here is written into the component.
 */
export function RecordPanel({ view, sample }: { view: GateView; sample: boolean }) {
  return (
    <aside className="record" aria-label="The decision record under review">
      <p className="label label--inv">
        <i />
        On the record{sample ? " · sample" : ""}
      </p>
      <dl className="record__list">
        {view.panel.map((row) => (
          <div key={row.label}>
            <dt>{row.label}</dt>
            <dd className={row.mono ? "mono-sm" : undefined}>{row.value}</dd>
          </div>
        ))}
      </dl>
    </aside>
  );
}

/** The record panel when there is no record to show. */
export function RecordNotice({ load }: { load: GateLoad }) {
  const empty = load.status === "empty";
  return (
    <aside className="record" aria-label="The decision record under review">
      <p className="label label--inv">
        <i />
        On the record
      </p>
      <p className="record__title">{empty ? "No decision on file." : "The record could not be read."}</p>
      <p className="record__note">
        {empty
          ? "Biscuit has not read a gate result yet, so there is nothing to check a pull request against."
          : load.status === "error"
            ? `${load.reason}.`
            : null}
      </p>
    </aside>
  );
}

/** The gate section when there is no run to show. */
export function GateNotice({ load }: { load: GateLoad }) {
  const empty = load.status === "empty";
  return (
    <section className="notice" id="gate">
      <p className="label">
        <i />
        The gate
      </p>
      <h2 className="notice__title">
        {empty ? "Nothing to check yet." : "This run could not be shown."}
      </h2>
      <p className="notice__body">
        {empty ? (
          <>
            Once a decision is on file, every pull request is read against it here: four invariants,
            the gate&rsquo;s reason for each one, and one audit row. Point{" "}
            <code>BISCUIT_GATE_API_URL</code> at a record to fill this section in.
          </>
        ) : (
          <>
            {load.status === "error" ? `${load.reason}.` : null} The rest of the page stays up
            rather than showing a run that never happened.
          </>
        )}
      </p>
    </section>
  );
}
