import { useEffect, useRef, useState } from "react";
export const img = (id: string) => "./assets/" + id + ".webp";
export function Mark() {
  return (
    <svg
      viewBox="0 0 60 56"
      width="44"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
    >
      <path d="M3 18 16 5H44L57 18 30 51Z M3 18H57M16 5L30 51 44 5M11 18 30 39 49 18 30 5Z M21 18 30 5 39 18" />
    </svg>
  );
}
function Engraving() {
  return (
    <svg className="etch" viewBox="0 0 320 460">
      <defs>
        <linearGradient id="foil" x2="1" y2=".3">
          <stop stopColor="#865020" />
          <stop offset=".27" stopColor="#ffe6ad" />
          <stop offset=".53" stopColor="#af7239" />
          <stop offset=".84" stopColor="#ffdb95" />
          <stop offset="1" stopColor="#885228" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="url(#foil)">
        <path d="M22 43H298V417H22Z M26 47H294V413H26Z M31 70 49 52H271L289 70V390L271 408H49L31 390Z" />
        {[0, 1, 2, 3].map((n) => (
          <g
            key={n}
            transform={
              "translate(" +
              (n % 2 ? 320 : 0) +
              " " +
              (n > 1 ? 460 : 0) +
              ") scale(" +
              (n % 2 ? -1 : 1) +
              " " +
              (n > 1 ? -1 : 1) +
              ")"
            }
          >
            <path d="M22 93 72 43M31 94 73 52M38 59H58V79H38Z M42 70 49 63 56 70 49 77Z" />
          </g>
        ))}
        <g transform="translate(160 240)">
          {Array.from({ length: 160 }, (_, i) => (
            <path
              key={i}
              transform={"rotate(" + i * 2.25 + ")"}
              strokeWidth={i % 5 ? 0.55 : 1.45}
              opacity={i % 5 ? 0.6 : 1}
              d={
                "M0 -60L.1 -" +
                (i % 5 ? 87 + 18 * Math.cos(i * 1.49) ** 2 : 119)
              }
            />
          ))}
          {Array.from({ length: 36 }, (_, i) => (
            <ellipse
              key={i}
              rx="78"
              ry="94"
              strokeWidth=".45"
              transform={"rotate(" + i * 5 + ")"}
            />
          ))}
          <circle r="80" />
          <circle r="83" />
          <circle r="109" strokeDasharray="1 4" />
        </g>
      </g>
    </svg>
  );
}
export function Pack() {
  return (
    <div className="package">
      {["body", "strip"].map((k) => (
        <div key={k} className={"foil " + k}>
          <Engraving />
          <div className="stamp">
            <Mark />
            VELORNE
          </div>
          <img draggable="false" src={img("ruby")} />
          <div className="serial">
            GENEVA RESERVE<small>◆ &nbsp; SERIES N° 01 &nbsp; ◆</small>
          </div>
        </div>
      ))}
      <span className="glint" />
      <span className="seam" />
    </div>
  );
}
export function Ritual({
  grail,
  stone,
  finish,
  preview,
}: {
  grail: boolean;
  preview: boolean;
  stone: string;
  finish: () => void;
}) {
  const [pct, set] = useState(0),
    timer = useRef(0),
    done = useRef(false);
  function stop() {
    cancelAnimationFrame(timer.current);
    if (!done.current) set(0);
  }
  useEffect(() => () => cancelAnimationFrame(timer.current), []);
  function start() {
    if (done.current) return;
    stop();
    const t = performance.now();
    function tick() {
      const p = Math.min(1, (performance.now() - t) / 1350);
      set(p);
      if (p < 1) timer.current = requestAnimationFrame(tick);
      else done.current = true;
    }
    tick();
  }
  return (
    <div
      className={
        "ritual " + (grail ? "grail " : "") + (pct === 1 ? "burst" : "")
      }
      style={{ "--p": pct } as React.CSSProperties}
    >
      <div className="aura" />
      <div className="beams" />
      <div className="halo" />
      <Pack />
      <div className="revealLabel">
        {grail ? "Grail" : "Geneva Reserve"} · Series 01
      </div>
      <img className="prize" src={img(stone)} onAnimationEnd={finish} />
      <div className="prompt">
        <button
          className="gold"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            start();
          }}
          onPointerUp={stop}
          onPointerCancel={stop}
          onKeyDown={(e) => {
            if (!e.repeat && [" ", "Enter"].includes(e.key)) start();
          }}
          onKeyUp={stop}
          onBlur={stop}
        >
          <b style={{ width: pct * 100 + "%" }} />
          {pct ? "Breaking the seal…" : "Hold to unseal"}
        </button>
        <p>
          {preview
            ? "Grail preview · No balance change"
            : "One sealed stone · $5,000 sample debit"}
        </p>
      </div>
    </div>
  );
}
