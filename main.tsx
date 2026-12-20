import { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowRight,
  ChevronRight,
  Wallet,
  Menu,
  X,
  ShieldCheck,
  Landmark,
  BookOpen,
  Diamond,
  ArrowUpRight,
  Share2,
  Truck,
  LockKeyhole,
  Check,
  Sparkles,
} from "lucide-react";
import { img, Mark, Pack, Ritual } from "./art";
import { deck, Stone, money, tiers } from "./data";
import { Share, Syndicate } from "./extras";
import "@fontsource/cormorant-garamond/latin-500.css";
import "@fontsource/cormorant-garamond/latin-500-italic.css";
import "@fontsource/manrope/latin-500.css";
import "@fontsource/manrope/latin-700.css";
import "./style.css";

for (const texture of ["silk", "grain"])
  document.body.style.setProperty(
    "--" + texture,
    "url(" + new URL(img(texture), document.baseURI).href + ")",
  );
const nav = ["The Salon", "Series Ledger", "My Vault", "Syndicate"];
const sample =
  "Illustrative sample data only · All values, appraisals & lab reports";
type Status = "Vaulted" | "Sold" | "Dispatch requested";
function App() {
  const [page, go] = useState(0),
    [menu, toggle] = useState(false),
    [filter, pick] = useState("All"),
    [modal, show] = useState(""),
    [stone, select] = useState(deck[0]),
    [demo, preview] = useState(false),
    [balance, pay] = useState(25000),
    [status, update] = useState<Record<string, Status>>({}),
    [message, say] = useState(""),
    [activity, log] = useState<string[]>([]);
  const available = deck.filter((s) => !status[s.id]),
    owned = deck.filter((s) => status[s.id]),
    state = demo ? "" : status[stone.id];
  function visit(i: number) {
    go(i);
    toggle(false);
    show("");
    pick("All");
    window.scrollTo(0, 0);
  }
  function inspect(s: Stone) {
    select(s);
    preview(false);
    show("details");
  }
  function open(test = false) {
    if (test) select(deck[99]);
    else if (!available.length) {
      show("empty");
      return;
    } else if (balance < 5000) {
      show("wallet");
      return;
    } else
      select(
        owned.length
          ? available[Math.floor(Math.random() * available.length)]
          : deck[0],
      );
    preview(test);
    show("rip");
  }
  function record(amount: number, line: string) {
    pay((b) => b + amount);
    log((a) => [line, ...a]);
  }
  function mark(value: Status) {
    update((s) => ({ ...s, [stone.id]: value }));
  }
  function reveal() {
    if (!demo) {
      record(-5000, "Pack " + stone.id + " · −$5,000");
      mark("Vaulted");
    }
    show("result");
  }
  function confirm(text: string) {
    say(text);
    show("done");
  }
  useEffect(() => {
    document.body.style.overflow = modal ? "hidden" : "";
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        show("");
        toggle(false);
      }
    };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [modal]);
  const entries = (page === 1 ? deck : owned).filter(
    (s) => filter === "All" || filter === s.tier,
  );
  const detail = modal === "details" || modal === "result";
  return (
    <>
      <div inert={!!modal}>
        <header>
          <button className="logo" onClick={() => visit(0)}>
            <Mark />
            VELORNE
          </button>
          <nav className={menu ? "active" : ""}>
            {nav.map((n, i) => (
              <button
                key={i}
                className={page === i ? "chosen" : ""}
                onClick={() => visit(i)}
              >
                {n}
              </button>
            ))}
          </nav>
          <button className="wallet" onClick={() => show("wallet")}>
            <Wallet />
            {money(balance)}
            <small>Demo</small>
          </button>
          <button className="avatar" onClick={() => visit(2)}>
            AV
          </button>
          <button
            aria-label="Menu"
            className="menu"
            onClick={() => toggle(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </header>
        {!page ? (
          <main>
            <section className="hero">
              <div className="wrap">
                <div className="intro">
                  <div className="eyebrow">
                    <span />
                    Vault Series &nbsp; N° 01
                  </div>
                  <h1>
                    Geneva <em>Reserve</em>
                  </h1>
                  <p>
                    A finite series of 100 certified gemstones.
                    <br />
                    One sealed pack. One stone from the vault.
                  </p>
                </div>
                <button
                  className="display"
                  aria-label="Select Geneva Reserve pack"
                  onClick={() => open()}
                  onPointerMove={(e) => {
                    const el = e.currentTarget,
                      r = el.getBoundingClientRect();
                    el.style.setProperty(
                      "--turn",
                      (e.clientX - r.x - r.width / 2) * 0.055 + "deg",
                    );
                  }}
                  onPointerLeave={(e) =>
                    e.currentTarget.style.removeProperty("--turn")
                  }
                >
                  <Pack />
                </button>
                <div className="purchase">
                  <div className="metrics">
                    {[
                      ["Pack price", "$5,000"],
                      ["Avg. appraisal", "$5,500"],
                      ["Buyback floor", "85%"],
                    ].map(([label, value]) => (
                      <div key={label}>
                        <small>{label}</small>
                        {value}
                      </div>
                    ))}
                  </div>
                  <div className="actions">
                    <button className="gold" onClick={() => open()}>
                      Open a Pack <ArrowRight />
                    </button>
                    <button className="outline" onClick={() => open(true)}>
                      <Sparkles />
                      Preview Grail
                    </button>
                  </div>
                  <div className="trust">
                    <ShieldCheck /> Insured Swiss custody <i /> Illustrative
                    sample values
                  </div>
                </div>
              </div>
            </section>
            <section className="wrap composition">
              <div className="between">
                <h2>Series Composition</h2>
                <button className="link" onClick={() => visit(1)}>
                  View full ledger <ArrowUpRight />
                </button>
              </div>
              <div className="cards">
                {tiers.map((tier, i) => {
                  const s = deck.find((s) => s.t === i)!;
                  return (
                    <button
                      key={tier}
                      className="tier"
                      onClick={() =>
                        inspect(available.find((a) => a.t === i) || s)
                      }
                    >
                      <img src={img(s.art)} />
                      <div>
                        <small>
                          {available.filter((s) => s.t === i).length} of 100
                        </small>
                        <h3>{tier}</h3>
                        <span>{money(s.value)}</span>
                      </div>
                      <ChevronRight />
                    </button>
                  );
                })}
              </div>
              <div className="between footline">
                <span>{available.length} of 100 stones remaining</span>
                <span>Illustrative sample appraisals</span>
              </div>
              <button className="promo" onClick={() => visit(3)}>
                <Landmark />
                Deposit a stone or provide liquidity <ArrowRight />
              </button>
            </section>
          </main>
        ) : page === 3 ? (
          <Syndicate balance={balance} record={record} />
        ) : (
          <main className="wrap section">
            <small>Geneva Reserve &nbsp; / &nbsp; Series 01</small>
            <h2>{nav[page]}</h2>
            <p>
              {page === 1
                ? available.length +
                  " of 100 sealed · Inspect a stone for its provenance and lab dossier."
                : "Your vaulted stones, sales and delivery requests."}
            </p>
            <p className="note">{sample}</p>
            <div className="filters">
              {["All", ...tiers].map((t) => (
                <button
                  key={t}
                  className={filter === t ? "selected" : ""}
                  onClick={() => pick(t)}
                >
                  {t}
                </button>
              ))}
            </div>
            {entries.map((s) => (
              <button className="row" key={s.id} onClick={() => inspect(s)}>
                <img src={img(s.art)} />
                <div>
                  {s.name}
                  <small>
                    {s.id} · {s.ct} ct
                  </small>
                </div>
                <span>{s.tier}</span>
                <div>
                  {money(s.value)}
                  <small>{status[s.id] || "Sealed"}</small>
                </div>
                <ChevronRight />
              </button>
            ))}
            {!entries.length && (
              <div className="empty">
                <Diamond />
                <h3>No stones here yet</h3>
                <button className="gold" onClick={() => visit(0)}>
                  Visit the Salon <ArrowRight />
                </button>
              </div>
            )}
          </main>
        )}
        <footer>{sample}. No lab affiliation or endorsement.</footer>
      </div>
      {modal && (
        <div
          role="dialog"
          aria-label={modal}
          aria-modal="true"
          className={"overlay " + modal}
          onClick={(e) => {
            if (e.target === e.currentTarget) show("");
          }}
        >
          <div className={"panel " + (detail ? "wide" : "")} key={modal}>
            <button
              aria-label="Close"
              autoFocus
              className="close"
              onClick={() => show("")}
            >
              <X />
            </button>
            {modal === "rip" ? (
              <>
                <small className="center">
                  {demo ? "Grail preview" : "Geneva Reserve"} &nbsp; / &nbsp;
                  Series 01
                </small>
                <Ritual
                  preview={demo}
                  grail={demo || stone.t === 3}
                  stone={stone.art}
                  finish={reveal}
                />
              </>
            ) : detail ? (
              <div className="detail">
                <div className={"visual gem" + stone.t}>
                  <small>
                    {demo
                      ? "Preview"
                      : modal === "result"
                        ? "Your pull"
                        : state || "Series sample"}{" "}
                    &nbsp; ◆ &nbsp; {stone.tier}
                  </small>
                  <img src={img(stone.art)} />
                  <h2>{stone.name}</h2>
                  <p>
                    {stone.ct} ct &nbsp; · &nbsp; {stone.origin}
                  </p>
                </div>
                <div className="info">
                  <small>
                    <BookOpen /> Stone dossier
                  </small>
                  <div className="facts">
                    {Object.entries({
                      "Vault serial": stone.id,
                      Species: stone.species,
                      Color: stone.color,
                      Treatment: stone.treatment,
                      Clarity: stone.clarity,
                      Cut: stone.cut,
                      Dimensions: stone.size + " mm",
                      "Sample report": stone.report,
                    }).map(([k, v]) => (
                      <div key={k}>
                        <label>{k}</label>
                        {v}
                      </div>
                    ))}
                  </div>
                  <details>
                    <summary>Provenance & custody</summary>
                    <p>
                      {stone.origin} · {stone.cut} cut
                      <br />
                      Sample report logged · {stone.report}
                      <br />
                      Insured intake · Geneva freeport
                      <br />
                      Series 01 · {state || "Sealed in vault"}
                    </p>
                  </details>
                  <div className="between value">
                    Appraised value <h3>{money(stone.value)}</h3>
                  </div>
                  <p className="note">{sample}</p>
                  {state === "Vaulted" ? (
                    <>
                      <div className="actions">
                        <button className="gold" onClick={() => visit(2)}>
                          <LockKeyhole />
                          Vault & Keep
                        </button>
                        <button
                          className="outline"
                          onClick={() => show("sell")}
                        >
                          Buyback · 85%
                        </button>
                      </div>
                      <button className="link" onClick={() => show("ship")}>
                        <Truck />
                        Request insured delivery
                      </button>
                    </>
                  ) : !state && !demo ? (
                    <button className="gold" onClick={() => open()}>
                      Open a Pack <ArrowRight />
                    </button>
                  ) : (
                    <p>
                      {demo ? "Preview only · No stone transferred" : state}
                    </p>
                  )}
                  {(state || demo) && (
                    <button className="link" onClick={() => show("share")}>
                      <Share2 />
                      Share pull
                    </button>
                  )}
                  <button className="link" onClick={() => open(!demo)}>
                    {demo ? "Open a Pack" : "Preview Grail"}
                  </button>
                  {state && (
                    <button className="link" onClick={() => open()}>
                      Rip another <ArrowRight />
                    </button>
                  )}
                </div>
              </div>
            ) : modal === "share" ? (
              <Share stone={stone} back={() => show("details")} />
            ) : (
              <>
                <small>Velorne &nbsp; / &nbsp; Demo account</small>
                {modal === "empty" ? (
                  <>
                    <h2>Series closed</h2>
                    <p>
                      All 100 stones have been drawn. Your full history is in My
                      Vault.
                    </p>
                    <button className="gold" onClick={() => visit(2)}>
                      My Vault
                    </button>
                  </>
                ) : modal === "wallet" ? (
                  <>
                    <h2>{money(balance)}</h2>
                    <p>Available sample balance</p>
                    {balance < 5000 && (
                      <button
                        className="gold"
                        onClick={() => record(25000, "Demo credit · +$25,000")}
                      >
                        Add $25,000 demo credit
                      </button>
                    )}
                    {activity.map((l, i) => (
                      <p key={i}>{l}</p>
                    ))}
                    <button className="outline" onClick={() => visit(2)}>
                      My Vault <ArrowRight />
                    </button>
                  </>
                ) : modal === "sell" ? (
                  <>
                    <h2>Instant buyback</h2>
                    <p>
                      {stone.name} · {stone.id}
                    </p>
                    <p>{money(stone.value)} appraisal × 85% floor</p>
                    <h3>Net payout {money(stone.offer)}</h3>
                    <button
                      className="gold"
                      onClick={() => {
                        mark("Sold");
                        record(
                          stone.offer,
                          "Buyback " + stone.id + " · +" + money(stone.offer),
                        );
                        confirm(
                          money(stone.offer) +
                            " credited to your demo balance.",
                        );
                      }}
                    >
                      Confirm sale
                    </button>
                  </>
                ) : modal === "ship" ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      mark("Dispatch requested");
                      confirm(
                        "Insured dispatch requested for " +
                          stone.id +
                          ". Track its status in My Vault.",
                      );
                    }}
                  >
                    <h2>Insured delivery</h2>
                    <p>
                      {stone.name} · {stone.id}
                    </p>
                    <label>
                      Sample recipient
                      <input required defaultValue="A. Vale" />
                    </label>
                    <label>
                      Sample destination
                      <input
                        required
                        defaultValue="12 Rue du Lac, Geneva, Switzerland"
                      />
                    </label>
                    <p>Simulated dispatch only. Use fictional details.</p>
                    <button className="gold">Confirm request</button>
                  </form>
                ) : (
                  <>
                    <h2>
                      <Check /> Confirmed
                    </h2>
                    <p>{message}</p>
                    <button className="gold" onClick={() => visit(2)}>
                      My Vault <ArrowRight />
                    </button>
                  </>
                )}
                <p className="note">{sample}</p>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
