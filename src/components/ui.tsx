import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { TIERS, TIER_ORDER, type TierId } from '../data';
import { useStore, type Force } from '../store';

const P: Record<string, ReactNode> = {
  vault: <><rect x="3.5" y="4.5" width="17" height="15" rx="1.5" /><circle cx="12" cy="12" r="3.2" /><path d="M12 8.8V7M12 17v-1.8M8.8 12H7M17 12h-1.8" /></>,
  gem: <><path d="M12 3.5l7.5 6L12 20.5 4.5 9.5z" /><path d="M4.5 9.5h15M9 9.5l3-6 3 6-3 11z" /></>,
  consign: <><path d="M4 8.5l8-4 8 4-8 4z" /><path d="M4 8.5v7l8 4 8-4v-7M12 12.500v7" /></>,
  liquidity: <><path d="M12 3.5c3 3.6 5.5 6.6 5.5 9.800a5.5 5.5 0 01-11 0c0-3.2 2.5-6.2 5.5-9.800z" /><path d="M9.5 14a2.6 2.6 0 002.5 2.4" /></>,
  series: <><rect x="4" y="4" width="6.5" height="6.5" /><rect x="13.5" y="4" width="6.5" height="6.5" /><rect x="4" y="13.5" width="6.5" height="6.5" /><rect x="13.5" y="13.5" width="6.5" height="6.5" /></>,
  soundOn: <><path d="M4 9.500v5h3.500l4.5 3.500v-12L7.5 9.500z" /><path d="M15.5 9a4.2 4.2 0 010 6M18 6.500a7.7 7.7 0 010 11" /></>,
  soundOff: <><path d="M4 9.500v5h3.500l4.5 3.500v-12L7.5 9.500z" /><path d="M16 9.500l4.5 5M20.5 9.500l-4.5 5" /></>,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  arrow: <path d="M5 12h14M13.5 6.500L19 12l-5.5 5.5" />,
  loupe: <><circle cx="10.5" cy="10.5" r="6" /><path d="M15 15l5 5" /></>,
  share: <><path d="M12 15V4M8 7.500L12 3.500l4 4" /><path d="M5.5 12v7.500h13V12" /></>,
  truck: <><path d="M3 6.500h11v9.500H3zM14 10h4l3 3v3h-7z" /><circle cx="7" cy="17.5" r="1.7" /><circle cx="17.5" cy="17.5" r="1.7" /></>,
  coins: <><ellipse cx="12" cy="7" rx="7" ry="3" /><path d="M5 7v5c0 1.7 3.1 3 7 3s7-1.3 7-3V7M5 12v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5" /></>,
  check: <path d="M5 12.500l4.5 4.500L19 7.5" />,
  sun: <><circle cx="12" cy="12" r="3.6" /><path d="M12 3.500v2.500M12 18v2.500M3.5 12H6M18 12h2.500M6 6l1.7 1.700M16.3 16.300L18 18M6 18l1.7-1.700M16.3 7.700L18 6" /></>,
  lamp: <><path d="M8.5 14.500a5.5 5.5 0 117 0c-.700.7-1 1.4-1 2.500h-5c0-1.1-.300-1.8-1-2.500z" /><path d="M10 20h4" /></>,
  download: <><path d="M12 4v11M8 11.500l4 4 4-4" /><path d="M5 19.500h14" /></>,
  copy: <><rect x="8.5" y="8.5" width="11" height="11" rx="1" /><path d="M15.5 8.500v-4h-11v11h4" /></>,
};
export function Icon({ n, s = 18 }: { n: keyof typeof P | string; s?: number }) {
  return <svg className="ico" width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{P[n]}</svg>;
}

/** The maison mark: a gem crown seen face-up, inside a vault ring. */
export function Mark({ s = 28 }: { s?: number }) {
  return (
    <svg width={s} height={s} viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden>
      <circle cx="20" cy="20" r="18.5" />
      <path d="M20 6.500l9.5 5.500v11L20 33.5 10.5 23V12z" />
      <path d="M20 13l6 3.500v6.500L20 26.5 14 23v-6.500zM20 6.500V13M29.5 12L26 16.500M29.5 23L26 23M20 33.500v-7M10.5 23H14M10.5 12l3.5 4.5" strokeWidth=".8" />
    </svg>
  );
}

export function TierMark({ tier, big }: { tier: TierId; big?: boolean }) {
  const t = TIERS[tier];
  return (
    <span className={`tiermark tm-${tier}${big ? ' tm-big' : ''}`}>
      <i>{t.mark}</i><b>{t.name}</b>{big && <em>{t.fr}</em>}
    </span>
  );
}

export function Sample({ children = 'Illustrative sample' }: { children?: ReactNode }) {
  return <span className="sample">{children}</span>;
}

export function CountUp({ to, ms = 1400, start = true, prefix = '$' }: { to: number; ms?: number; start?: boolean; prefix?: string }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!start) return;
    let raf = 0; const t0 = performance.now();
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / ms);
      setV(to * (1 - Math.pow(1 - k, 4)));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to, ms, start]);
  return <>{prefix}{Math.round(start ? v : 0).toLocaleString('en-US')}</>;
}

export function Sheet({ kicker, title, onClose, children, wide }: { kicker?: string; title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    document.body.classList.add('no-scroll');
    ref.current?.focus();
    return () => { window.removeEventListener('keydown', k); document.body.classList.remove('no-scroll'); };
  }, [onClose]);
  return createPortal(
    <div className="sheet-wrap" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`sheet${wide ? ' sheet-wide' : ''}`} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={ref}>
        <header className="sheet-head">
          <div>{kicker && <p className="kicker">{kicker}</p>}<h3>{title}</h3></div>
          <button className="iconbtn" onClick={onClose} aria-label="Close"><Icon n="close" /></button>
        </header>
        <div className="sheet-body">{children}</div>
      </div>
    </div>,
    document.body,
  );
}

/** Reviewer control: choose what the next cassette contains. */
export function DemoSwitch({ compact }: { compact?: boolean }) {
  const { s, dispatch } = useStore();
  const opts: Force[] = ['natural', ...TIER_ORDER];
  return (
    <div className={`demo${compact ? ' demo-compact' : ''}`}>
      <span className="demo-label">Reviewer demo · next draw</span>
      <div className="seg" role="radiogroup" aria-label="Next draw outcome">
        {opts.map((o) => (
          <button key={o} role="radio" aria-checked={s.force === o} className={s.force === o ? 'on' : ''} onClick={() => dispatch({ type: 'force', force: o })}>
            {o === 'natural' ? 'Natural' : TIERS[o].name}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Steps({ items, at }: { items: string[]; at: number }) {
  return (
    <ol className="steps">
      {items.map((it, i) => <li key={it} className={i < at ? 'done' : i === at ? 'now' : ''}><span>{i < at ? <Icon n="check" s={12} /> : i + 1}</span>{it}</li>)}
    </ol>
  );
}
