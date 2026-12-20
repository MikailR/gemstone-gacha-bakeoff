import { useEffect, useRef } from 'react';

interface Ray { a: number; w: number; len: number; sp: number; ph: number; white: boolean; spectral: number }

/** Soft additive light rays thrown from the stone — a canvas stand-in for studio caustics. */
export function Caustics({ hue, intensity, spectral = 0, cy = 0.5 }: { hue: string; intensity: number; spectral?: number; cy?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const target = useRef({ intensity, spectral, hue, cy });
  target.current = { intensity, spectral, hue, cy };

  useEffect(() => {
    const cv = ref.current!; const ctx = cv.getContext('2d')!;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const rays: Ray[] = Array.from({ length: 30 }, (_, i) => ({
      a: (i / 30) * Math.PI * 2 + rnd() * 0.3, w: 0.012 + rnd() * 0.05, len: 0.45 + rnd() * 0.75,
      sp: 0.25 + rnd() * 0.9, ph: rnd() * 6.28, white: rnd() > 0.62, spectral: rnd(),
    }));
    let W = 0, H = 0, raf = 0, cur = 0, curS = 0;
    const size = () => {
      const r = cv.getBoundingClientRect(); const d = Math.min(1.5, devicePixelRatio || 1) * 0.5;
      W = cv.width = Math.max(2, Math.round(r.width * d)); H = cv.height = Math.max(2, Math.round(r.height * d));
    };
    size();
    const ro = new ResizeObserver(size); ro.observe(cv);
    const hex = (h: string) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
    const draw = (ms: number) => {
      const t = ms / 1000; const g = target.current;
      cur += (g.intensity - cur) * 0.035; curS += (g.spectral - curS) * 0.03;
      ctx.clearRect(0, 0, W, H);
      if (cur > 0.004) {
        const [r, gg, b] = hex(g.hue); const cx = W / 2, cy0 = H * g.cy; const R = Math.hypot(W, H) * 0.62;
        ctx.globalCompositeOperation = 'lighter';
        const halo = ctx.createRadialGradient(cx, cy0, 0, cx, cy0, R * 0.55);
        halo.addColorStop(0, `rgba(${r},${gg},${b},${0.3 * cur})`); halo.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = halo; ctx.fillRect(0, 0, W, H);
        for (const ray of rays) {
          const flick = 0.5 + 0.5 * Math.sin(t * ray.sp + ray.ph);
          const al = cur * flick * flick * (ray.white ? 0.26 : 0.36);
          if (al < 0.004) continue;
          const a = ray.a + t * 0.02 + Math.sin(t * 0.13 + ray.ph) * 0.08; const L = R * ray.len * (0.7 + 0.3 * cur);
          let col = ray.white ? [255, 248, 236] : [r, gg, b];
          if (curS > 0.02 && ray.spectral < curS * 0.5) { // a few dispersed, prismatic rays for the top tiers
            const hdeg = (ray.spectral * 720 + t * 6) % 360;
            ctx.fillStyle = `hsla(${hdeg},90%,68%,${al * 0.8})`;
            col = [-1, 0, 0];
          }
          const x1 = cx + Math.cos(a - ray.w) * L, y1 = cy0 + Math.sin(a - ray.w) * L;
          const x2 = cx + Math.cos(a + ray.w) * L, y2 = cy0 + Math.sin(a + ray.w) * L;
          if (col[0] >= 0) {
            const gr = ctx.createLinearGradient(cx, cy0, cx + Math.cos(a) * L, cy0 + Math.sin(a) * L);
            gr.addColorStop(0, `rgba(${col[0]},${col[1]},${col[2]},0)`);
            gr.addColorStop(0.14, `rgba(${col[0]},${col[1]},${col[2]},${al})`);
            gr.addColorStop(1, `rgba(${col[0]},${col[1]},${col[2]},0)`);
            ctx.fillStyle = gr;
          }
          ctx.beginPath(); ctx.moveTo(cx, cy0); ctx.lineTo(x1, y1); ctx.lineTo(x2, y2); ctx.closePath(); ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';
      }
      if (!reduce || Math.abs(g.intensity - cur) > 0.01) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, []);

  return <canvas ref={ref} className="caustics" aria-hidden />;
}
