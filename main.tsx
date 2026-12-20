import React, { useState, useRef, useEffect } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";

const tiers = ["Collector", "Fine", "Exceptional", "Grail"];
const values = [3500, 7500, 20000, 77500],
  counts = [80, 15, 4, 1];
const gems = [
  [
    "Aquamarine",
    "Beryl",
    "Brazil",
    "Santa Maria blue",
    "3.21",
    "Round brilliant",
    "9.6 × 9.5 × 6.3",
    "Heated",
    "Eye clean",
  ],
  [
    "Colombian Emerald",
    "Beryl",
    "Colombia",
    "Vivid green",
    "1.86",
    "Step cut",
    "8.2 × 6.1 × 4.7",
    "Minor oil",
    "Slightly included",
  ],
  [
    "Burmese Ruby",
    "Corundum",
    "Myanmar",
    "Pigeon blood red",
    "2.03",
    "Oval brilliant",
    "8.1 × 6.4 × 4.9",
    "No heat",
    "Eye clean",
  ],
  [
    "Kashmir Sapphire",
    "Corundum",
    "Kashmir",
    "Cornflower blue",
    "4.72",
    "Cushion",
    "10.1 × 9.2 × 6.0",
    "No heat",
    "Eye clean",
  ],
];
const money = (x: number) =>
  "$" + x.toLocaleString("en-US", { maximumFractionDigits: 2 });
