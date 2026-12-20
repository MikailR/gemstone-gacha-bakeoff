import { useCallback, useEffect, useRef, useState, type PointerEvent as PE } from 'react';
import { GEM_HUE, SERIES, TIERS, pad3, serialOf, shortTreatment, strip, type TierId } from '../data';
import type { Owned } from '../store';
import { buzz, chime, clack, swell, tear, tick } from '../audio';
import { Caustics } from './Caustics';
import { GemViewer } from './GemViewer';
import { CountUp, Icon, Mark, Sample, TierMark } from './ui';

type Phase = 'seal' | 'dial' | 'ajar' | 'open' | 'museum' | 'rise' | 'card';
const LEVEL: Record<TierId, 0 | 1 | 2 | 3> = { collector: 0, fine: 1, exceptional: 2, grail: 3 };
const TURN = 270;

const PROMPT: Record<Phase, [string, string]> = {
  seal: ['Act I — The seal', 'Draw the tab across to break the vault seal'],
  dial: ['Act II — The lock', 'Turn the crown clockwise until it releases'],
  ajar: ['Act III — The cassette', 'The bolts are drawn'],
  open: ['Act III — The cassette', 'Light enters the cassette'],
  museum: ['Protocole Musée', 'Press and hold the inner seal to unveil'],
  rise: ['', ''],
  card: ['', ''],
};

interface Props {
  owned: Owned;
  onDossier: () => void; onShare: () => void; onAgain: (grail: boolean) => void; onClose: () => void;
}

