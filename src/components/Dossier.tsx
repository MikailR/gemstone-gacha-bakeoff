import { SERIES, TIERS, serialOf, usd, BUYBACK_RATE, type Stone } from '../data';
import { Mark } from './ui';

function FacetPlot({ cut }: { cut: string }) {
  const step = cut.includes('step');
  const round = cut.startsWith('Round');
  const rx = 44, ry = round ? 44 : step ? 30 : cut.startsWith('Oval') ? 35 : 39;
  if (step) {
    const oct = (s: number) => { const a = rx * s, b = ry * s, c = 9 * s; return `M${-a + c} ${-b}H${a - c}L${a} ${-b + c}V${b - c}L${a - c} ${b}H${-a + c}L${-a} ${b - c}V${-b + c}Z`; };
    return (
      <svg viewBox="-50 -50 100 100" className="plot" aria-hidden>
        {[1, 0.86, 0.72, 0.56].map((s) => <path key={s} d={oct(s)} />)}
        {[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([x, y], i) => <path key={i} d={`M${x * (rx - 4.5)} ${y * (ry - 4.5)}L${x * (rx - 4.5) * 0.56} ${y * (ry - 4.5) * 0.56}`} />)}
      </svg>
    );
  }
  const n = cut.startsWith('Cushion') ? 3.1 : 2;
  const pt = (deg: number, s: number) => {
    const t = (deg * Math.PI) / 180, c = Math.cos(t), si = Math.sin(t);
    return [Math.sign(c) * Math.abs(c) ** (2 / n) * rx * s, Math.sign(si) * Math.abs(si) ** (2 / n) * ry * s];
  };
  const ring = (s: number, k: number, off = 0) => Array.from({ length: k }, (_, i) => pt((i * 360) / k + off, s));
  const poly = (p: number[][]) => 'M' + p.map((q) => q.map((v) => v.toFixed(1)).join(' ')).join('L') + 'Z';
  const outer = ring(1, 48), table = ring(0.54, 8), mid = ring(0.8, 8, 22.5), gird = ring(1, 16, 0);
  return (
    <svg viewBox="-50 -50 100 100" className="plot" aria-hidden>
      <path d={poly(outer)} /><path d={poly(table)} />
      {table.map((t, i) => {
        const m1 = mid[i], m0 = mid[(i + 7) % 8], g = gird[i * 2], g1 = gird[(i * 2 + 1) % 16], g0 = gird[(i * 2 + 15) % 16];
        return <path key={i} d={`M${t[0]} ${t[1]}L${m1[0]} ${m1[1]}M${t[0]} ${t[1]}L${m0[0]} ${m0[1]}M${t[0]} ${t[1]}L${g[0]} ${g[1]}M${m1[0]} ${m1[1]}L${g1[0]} ${g1[1]}M${m0[0]} ${m0[1]}L${g0[0]} ${g0[1]}M${m1[0]} ${m1[1]}L${g[0]} ${g[1]}M${m0[0]} ${m0[1]}L${g[0]} ${g[1]}`} />;
      })}
    </svg>
  );
}

function Rosette() {
  const petals = Array.from({ length: 36 }, (_, i) => i * 10);
  return (
    <svg viewBox="-50 -50 100 100" className="rosette" aria-hidden>
      {petals.map((a) => <ellipse key={a} rx="44" ry="15" transform={`rotate(${a})`} />)}
      <circle r="47" /><circle r="14" />
    </svg>
  );
}

/** The mock gemmological dossier — a physical report card. Sample data throughout. */
export function Dossier({ stone, door }: { stone: Stone; door: number }) {
  const tier = TIERS[stone.tier];
  const rows: [string, string][] = [
    ['Species', `Natural ${stone.species.toLowerCase()}`],
    ['Variety', stone.variety],
    ['Weight', `${stone.carat.toFixed(2)} ct`],
    ['Shape & cut', stone.cut],
    ['Measurements', stone.dims],
    ['Colour', stone.color],
    ['Clarity', stone.clarity],
    ['Origin opinion', stone.origin],
    ['Treatment', stone.treatment],
  ];
  const bars = Array.from(stone.reportRef + serialOf(door)).map((c, i) => 1 + ((c.charCodeAt(0) * (i + 3)) % 4));
  return (
    <article className="dossier" aria-label="Gemmological dossier (illustrative sample)">
      <div className="dossier-stamp" aria-hidden>Specimen · illustrative sample</div>
      <header className="dossier-head">
        <div className="dossier-brand"><Mark s={34} /><div><b>Arvène</b><span>Coffre Privé · Genève</span></div></div>
        <div className="dossier-title">
          <h3>Dossier Gemmologique</h3>
          <p>Série {SERIES.no} · Cassette Nº {String(door).padStart(3, '0')} / {SERIES.size}</p>
        </div>
      </header>
      <div className="dossier-grid">
        <dl className="dossier-rows">
          {rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        </dl>
        <aside className="dossier-side">
          <div className="plot-box"><FacetPlot cut={stone.cut} /><span>Crown plot · schematic</span></div>
          <div className="dossier-id">
            <p><span>Vault serial</span><b>{serialOf(door)}</b></p>
            <p><span>Report reference · {stone.lab}-style format, mock</span><b>{stone.reportRef}</b></p>
            <p><span>Tier</span><b>{tier.mark} · {tier.name} — {tier.fr}</b></p>
          </div>
        </aside>
      </div>
      <p className="dossier-comment"><span>Comment</span>{stone.comment}</p>
      <div className="dossier-value">
        <div><span>Appraised value · illustrative sample</span><b>{usd(stone.value)}</b></div>
        <div><span>Instant buyback at {Math.round(BUYBACK_RATE * 100)}% · sample</span><b>{usd(stone.value * BUYBACK_RATE)}</b></div>
        <div><span>Custody</span><b>Geneva vault</b></div>
      </div>
      <footer className="dossier-foot">
        <div className="barcode" aria-hidden>{bars.map((w, i) => <i key={i} style={{ width: w }} />)}</div>
        <p>
          Illustrative prototype document. The reference above is fictitious and merely styled after the report
          formats of major laboratories. Arvène is a concept; it is not affiliated with, or endorsed by, GIA,
          Gübelin, SSEF or any other laboratory.
        </p>
        <Rosette />
      </footer>
    </article>
  );
}
