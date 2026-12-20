import { useCallback, useEffect, useState } from 'react';
import { PACK_PRICE, SERIES, usd } from './data';
import { useStore } from './store';
import { setSound } from './audio';
import { Collection } from './components/Collection';
import { Consign } from './components/Consign';
import { Landing } from './components/Landing';
import { Liquidity } from './components/Liquidity';
import { Ritual } from './components/Ritual';
import { StoneView } from './components/StoneView';
import { Icon, Mark } from './components/ui';

type View = 'home' | 'vault' | 'consign' | 'liquidity' | 'stone';
const parse = (): { view: View; uid?: string } => {
  const [v, uid] = location.hash.replace(/^#\/?/, '').split('/');
  return (['vault', 'consign', 'liquidity', 'stone'] as string[]).includes(v) ? { view: v as View, uid } : { view: 'home' };
};

export function App() {
  const { s, dispatch, pull } = useStore();
  const [route, setRoute] = useState(parse);
  const [ritual, setRitual] = useState<{ uid: string; n: number } | null>(null);
  const [fresh, setFresh] = useState<string | null>(null);
  const [shareFor, setShareFor] = useState<string | null>(null);

  useEffect(() => { const h = () => setRoute(parse()); window.addEventListener('hashchange', h); return () => window.removeEventListener('hashchange', h); }, []);
  useEffect(() => { setSound(s.sound); }, [s.sound]);
  const go = useCallback((v: string) => { location.hash = v === 'home' ? '#/' : `#/${v}`; window.scrollTo(0, 0); }, []);

  const start = (door: number, grail?: boolean) => {
    if (s.balance < PACK_PRICE) dispatch({ type: 'fund' });
    const stone = pull(door, grail ? 'grail' : s.force);
    setRitual({ uid: stone.uid, n: Date.now() });
  };
  const again = (grail: boolean) => {
    const used = s.opened; const free = Array.from({ length: 100 }, (_, i) => i + 1).filter((d) => !used.includes(d));
    start(free.length ? free[Math.floor(Math.random() * free.length)] : 1, grail);
  };
  const leaveRitual = (dest: 'stone' | 'share' | 'close') => {
    const uid = ritual!.uid; setRitual(null);
    if (dest === 'close') return;
    setFresh(uid); setShareFor(dest === 'share' ? uid : null); go(`stone/${uid}`);
  };

  const owned = (uid?: string) => s.collection.find((o) => o.stone.uid === uid);
  const rOwned = ritual && owned(ritual.uid);
  const sOwned = route.view === 'stone' ? owned(route.uid) : undefined;
  const view: View = route.view === 'stone' && !sOwned ? 'vault' : route.view;
  const light = view === 'consign' || view === 'liquidity';
  const held = s.collection.filter((o) => o.status === 'vaulted').length;
  const tabs: [View, string, string][] = [['home', `Série ${SERIES.no}`, 'series'], ['vault', 'My vault', 'vault'], ['consign', 'Consign', 'consign'], ['liquidity', 'Reserve', 'liquidity']];
  const active = view === 'stone' ? 'vault' : view;

  return (
    <div className={`app${light ? ' light' : ''}`}>
      <header className="nav">
        <button className="brand" onClick={() => go('home')} aria-label="Arvène home">
          <Mark s={30} /><span><b>Arvène</b><i>Coffre Privé · Genève</i></span>
        </button>
        <nav className="nav-links" aria-label="Primary">
          {tabs.map(([v, label]) => (
            <button key={v} className={active === v ? 'on' : ''} onClick={() => go(v)}>{label}{v === 'vault' && held > 0 && <sup>{held}</sup>}</button>
          ))}
        </nav>
        <div className="nav-right">
          <div className="balance"><span>Mock balance</span><b>{usd(s.balance)}</b></div>
          <button className="iconbtn" onClick={() => dispatch({ type: 'sound' })} aria-label={s.sound ? 'Mute sound' : 'Enable sound'} aria-pressed={s.sound}><Icon n={s.sound ? 'soundOn' : 'soundOff'} /></button>
        </div>
      </header>

      <div className="view" key={view + (route.uid ?? '')}>
        {view === 'home' && <Landing start={start} go={go} />}
        {view === 'vault' && <Collection open={(uid) => { setFresh(null); setShareFor(null); go(`stone/${uid}`); }} go={go} />}
        {view === 'consign' && <Consign />}
        {view === 'liquidity' && <Liquidity />}
        {view === 'stone' && sOwned && <StoneView o={sOwned} fresh={fresh === sOwned.stone.uid} onAgain={again} go={go} initialSheet={shareFor === sOwned.stone.uid ? 'share' : undefined} />}
      </div>

      <nav className="tabbar" aria-label="Primary">
        {tabs.map(([v, label, icon]) => (
          <button key={v} className={active === v ? 'on' : ''} onClick={() => go(v)}><Icon n={icon} s={21} /><span>{label}</span>{v === 'vault' && held > 0 && <sup>{held}</sup>}</button>
        ))}
      </nav>

      {rOwned && (
        <Ritual key={ritual!.n} owned={rOwned}
          onDossier={() => leaveRitual('stone')} onShare={() => leaveRitual('share')} onClose={() => leaveRitual('close')}
          onAgain={again} />
      )}
    </div>
  );
}

