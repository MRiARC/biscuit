import { GateSection } from "@/components/gate-section";
import { GateNotice, RecordNotice, RecordPanel } from "@/components/record-panel";
import { TopBar } from "@/components/top-bar";
import { HowItWorks, Install, Limits, SiteFooter } from "@/components/sections";
import { loadGateResult } from "@/lib/gate/load";
import { buildGateView } from "@/lib/gate/view";

/**
 * The gate page.
 *
 * The record is read per request rather than at build time: it is a result, not
 * a constant, and the page has to be able to show a fresh run, no run, or a
 * failure to read one.
 */
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const load = await loadGateResult();
  const view = load.status === "ok" ? buildGateView(load.result) : null;
  const sample = load.status === "ok" && load.source === "sample";

  return (
    <main className="page" id="top">
      <TopBar />

      {sample ? (
        <p className="sample">
          Sample record · this page is showing an illustrative gate result, not a live one
        </p>
      ) : null}

      <section className="hero">
        <div className="hero__copy">
          <p className="label">
            <i />
            {view ? view.recordLabel : "Decision record"}
            {sample ? " · sample" : ""}
          </p>
          <h1 className="h1">The code survives. The reason usually doesn&rsquo;t.</h1>
          <p className="deck">
            Biscuit keeps the decisions a codebase already made, and reads every new pull request
            against them.
          </p>
          <p className="meta">
            Open source · Python 3.11+ · <span className="nowrap">Postgres 16 + pgvector</span>
          </p>
        </div>
        {view ? <RecordPanel view={view} sample={sample} /> : <RecordNotice load={load} />}
      </section>

      {view ? <GateSection view={view} /> : <GateNotice load={load} />}

      <HowItWorks />
      <Limits />
      <Install />
      <SiteFooter load={load} />
    </main>
  );
}