export function Ritual({ owned, onDossier, onShare, onAgain, onClose }: Props) {
  const { stone, door } = owned;
  const tier = stone.tier, level = LEVEL[tier], hue = GEM_HUE[stone.gem];
  const [phase, setPhase] = useState<Phase>('seal');
  const [stage, setStage] = useState(0); // staggered title-card beats
  const [hold, setHold] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const band = useRef<HTMLDivElement>(null);
  const dial = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const p = useRef(0), rot = useRef(0);
  const drag = useRef<{ x: number; p0: number; moved: boolean; a: number } | null>(null);
  const phaseRef = useRef<Phase>('seal'); phaseRef.current = phase;

  const after = (ms: number, fn: () => void) => { timers.current.push(window.setTimeout(fn, ms)); };
  useEffect(() => () => { timers.current.forEach(clearTimeout); }, []);
  useEffect(() => { document.body.classList.add('no-scroll'); return () => document.body.classList.remove('no-scroll'); }, []);

  // ---------- Act I: tear the seal ----------
  const setTear = (v: number) => {
    const prev = p.current; p.current = v;
    box.current?.style.setProperty('--tear', String(v));
    if (Math.floor(v * 16) !== Math.floor(prev * 16)) { tear(0.6 + v); buzz(4); }
  };
  const finishSeal = useCallback(() => {
    if (phaseRef.current !== 'seal') return;
    setTear(1); clack(); buzz(18); setPhase('dial');
  }, []);
  const glide = (from: number, to: number, ms: number, set: (v: number) => void, done?: () => void) => {
    const t0 = performance.now();
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / ms); set(from + (to - from) * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(step); else done?.();
    };
    requestAnimationFrame(step);
  };
  const sealDown = (e: PE) => {
    if (phase !== 'seal') return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, p0: p.current, moved: false, a: 0 };
  };
  const sealMove = (e: PE) => {
    const d = drag.current; if (!d || phase !== 'seal') return;
    const w = band.current!.offsetWidth;
    if (Math.abs(e.clientX - d.x) > 4) d.moved = true;
    const v = Math.min(1, Math.max(0, d.p0 + (e.clientX - d.x) / w));
    setTear(v);
    if (v >= 0.9) { drag.current = null; finishSeal(); }
  };
  const sealUp = () => {
    const d = drag.current; drag.current = null;
    if (!d || phase !== 'seal') return;
    if (!d.moved || p.current > 0.7) glide(p.current, 1, d.moved ? 260 : 750, setTear, finishSeal);       // tap / keyboard: tear it for them
    else glide(p.current, 0, 380, (v) => { p.current = v; box.current?.style.setProperty('--tear', String(v)); });
  };

  // ---------- Act II: turn the crown ----------
  const setRot = (v: number) => {
    const prev = rot.current; rot.current = v;
    box.current?.style.setProperty('--rot', String(v));
    if (Math.floor(v / 30) !== Math.floor(prev / 30)) { tick(0.8 + v / 600); buzz(6); }
  };
  const finishDial = useCallback(() => {
    if (phaseRef.current !== 'dial') return;
    setRot(TURN); clack(); buzz([20, 40, 30]);
    setPhase('ajar');
  }, []);
  const angle = (e: PE) => {
    const r = dial.current!.getBoundingClientRect();
    return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2));
  };
  const dialDown = (e: PE) => {
    if (phase !== 'dial') return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, p0: e.clientY, moved: false, a: angle(e) };
  };
  const dialMove = (e: PE) => {
    const d = drag.current; if (!d || phase !== 'dial') return;
    if (Math.hypot(e.clientX - d.x, e.clientY - d.p0) > 5) d.moved = true;
    const a = angle(e); let da = a - d.a; d.a = a;
    if (da > Math.PI) da -= Math.PI * 2; if (da < -Math.PI) da += Math.PI * 2;
    const v = Math.min(TURN, Math.max(0, rot.current + (da * 180) / Math.PI));
    setRot(v);
    if (v >= TURN - 1) { drag.current = null; finishDial(); }
  };
  const dialUp = () => {
    const d = drag.current; drag.current = null;
    if (!d || phase !== 'dial' || d.moved) return;
    const to = Math.min(TURN, (Math.floor(rot.current / 90) + 1) * 90);   // tap: advance one quarter-turn
    glide(rot.current, to, 420, setRot, () => { if (to >= TURN) finishDial(); });
  };

  // ---------- Act III: choreography by tier ----------
  const toCard = useCallback(() => {
    setPhase('card'); setStage(0);
    after(500, () => setStage(1));
    after(level === 3 ? 1700 : 1100, () => setStage(2));
    after(level === 3 ? 3000 : 1900, () => { setStage(3); chime(level); buzz(level >= 2 ? [30, 60, 30, 60, 80] : 30); });
    after(level === 3 ? 4300 : 2700, () => setStage(4));
  }, [level]);

  useEffect(() => {
    if (phase !== 'ajar') return;
    const beat = [700, 900, 1900, 2000][level];      // how long the lid stays ajar
    swell(beat / 1000 + 1.6);
    after(beat, () => { setPhase('open'); clack(); });
    if (level < 3) {
      after(beat + [900, 1100, 1500][level], () => setPhase('rise'));
      after(beat + [2500, 2900, 3700][level], toCard);
    } else {
      after(beat + 1500, () => setPhase('museum'));
    }
  }, [phase, level, toCard]);

  // Grail only: hold the inner seal
  const holdRaf = useRef(0); const holdV = useRef(0); const holding = useRef(false);
  const holdT = useRef(0);
  const holdLoop = (t: number) => {
    const dt = Math.min(80, t - (holdT.current || t)); holdT.current = t;
    const prev = holdV.current;
    holdV.current = Math.min(1, Math.max(0, prev + (holding.current ? dt / 1700 : -dt / 500)));
    setHold(holdV.current);
    if (holding.current && Math.floor(holdV.current * 12) !== Math.floor(prev * 12)) { tick(0.6 + holdV.current); buzz(5); }
    if (holdV.current >= 1) {
      holding.current = false; clack(); swell(2.6); setPhase('rise');
      after(3600, toCard);
      return;
    }
    if (holding.current || holdV.current > 0) holdRaf.current = requestAnimationFrame(holdLoop);
  };
  const holdStart = () => { if (phase !== 'museum' || holding.current) return; holding.current = true; holdT.current = 0; cancelAnimationFrame(holdRaf.current); holdRaf.current = requestAnimationFrame(holdLoop); };
  const holdEnd = () => { holding.current = false; };
  useEffect(() => () => cancelAnimationFrame(holdRaf.current), []);

  const opened = phase !== 'seal' && phase !== 'dial';
  const lit = phase === 'card' ? [0.42, 0.55, 0.8, 1][level] : phase === 'rise' ? [0.5, 0.6, 0.85, 1][level] : phase === 'open' || phase === 'museum' ? 0.16 + hold * 0.5 : phase === 'ajar' ? 0.05 : 0;
  const actNo = phase === 'seal' ? 0 : phase === 'dial' ? 1 : 2;
  const [kick, prompt] = PROMPT[phase];

  return (
    <div className={`ritual ph-${phase} lv-${level}${opened ? ' is-open' : ''}`} style={{ ['--hue' as string]: hue, ['--hold' as string]: hold }}>
      <div className="ritual-room" />
      <Caustics hue={hue} intensity={lit} spectral={phase === 'card' || phase === 'rise' ? [0, 0, 0.5, 1][level] : 0} cy={phase === 'card' ? 0.36 : 0.47} />
      {level === 3 && <div className="grail-frame" aria-hidden />}

      <header className="ritual-top">
        <div className="ritual-id"><Mark s={22} /><span><em>Série {SERIES.no} · Cassette </em>Nº {pad3(door)}</span></div>
        {phase !== 'card' && (
          <ol className="acts" aria-label="Ritual progress">
            {['I', 'II', 'III'].map((n, i) => <li key={n} className={i < actNo ? 'done' : i === actNo ? 'now' : ''}>{n}</li>)}
          </ol>
        )}
        <button className="iconbtn" onClick={onClose} aria-label="Leave the ritual"><Icon n="close" /></button>
      </header>

      {phase !== 'card' && (
        <div className="cassette-wrap">
          <div className="cassette" ref={box} style={{ ['--tear' as string]: 0, ['--rot' as string]: 0 }}>
            <div className="well">
              <div className="well-glow" />
              <div className="well-ring" />
              <div className="well-gem" style={{ backgroundImage: `url(${strip(stone.gem)})` }} />
              {level === 3 && (
                <button className="inner-seal" onPointerDown={holdStart} onPointerUp={holdEnd} onPointerLeave={holdEnd} onPointerCancel={holdEnd}
                  onKeyDown={(e) => (e.key === ' ' || e.key === 'Enter') && holdStart()} onKeyUp={holdEnd} onContextMenu={(e) => e.preventDefault()} aria-label="Press and hold to unveil">
                  <svg viewBox="0 0 120 120" aria-hidden>
                    <circle cx="60" cy="60" r="56" className="is-track" />
                    <circle cx="60" cy="60" r="56" className="is-prog" strokeDasharray={352} strokeDashoffset={352 * (1 - hold)} />
                  </svg>
                  <span className="is-face"><Mark s={30} /><b>Pièce de Musée</b><i>Hold</i></span>
                </button>
              )}
            </div>

            {(['l', 'r'] as const).map((side) => (
              <div key={side} className={`lid lid-${side}`}>
                <div className="lid-face">
                  {side === 'l'
                    ? <><p className="eng eng-top">Arvène</p><p className="eng eng-bot">Série {SERIES.no}<br />{SERIES.name}</p></>
                    : <><p className="eng eng-top">Genève</p><p className="eng eng-bot">Nº {pad3(door)}<br />{serialOf(door)}</p></>}
                  <span className="screw s1" /><span className="screw s2" />
                </div>
              </div>
            ))}
            <div className="seam" />
            <div className="bolt bolt-t" /><div className="bolt bolt-b" />

            <div className="dial-zone">
              <svg className="dial-scale" viewBox="0 0 200 200" aria-hidden>
                {Array.from({ length: 28 }, (_, i) => <line key={i} x1="100" y1="6" x2="100" y2={i % 3 === 0 ? 16 : 11} transform={`rotate(${i * 10} 100 100)`} />)}
                <circle cx="100" cy="100" r="88" className="dial-track" pathLength={360} strokeDasharray="270 360" transform="rotate(-90 100 100)" />
                <circle cx="100" cy="100" r="88" className="dial-prog" pathLength={360} transform="rotate(-90 100 100)" />
              </svg>
              <span className="dial-word w-closed">Fermé</span><span className="dial-word w-open">Ouvert</span>
              <div className="dial" ref={dial} role="slider" tabIndex={phase === 'dial' ? 0 : -1} aria-label="Lock crown" aria-valuemin={0} aria-valuemax={TURN} aria-valuenow={Math.round(rot.current)}
                onPointerDown={dialDown} onPointerMove={dialMove} onPointerUp={dialUp} onPointerCancel={dialUp}
                onKeyDown={(e) => { if (phase === 'dial' && (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight')) { e.preventDefault(); const to = Math.min(TURN, rot.current + 90); glide(rot.current, to, 380, setRot, () => to >= TURN && finishDial()); } }}>
                <div className="dial-knurl" /><div className="dial-face"><i className="dial-index" /><Mark s={30} /></div>
              </div>
            </div>

            <div className="seal" ref={band}>
              <div className="seal-residue" />
              <div className="seal-band">
                <span className="seal-micro">{Array(6).fill(`ARVÈNE · SCELLÉ · ${serialOf(door)} · SÉRIE ${SERIES.no} · `).join('')}</span>
                <span className="seal-medal"><Mark s={26} /></span>
                <span className="seal-micro">{Array(6).fill(`NE PAS ROMPRE · ${serialOf(door)} · COFFRE PRIVÉ · `).join('')}</span>
              </div>
              <button className="seal-tab" onPointerDown={sealDown} onPointerMove={sealMove} onPointerUp={sealUp} onPointerCancel={sealUp}
                onKeyDown={(e) => { if (phase === 'seal' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); glide(p.current, 1, 750, setTear, finishSeal); } }}
                aria-label="Seal tab: drag right to break the seal" tabIndex={phase === 'seal' ? 0 : -1}>
                <span>Tirer</span><Icon n="arrow" s={15} />
              </button>
            </div>
          </div>
        </div>
      )}

      {phase !== 'card' && phase !== 'rise' && (
        <div className="ritual-prompt" key={phase}>
          <p className="kicker">{kick}</p>
          <p className="prompt">{prompt}</p>
        </div>
      )}

      {phase === 'card' && (
        <div className={`pullcard st-${stage}`}>
          <div className="pullcard-gem"><GemViewer gem={stone.gem} tools={false} /></div>
          <div className="pullcard-text">
            <p className="kicker reveal r1">{stone.origin}</p>
            <h1 className="reveal r2">{stone.name}</h1>
            <p className="pullcard-spec reveal r2">{stone.carat.toFixed(2)} ct · {stone.cut.split(',')[0]} · {shortTreatment(stone.treatment)}</p>
            <div className="hallmark reveal r3"><TierMark tier={tier} big /></div>
            <p className="pullcard-value reveal r3">
              <b><CountUp to={stone.value} start={stage >= 3} ms={level === 3 ? 2200 : 1300} /></b>
              <span>appraised · <Sample>illustrative sample</Sample></span>
            </p>
            {tier === 'grail' && <p className="pullcard-one reveal r3">The only {TIERS.grail.fr} among the hundred stones of Série {SERIES.no}</p>}
            <div className="pullcard-actions reveal r4">
              <button className="btn solid" onClick={onDossier}>Open the dossier <Icon n="arrow" s={16} /></button>
              <button className="btn ghost" onClick={onShare}><Icon n="share" s={16} />Share pull</button>
            </div>
            <div className="pullcard-demo reveal r4">
              <button className="link" onClick={() => onAgain(false)}>Rip another cassette</button>
              <i />
              <button className="link" onClick={() => onAgain(true)}>Preview a Grail pull</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
