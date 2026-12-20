import { useEffect, useRef, useState } from "react";
import { img } from "./art";
import { money, Stone } from "./data";
import { Download, Check } from "lucide-react";
export function Share({ stone: s, back }: { stone: Stone; back: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = canvas.current!,
      ctx = c.getContext("2d")!,
      im = new Image();
    im.onload = () => {
      const gradient = ctx.createRadialGradient(540, 800, 0, 540, 800, 1000);
      gradient.addColorStop(0, "#702639");
      gradient.addColorStop(1, "#130c0e");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 1080, 1920);
      ctx.strokeStyle = "#c9a26b";
      ctx.lineWidth = 2;
      ctx.strokeRect(48, 48, 984, 1824);
      ctx.strokeRect(58, 58, 964, 1804);
      ctx.textAlign = "center";
      function line(t: string, y: number, size: number) {
        ctx.font = size + 'px "Cormorant Garamond",serif';
        ctx.fillStyle = "#f7dbac";
        ctx.fillText(t, 540, y, 930);
      }
      line("V E L O R N E", 222, 63);
      line("GENEVA RESERVE   /   01", 315, 34);
      ctx.drawImage(im, 140, 390, 800, 800);
      line("◆    " + s.tier.toUpperCase() + "    ◆", 1280, 43);
      line(s.name, 1420, 100);
      line(s.ct + " ct    ·    " + s.origin, 1510, 48);
      line(s.id, 1660, 36);
      line("ILLUSTRATIVE SAMPLE PULL", 1790, 28);
    };
    im.src = img(s.art);
  }, [s]);
  return (
    <div className="social">
      <canvas ref={canvas} width="1080" height="1920" />
      <button
        className="gold"
        onClick={() => {
          const a = document.createElement("a");
          a.download = "Velorne-" + s.id + ".png";
          a.href = canvas.current!.toDataURL();
          a.click();
        }}
      >
        <Download />
        Download pull card
      </button>
      <button className="link" onClick={back}>
        Return to dossier
      </button>
    </div>
  );
}
export function Syndicate({
  balance,
  record,
}: {
  balance: number;
  record: (amount: number, line: string) => void;
}) {
  const [lp, tab] = useState(false),
    [ct, weigh] = useState(2),
    [kind, set] = useState(0),
    [amount, fund] = useState(10000),
    [stage, next] = useState(0),
    [ref, id] = useState("");
  const estimate = Math.round(ct * [3600, 2400, 1800, 1000][kind]),
    low = estimate * 0.9,
    high = estimate * 1.1;
  return (
    <main className="section wrap">
      <small>Velorne &nbsp; / &nbsp; Capital & custody</small>
      <h2>Vault Syndicate</h2>
      <div className="filters">
        {["Deposit a Stone", "Provide Liquidity"].map((t, i) => (
          <button
            className={+lp === i ? "selected" : ""}
            key={i}
            onClick={() => {
              tab(!!i);
              next(0);
            }}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="desk">
        <div>
          <h3>{lp ? "Back the buyback floor" : "Submit a certified stone"}</h3>
          <p>
            {lp
              ? "Pool capital to purchase stones at 85% of appraisal when collectors sell. Your share covers the same proportion of each purchase."
              : "Offer a stone for the next 100-stone series. After report verification and insured intake in Geneva, you can accept a final offer."}
          </p>
          <p>
            {lp
              ? "Capital stays committed until the series closes and acquired stones are resold. Resale losses are possible. No return is guaranteed."
              : "A 5% placement fee applies only after acceptance. The estimate uses variety and weight. Final pricing depends on inspection."}
          </p>
          <p className="note">
            Illustrative sample values, terms and lab data. No real funds or
            documents required.
          </p>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (stage === 1) {
              record(
                lp ? -amount : 0,
                lp
                  ? "Liquidity commitment · −" + money(amount)
                  : "Stone submitted · " + ref,
              );
            }
            next(stage + 1);
          }}
        >
          {stage === 2 ? (
            <>
              <h3>
                <Check /> {lp ? "Capital committed" : "Submission received"}
              </h3>
              <p>
                {lp
                  ? money(amount) + " reserved for Geneva Reserve."
                  : ref + " queued for mock verification."}{" "}
                View your demo account for the record.
              </p>
              <button className="outline" type="button" onClick={() => next(0)}>
                Start again
              </button>
            </>
          ) : (
            <>
              {lp ? (
                <>
                  <label>
                    Sample contribution in USD
                    <input
                      type="number"
                      min="100"
                      max={Math.min(balance, 467500)}
                      required
                      value={amount || ""}
                      disabled={!!stage}
                      onChange={(e) => fund(+e.target.value)}
                    />
                  </label>
                  <p>Available {money(balance)}</p>
                  <p>Full series reserve &nbsp; {money(467500)}</p>
                  <h3>{((100 * amount) / 467500).toFixed(2)}% pool share</h3>
                  <p>
                    Your share of a $2,975 buyback is{" "}
                    {money((amount * 2975) / 467500)}.
                  </p>
                  {stage === 1 && (
                    <p>Confirm the debit from your demo balance.</p>
                  )}
                </>
              ) : stage === 0 ? (
                <>
                  <label>
                    Variety
                    <select value={kind} onChange={(e) => set(+e.target.value)}>
                      {["Ruby", "Sapphire", "Emerald", "Spinel"].map((n, i) => (
                        <option value={i} key={n}>
                          {n}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Weight in carats
                    <input
                      required
                      type="number"
                      step=".01"
                      min=".01"
                      max="100"
                      value={ct || ""}
                      onChange={(e) => weigh(+e.target.value)}
                    />
                  </label>
                  <label>
                    Sample lab & report reference
                    <input
                      required
                      value={ref}
                      onChange={(e) => id(e.target.value)}
                      placeholder="SSEF · DEMO-108"
                    />
                  </label>
                </>
              ) : (
                <>
                  <p>
                    {ref} · {ct} ct
                  </p>
                  <small>Sample appraisal</small>
                  <h3>
                    {money(low)} – {money(high)}
                  </h3>
                  <p>
                    Placement fee {money(low * 0.05)} – {money(high * 0.05)}
                  </p>
                  <p>
                    Net payout {money(low * 0.95)} – {money(high * 0.95)}
                  </p>
                </>
              )}
              <button className="gold">
                {stage
                  ? lp
                    ? "Confirm commitment"
                    : "Submit for review"
                  : lp
                    ? "Review terms"
                    : "Preview appraisal"}
              </button>
              {stage === 1 && (
                <button type="button" className="link" onClick={() => next(0)}>
                  Edit details
                </button>
              )}
            </>
          )}
        </form>
      </div>
    </main>
  );
}
