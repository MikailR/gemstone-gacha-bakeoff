import { useEffect, useRef, useState, type PointerEvent as PE } from 'react';
import { FRAMES, GEM_HUE, plate, strip, type GemKey } from '../data';
import { Icon } from './ui';

const MID = (FRAMES - 1) / 2;
const ZOOM = 2.6;

/** A single Blender frame strip shown as a still or a slow automatic rock. */
export function GemSprite({ gem, frame, rock, className = '' }: { gem: string; frame?: number; rock?: boolean; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!; let raf = 0;
    const set = (f: number) => { el.style.backgroundPositionX = `${(Math.round(f) / (FRAMES - 1)) * 100}%`; };
    set(frame ?? MID);
    if (rock && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const loop = (t: number) => { set(MID + MID * Math.sin(t / 1100)); raf = requestAnimationFrame(loop); };
      raf = requestAnimationFrame(loop);
    }
    return () => cancelAnimationFrame(raf);
  }, [frame, rock, gem]);
  return <div ref={ref} className={`gem-sprite ${className}`} style={{ backgroundImage: `url(${strip(gem)})` }} role="img" aria-label={`${gem} gemstone render`} />;
}

/**
 * Inspection tray: drag to rock the stone through ray-traced frames,
 * or switch on the loupe to examine a high-resolution plate.
 */
export function GemViewer({ gem, tools = true, caption }: { gem: GemKey; tools?: boolean; caption?: string }) {
  const stage = useRef<HTMLDivElement>(null);
  const sprite = useRef<HTMLDivElement>(null);
  const lens = useRef<HTMLDivElement>(null);
  const lensImg = useRef<HTMLDivElement>(null);
  const last = useRef(0);
  const [loupe, setLoupe] = useState(false);
  const [warm, setWarm] = useState(false);
  const [touched, setTouched] = useState(false);
  const key = gem === 'alexandrite' && warm ? 'alexandrite-warm' : gem;
  const hue = key === 'alexandrite-warm' ? '#c23a78' : GEM_HUE[gem];

  useEffect(() => {
    const el = sprite.current!; let raf = 0;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const loop = (t: number) => {
      if (loupe) el.style.backgroundPositionX = '50%';
      else if (!reduce && performance.now() - last.current > 2400) {
        el.style.backgroundPositionX = `${(Math.round(MID + MID * Math.sin(t / 1000)) / (FRAMES - 1)) * 100}%`;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [loupe]);

  useEffect(() => { const i = new Image(); i.src = plate(key); }, [key]);

  const move = (e: PE<HTMLDivElement>) => {
    const r = stage.current!.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    last.current = performance.now();
    if (!touched) setTouched(true);
    if (loupe && lens.current && lensImg.current) {
      const L = lens.current.offsetWidth; const lift = e.pointerType === 'touch' ? L * 0.62 : 0;
      lens.current.style.transform = `translate(${x - L / 2}px, ${y - L / 2 - lift}px)`;
      lens.current.style.opacity = '1';
      lensImg.current.style.backgroundSize = `${r.width * ZOOM}px ${r.height * ZOOM}px`;
      lensImg.current.style.backgroundPosition = `${-(x * ZOOM - L / 2)}px ${-(y * ZOOM - L / 2)}px`;
    } else if (sprite.current) {
      const f = Math.round(Math.min(1, Math.max(0, (x / r.width - 0.12) / 0.76)) * (FRAMES - 1));
      sprite.current.style.backgroundPositionX = `${(f / (FRAMES - 1)) * 100}%`;
    }
  };

  return (
    <figure className={`gv${loupe ? ' gv-loupe' : ''}`} style={{ ['--hue' as string]: hue }}>
      <div className="gv-tray">
        <span className="gv-corner tl" /><span className="gv-corner tr" /><span className="gv-corner bl" /><span className="gv-corner br" />
        <div className="gv-glow" />
        <div className="gv-stage" ref={stage} onPointerMove={move} onPointerDown={move}
          onPointerLeave={() => { if (lens.current) lens.current.style.opacity = '0'; }}>
          <div className="gv-shadow" />
          <div ref={sprite} className="gem-sprite" style={{ backgroundImage: `url(${strip(key)})` }} role="img" aria-label={`${gem} — ray-traced studio render`} />
          {loupe && <div className="gv-lens" ref={lens}><div ref={lensImg} className="gv-lens-img" style={{ backgroundImage: `url(${plate(key)})` }} /><i /></div>}
        </div>
        {caption && <figcaption className="gv-caption">{caption}</figcaption>}
        <p className={`gv-hint${touched ? ' off' : ''}`}>{loupe ? 'Move the loupe across the stone' : 'Drag across to rock the stone'}</p>
      </div>
      {tools && (
        <div className="gv-tools">
          <button className={`chip${loupe ? ' on' : ''}`} onClick={() => { setLoupe(!loupe); setTouched(false); }} aria-pressed={loupe}><Icon n="loupe" s={15} />Loupe 10×</button>
          {gem === 'alexandrite' && (
            <button className={`chip${warm ? ' on' : ''}`} onClick={() => setWarm(!warm)} aria-pressed={warm}>
              <Icon n={warm ? 'lamp' : 'sun'} s={15} />{warm ? 'Incandescent' : 'Daylight'}
            </button>
          )}
          <span className="gv-note">Blender Cycles render · not a photograph</span>
        </div>
      )}
    </figure>
  );
}