const pad = (i: number) => String(i).padStart(3, "0");
const asset = (f: string) => "./assets/" + f;
for (const name of ["case", "slate"]) {
  const url = new URL(asset(name + ".webp"), document.baseURI);
  document.documentElement.style.setProperty(
    "--" + name,
    'url("' + url.href + '")',
  );
}
const image = (i: number) => asset("gem" + i + ".png");
const paths = {
  logo: "M2 8 6 3H18L22 8 12 21Z M2 8H22M6 3 12 21 18 3M7.7 8 12 3 16.3 8",
  arrow: "M3 12H21M15 6 21 12 15 18",
  up: "M5 19 19 5M6 5H19V18",
  close: "M5 5 19 19M19 5 5 19",
  menu: "M2 8H22M2 16H22",
  wallet:
    "M20 8V6H5Q2 6 2 9V18Q2 20 5 20H21V8H5Q1 8 3 5L17 2V6 M21 12H16V16H21",
  shield: "M12 2 21 6V11Q21 18 12 22Q3 18 3 11V6Z M8 12 11 15 16 9",
  lock: "M5 10H19V21H5ZM8 10V7A4 4 0 0 1 16 7V10M12 14V17",
  list: "M3 6H5M9 6H21M3 12H5M9 12H21M3 18H5M9 18H21",
  star: "M12 1Q13 11 22 12Q13 13 12 23Q11 13 2 12Q11 11 12 1ZM20 1V7M17 4H23",
  zoom: "M16 16 22 22M18 10A8 8 0 1 1 2 10 8 8 0 1 1 18 10M6 10H14M10 6V14",
  share: "M5 10V21H19V10M12 15V2M7 7 12 2 17 7",
  doc: "M5 2H14L19 7V22H5ZM14 2V7H19M9 12H15M9 16H15",
  check: "M3 12 9 18 21 5",
  reset: "M3 4V10H9M3 10A9 9 0 1 1 4 17",
};
function I({ n, size = 18 }: { n: keyof typeof paths; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.45"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={paths[n]} />
    </svg>
  );
}
function Brand() {
  return (
    <span className="brand">
      <I n="logo" size={42} />
      <span>
        VALCÈRE<small>GENÈVE</small>
      </span>
    </span>
  );
}
function Pack({ split = false }: { split?: boolean }) {
  return (
    <div className={"pack " + (split ? "split" : "")}>
      <div className="edge" />
      <div className="half" />
      <div className="half right" />
      <div className="glint" />
    </div>
  );
}
const sample = (
  <small className="sample">Illustrative sample data · All values in USD</small>
);
type Pull = { i: number; id: number; status: string };
const initial = {
  items: [] as Pull[],
  balance: 25000,
  receipts: [] as string[],
};
function Rows({ rows }: { rows: (string | number)[][] }) {
  return (
    <div className="rows">
      {rows.map(([a, b]) => (
        <div key={a}>
          <span>{a}</span>
          <strong>{b}</strong>
        </div>
      ))}
    </div>
  );
}
function App() {
  const [data, save] = useState<typeof initial>(() => {
    try {
      return JSON.parse(localStorage.valcere || "null") || initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.valcere = JSON.stringify(data);
    } catch {
      /* Sandboxed previews can still use in-memory state. */
    }
  }, [data]);
  const [panel, set] = useState(""),
    [current, pick] = useState<Pull>({ i: 0, id: 0, status: "" }),
    [msg, tell] = useState(""),
    [menu, toggle] = useState(false);
  const { i, id, status } = current,
    g = gems[i],
    v = values[i],
    serial = "GV–01–" + pad(id),
    net = v * 0.85,
    preview = status === "Preview";
  const remaining = counts.map(
    (n, k) => n - data.items.filter((a) => a.i === k).length,
  );
  const total = 100 - data.items.length;
  const close = () => set("");
  const open = (p: string) => {
    toggle(false);
    set(p);
  };
  function start(demo = false, tier = 3) {
    let r = Math.floor(Math.random() * total),
      k = remaining.findIndex((a) => (r -= a) < 0);
    if (!demo && (!total || data.balance < 5000)) {
      open("balance");
      return;
    }
    pick({
      i: demo ? tier : k,
      id: demo ? 0 : 101 - total,
      status: demo ? "Preview" : "Revealed",
    });
    open("seal");
  }
  function reveal() {
    if (!preview)
      save({
        ...data,
        balance: data.balance - 5000,
        items: [current, ...data.items],
      });
    set("reveal");
  }
  function finish(next: string, message: string) {
    const updated = { ...current, status: next };
    save({
      ...data,
      balance: data.balance + (next === "Sold" ? net : 0),
      items: data.items.map((a) => (a.id === id ? updated : a)),
    });
    pick(updated);
    tell(message);
    set("done");
  }
  function confirmReceipt(message: string) {
    save({ ...data, receipts: [message, ...data.receipts] });
    tell(message);
    set("done");
  }
  useEffect(() => {
    if (!panel) return;
    document.body.style.overflow = "hidden";
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("keydown", key);
      document.body.style.overflow = "";
    };
  }, [panel]);
  const back = (
    <button className="text" onClick={() => set("result")}>
      Return to stone
    </button>
  );
  const nav = [
    "Vault Series",
    "My Vault",
    "Deposit a Stone",
    "Provide Liquidity",
  ];
  const inspect = (k: number) => {
    pick({ i: k, id: 0, status: "Specimen" });
    open("tier");
  };
  return (
    <>
      <header inert={!!panel}>
        <div className="wrap bar">
          <button onClick={() => open("")}>
            <Brand />
          </button>
          <nav className={menu ? "shown" : ""}>
            {nav.map((a, k) => (
              <button
                key={a}
                onClick={() => open(["", "vault", "deposit", "liquidity"][k])}
              >
                {a}
              </button>
            ))}
          </nav>
          <div className="account">
            <button className="wallet" onClick={() => open("balance")}>
              <I n="wallet" />
              <span>
                {money(data.balance)}
                <small>Sample balance</small>
              </span>
            </button>
            <button
              className="avatar"
              aria-label="Account activity"
              onClick={() => open("balance")}
            >
              AM
            </button>
            <button
              className="menu"
              aria-label="Navigation"
              onClick={() => toggle(!menu)}
            >
              <I n={menu ? "close" : "menu"} size={24} />
            </button>
          </div>
        </div>
      </header>
      <main inert={!!panel} onClick={() => toggle(false)}>
        <section className="hero">
          <div className="wrap layout">
            <div className="art">
              <button
                className="display"
                onPointerMove={(e) => {
                  const b = e.currentTarget.getBoundingClientRect();
                  e.currentTarget.style.setProperty(
                    "--tilt",
                    ((e.clientX - b.left) / b.width) * 14 - 7 + "deg",
                  );
                }}
                aria-label="Select Geneva Reserve pack"
                onClick={() => start()}
              >
                <Pack />
              </button>
            </div>
            <div className="intro">
              <div className="eyebrow">Vault Series &nbsp; N° 01</div>
              <h1>
                Geneva <em>Reserve</em>
              </h1>
              <p>
                One of 100 natural gemstones, individually certified and held in
                our insured Geneva vault.
              </p>
              <div className="metrics">
                {[
                  [total + " / 100", "Packs left"],
                  ["$5,500", "Avg. appraisal"],
                  ["85%", "Instant buyback"],
                ].map(([a, b]) => (
                  <div key={b}>
                    <strong>{a}</strong>
                    <small>{b}</small>
                  </div>
                ))}
              </div>
              <div className="actions">
                <button className="gold" onClick={() => start()}>
                  Open Pack <b /> $5,000 <I n="arrow" size={21} />
                </button>
                <button className="text" onClick={() => start(true)}>
                  <I n="star" />
                  Preview Grail
                </button>
              </div>
              {sample}
            </div>
          </div>
        </section>
        <section className="wrap lineup">
          <div className="sectionTitle">
            <h2>Inside the Series</h2>
            <button className="text" onClick={() => open("odds")}>
              <I n="list" />
              Series odds
            </button>
          </div>
          <div className="cards">
            {tiers.map((t, k) => (
              <button
                key={t}
                onClick={() => inspect(k)}
                className={"card t" + k}
              >
                <img src={image(k)} alt={gems[k][0]} />
                <div>
                  <small>{t}</small>
                  <strong>{money(values[k])}</strong>
                  <span>
                    {counts[k]} {k === 3 ? "stone" : "stones"} · {counts[k]}%
                  </span>
                </div>
                <I n="up" size={16} />
              </button>
            ))}
          </div>
          <div className="fine">
            <span>
              <I n="shield" size={16} /> Insured Swiss custody
            </span>
            <span>Illustrative sample appraisals & opening odds</span>
          </div>
        </section>
      </main>
      {panel && (
        <div
          className="overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) close();
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label={panel}
            className={"modal " + panel}
            key={panel}
          >
            <button
              className="close"
              autoFocus
              aria-label="Close"
              onClick={close}
            >
              <I n="close" size={22} />
            </button>
            {panel === "seal" ? (
              <Seal
                demo={preview}
                onOpen={reveal}
                serial={preview ? tiers[i] : serial}
              />
            ) : panel === "reveal" || panel === "result" || panel === "tier" ? (
              <>
                <small>
                  {status === "Specimen"
                    ? "Specimen"
                    : preview
                      ? "Preview"
                      : serial}{" "}
                  &nbsp; / &nbsp; {tiers[i]} tier
                </small>
                <Loupe i={i} animate={panel === "reveal"} />
                <div className={panel === "reveal" ? "arrival" : ""}>
                  <h2>{g[0]}</h2>
                  <p>
                    {g[4]} ct · {g[5]} · {g[2]}
                  </p>
                  <h3>
                    {money(v)} <span>sample appraisal</span>
                  </h3>
                  <div className="actions center">
                    <button className="text" onClick={() => set("report")}>
                      <I n="doc" />
                      Lab dossier
                    </button>
                    {status !== "Specimen" && (
                      <button className="text" onClick={() => set("share")}>
                        <I n="share" />
                        Share pull
                      </button>
                    )}
                  </div>
                  {status === "Specimen" ? (
                    <button className="gold" onClick={() => start(true, i)}>
                      Preview {tiers[i]}
                    </button>
                  ) : (
                    <>
                      {preview ? (
                        <p>Preview only · Balance unchanged</p>
                      ) : ["Revealed", "Vaulted"].includes(status) ? (
                        <>
                          {status === "Revealed" && (
                            <button
                              className="gold"
                              onClick={() =>
                                finish(
                                  "Vaulted",
                                  g[0] + " is now in your private vault.",
                                )
                              }
                            >
                              Vault & Keep
                            </button>
                          )}
                          <button
                            className="outline"
                            onClick={() => set("sale")}
                          >
                            Instant buyback · {money(net)}
                          </button>
                          <button
                            className="outline"
                            onClick={() => set("delivery")}
                          >
                            Request insured delivery
                          </button>
                        </>
                      ) : (
                        <p>{status}</p>
                      )}
                      <button className="text" onClick={() => start()}>
                        <I n="reset" />
                        Rip another · $5,000
                      </button>
                    </>
                  )}
                  {sample}
                </div>
              </>
            ) : panel === "report" ? (
              <>
                <Brand />
                <h2>Gemological Dossier</h2>
                <small>Illustrative sample · Fictional lab report</small>
                <Rows
                  rows={[
                    ["Report ID", "SAMPLE–26–" + i + pad(id)],
                    ["Vault serial", id ? serial : "Preview only"],
                    ["Species", g[1]],
                    ["Variety", g[0]],
                    ["Origin", g[2]],
                    ["Weight", g[4] + " ct"],
                    ["Color grade", g[3]],
                    ["Clarity", g[8]],
                    ["Treatment", g[7]],
                    ["Cut", g[5]],
                    ["Dimensions", g[6] + " mm"],
                    ["Sample appraisal", money(v)],
                  ]}
                />
                {back}
              </>
            ) : panel === "share" ? (
              <Share pull={current} back={back} />
            ) : panel === "sale" ? (
              <>
                <small>Illustrative sample offer</small>
                <h2>Instant Buyback</h2>
                <Rows
                  rows={[
                    ["Appraisal", money(v)],
                    ["Less 15%", money(-v * 0.15)],
                    ["Net payout · 85%", money(net)],
                    ["New balance", money(data.balance + net)],
                  ]}
                />
                <button
                  className="gold"
                  onClick={() =>
                    finish(
                      "Sold",
                      money(net) + " credited to your sample balance.",
                    )
                  }
                >
                  Confirm mock sale
                </button>
                {back}
              </>
            ) : panel === "delivery" ? (
              <>
                <small>Simulated dispatch</small>
                <h2>Insured Delivery</h2>
                <p>
                  {g[0]} · {serial}
                </p>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    finish(
                      "Delivery requested",
                      "Insured dispatch requested for " +
                        serial +
                        ". No physical shipment will be made.",
                    );
                  }}
                >
                  <label>
                    Sample recipient
                    <input required defaultValue="Alex Morgan" />
                  </label>
                  <label>
                    Sample address
                    <input
                      required
                      defaultValue="12 Rue Exemple, 1204 Geneva, CH"
                    />
                  </label>
                  <button className="gold">Confirm mock request</button>
                </form>
                {back}
              </>
            ) : panel === "odds" ? (
              <>
                <small>Illustrative sample data</small>
                <h2>Series Odds</h2>
                <p>
                  Each opening removes one stone from the vault. All previews
                  are separate.
                </p>
                <Rows
                  rows={tiers.map((t, k) => [
                    t + " · " + counts[k] + "% initially",
                    remaining[k] +
                      " left / " +
                      (total ? +((100 * remaining[k]) / total).toFixed(2) : 0) +
                      "% now",
                  ])}
                />
                <p>Initial average appraisal · $5,500</p>
                <button className="gold" onClick={close}>
                  Return to series
                </button>
              </>
            ) : panel === "vault" ? (
              <>
                <small>Private collection</small>
                <h2>My Vault</h2>
                {!data.items.length ? (
                  <p>Your revealed stones will appear here.</p>
                ) : (
                  data.items.map((a) => (
                    <button
                      key={a.id}
                      className="item"
                      onClick={() => {
                        pick(a);
                        set("result");
                      }}
                    >
                      <img src={image(a.i)} />
                      <span>
                        {gems[a.i][0]}
                        <small>
                          GV–01–{pad(a.id)} · {a.status}
                        </small>
                      </span>
                      <I n="up" />
                    </button>
                  ))
                )}
                <button className="gold" onClick={() => start()}>
                  Open Pack · $5,000
                </button>
                {sample}
              </>
            ) : panel === "balance" ? (
              <>
                <small>Alex Morgan · Sample balance</small>
                <h2>{money(data.balance)}</h2>
                <Rows
                  rows={[
                    ["Packs opened", 100 - total],
                    [
                      "Buyback credits",
                      money(data.balance - 25000 + (100 - total) * 5000),
                    ],
                  ]}
                />
                {data.receipts.map((r, k) => (
                  <p key={k}>{r}</p>
                ))}
                {!total ? (
                  <p>Series complete. Reset to play again.</p>
                ) : data.balance < 5000 ? (
                  <p>Insufficient balance. Sell a stone or reset the demo.</p>
                ) : null}
                <button className="outline" onClick={() => set("reset")}>
                  Reset demo
                </button>
                {sample}
              </>
            ) : panel === "reset" ? (
              <>
                <h2>Reset demo?</h2>
                <p>
                  This clears your collection and activity and restores the full
                  deck and sample balance.
                </p>
                <button
                  className="gold"
                  onClick={() => {
                    save(initial);
                    close();
                  }}
                >
                  Confirm reset
                </button>
              </>
            ) : panel === "done" ? (
              <>
                <I n="check" size={40} />
                <h2>Confirmed</h2>
                <p>{msg}</p>
                {sample}
                <button className="gold" onClick={() => open("vault")}>
                  My Vault
                </button>
                <button className="text" onClick={close}>
                  Return to series
                </button>
              </>
            ) : (
              <Participate
                deposit={panel === "deposit"}
                confirm={confirmReceipt}
              />
            )}
          </section>
        </div>
      )}
    </>
  );
}
function Seal({
  demo,
  onOpen,
  serial,
}: {
  demo: boolean;
  onOpen: () => void;
  serial: string;
}) {
  const [pct, update] = useState(0),
    timer = useRef(0),
    done = useRef(false);
  function hold() {
    if (timer.current || done.current) return;
    let begin = performance.now();
    timer.current = window.setInterval(() => {
      const p = Math.min((performance.now() - begin) / 14, 100);
      update(p);
      if (p === 100) {
        done.current = true;
        clearInterval(timer.current);
        timer.current = window.setTimeout(onOpen, 630);
      }
    }, 16);
  }
  function release() {
    if (!done.current) {
      clearInterval(timer.current);
      timer.current = 0;
      update(0);
    }
  }
  useEffect(() => () => clearInterval(timer.current), []);
  return (
    <>
      <small>
        {demo ? "Preview · " + serial + " tier" : serial + " · Sealed"}
      </small>
      <h2>Geneva Reserve</h2>
      <button
        className="hold"
        onContextMenu={(e) => e.preventDefault()}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          hold();
        }}
        onPointerCancel={release}
        onPointerUp={release}
        onKeyDown={(e) => {
          if ([" ", "Enter"].includes(e.key)) hold();
        }}
        onBlur={release}
        onKeyUp={release}
      >
        <div className="stage">
          <Pack split={pct === 100} />
          <div
            className="ring"
            style={{
              background: "conic-gradient(#ffecad " + pct + "%,#ffffff22 0)",
            }}
          />
        </div>
        <span>
          <I n="lock" />{" "}
          {pct === 100
            ? "Seal released"
            : pct
              ? "Unsealing · " + Math.round(pct) + "%"
              : "Hold to unseal"}
        </span>
      </button>
      <p>
        {demo
          ? "Preview only · No charge"
          : "$5,000 · Illustrative sample price"}
      </p>
    </>
  );
}
function Loupe({ i, animate }: { i: number; animate: boolean }) {
  const [zoom, show] = useState(false);
  return (
    <button
      aria-label="Toggle inspection loupe"
      aria-pressed={zoom}
      className={
        "loupe t" + i + (zoom ? " zoom" : "") + (animate ? " debut" : "")
      }
      onClick={() => show(!zoom)}
      onPointerMove={(e) => {
        const b = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty(
          "--origin",
          ((e.clientX - b.left) / b.width) * 100 +
            "% " +
            ((e.clientY - b.top) / b.height) * 100 +
            "%",
        );
      }}
    >
      <div className="rays" />
      <div className="dial" />
      <img src={image(i)} alt={gems[i][0]} />
      <span>
        <I n="zoom" /> {zoom ? "Exit" : "Loupe"}
      </span>
    </button>
  );
}
function Share({ pull, back }: { pull: Pull; back: React.ReactNode }) {
  const ref = useRef<HTMLCanvasElement>(null),
    [ready, enable] = useState(false);
  const { i, id, status } = pull;
  useEffect(() => {
    const c = ref.current!,
      ctx = c.getContext("2d")!,
      im = new Image();
    im.onload = async () => {
      await document.fonts.ready;
      const bg = ctx.createRadialGradient(450, 550, 0, 450, 540, 800);
      bg.addColorStop(0, "#254464");
      bg.addColorStop(1, "#070f18");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 900, 1400);
      ctx.strokeStyle = "#cfac69";
      ctx.lineWidth = 2;
      ctx.strokeRect(34, 34, 832, 1332);
      ctx.drawImage(im, 120, 214, 660, 660);
      function line(text: string, y: number, size: number, serif = false) {
        ctx.font = size + "px " + (serif ? "Maison" : "Sans");
        ctx.fillStyle = serif ? "#fffaf1" : "#e8cc97";
        ctx.textAlign = "center";
        ctx.fillText(text, 450, y, 800);
      }
      line("V A L C È R E", 140, 54, true);
      line("G E N E V A    R E S E R V E", 202, 22);
      line(tiers[i].toUpperCase() + "   /   " + gems[i][4] + " CT", 937, 31);
      line(gems[i][0], 1033, 80, true);
      line(money(values[i]), 1140, 66, true);
      line("Illustrative sample appraisal", 1190, 27);
      line(
        status === "Preview"
          ? tiers[i].toUpperCase() + " PREVIEW"
          : "GV–01–" + pad(id),
        1291,
        24,
      );
      enable(true);
    };
    im.src = image(i);
  }, []);
  return (
    <>
      <canvas width="900" height="1400" ref={ref} />
      <button
        className="gold"
        disabled={!ready}
        onClick={() => {
          let a = document.createElement("a");
          a.href = ref.current!.toDataURL();
          a.download = "Valcere-" + pad(id) + ".png";
          a.click();
        }}
      >
        Download pull card
      </button>
      {back}
    </>
  );
}
function Participate({
  deposit,
  confirm,
}: {
  deposit: boolean;
  confirm: (message: string) => void;
}) {
  const [amount, change] = useState(deposit ? 2 : 10000),
    [kind, choose] = useState(1),
    [review, view] = useState(false);
  let estimate = Math.round((amount * values[kind]) / Number(gems[kind][4]));
  return (
    <>
      <small>Geneva Reserve · Partner desk</small>
      <h2>{deposit ? "Deposit a Stone" : "Provide Liquidity"}</h2>
      {sample}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!review) view(true);
          else
            confirm(
              deposit
                ? amount +
                    " ct " +
                    gems[kind][0] +
                    " submitted for simulated appraisal."
                : money(amount) +
                    " mock commitment recorded for Geneva Reserve.",
            );
        }}
      >
        <fieldset disabled={review}>
          {deposit ? (
            <>
              <label>
                Stone variety
                <select value={kind} onChange={(e) => choose(+e.target.value)}>
                  {gems.map((a, k) => (
                    <option key={k} value={k}>
                      {a[0]}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Carat weight
                <input
                  required
                  type="number"
                  min=".1"
                  max="50"
                  step=".01"
                  defaultValue={amount}
                  onChange={(e) => change(+e.target.value)}
                />
              </label>
              <label>
                Lab and sample report ID
                <input required placeholder="Example Lab · SAMPLE-224" />
              </label>
            </>
          ) : (
            <>
              <p>
                Back instant buybacks across 100 stones. Providers own a
                proportional share of repurchased stones until resale.
              </p>
              <label>
                Sample commitment (USD)
                <input
                  type="number"
                  min="1000"
                  max="467500"
                  required
                  defaultValue={amount}
                  onChange={(e) => change(+e.target.value)}
                />
              </label>
            </>
          )}
        </fieldset>
        <Rows
          rows={
            deposit
              ? [
                  [
                    "Appraisal range",
                    money(Math.round(estimate * 0.9)) +
                      " – " +
                      money(Math.round(estimate * 1.1)),
                  ],
                  ["Fee at midpoint · 5%", money(estimate * 0.05)],
                  ["Estimated payout", money(estimate * 0.95)],
                ]
              : [
                  ["Series capacity", "$467,500"],
                  ["Pool share", (amount / 4675).toFixed(2) + "%"],
                  ["Buyback level", "85% of appraisal"],
                  ["Term", "180 days"],
                  ["Fee", "5% of resale gains"],
                ]
          }
        />
        <p>
          {deposit
            ? "Estimate uses variety and weight. Final terms depend on inspection."
            : "Settlement depends on resale. Losses and delays are possible."}
        </p>
        <button className="gold">
          {review
            ? "Confirm mock submission"
            : deposit
              ? "Review deposit"
              : "Review commitment"}
        </button>
        {review && (
          <button className="text" type="button" onClick={() => view(false)}>
            Edit details
          </button>
        )}
      </form>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
