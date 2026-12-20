import React from 'react'
import {createRoot} from 'react-dom/client'
import '@fontsource-variable/manrope'
import './style.css'
const {useState,useEffect,useRef}=React
const stones=[
 {name:'Blue Zircon',tier:'Collector',n:80,value:3500,ct:3.21,origin:'Cambodia',species:'Zircon',cut:'Round brilliant',size:'8.3 × 8.3 × 5.1',color:'Bright cyan',treatment:'Heated'},
 {name:'Royal Sapphire',tier:'Fine',n:15,value:7500,ct:2.46,origin:'Sri Lanka',species:'Corundum',cut:'Oval brilliant',size:'9.1 × 6.8 × 4.6',color:'Royal blue',treatment:'No heat'},
 {name:'Burmese Ruby',tier:'Exceptional',n:4,value:20000,ct:2.12,origin:'Myanmar',species:'Corundum',cut:'Cushion',size:'7.8 × 6.6 × 4.2',color:'Vivid red',treatment:'No heat'},
 {name:'Colombian Emerald',tier:'Grail',n:1,value:77500,ct:4.18,origin:'Colombia',species:'Beryl',cut:'Emerald step',size:'10.5 × 8.2 × 6.1',color:'Vivid green',treatment:'Minor oil'}
]
const money=(v:number)=>'$'+v.toLocaleString('en-US',{maximumFractionDigits:2})
const asset=(i:number)=>'./assets/'+i+'.png'
const sample=<small>Illustrative sample data · No real transactions</small>
const paths={
 arrow:'M3 12h18m-7-7 7 7-7 7',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',close:'M5 5l14 14M19 5 5 19',
 wallet:'M21 8V6H5a2 2 0 0 1 0-4h13v4M3 4v15q0 2 2 2h16V8m0 3h-6v5h6',
 vault:'M3 3h18v18H3zM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 5v3m0 8v3M5 12h3m8 0h3',
 gem:'M2 9l5-6h10l5 6-10 12zM2 9h20M8 9l4-6 4 6-4 12z',menu:'M2 7h20M2 16h20',
 sound:'M2 10v4m5-8v12m5-16v20m5-16v12m5-8v4',mute:'M2 11v2m5-5v8m5-11v14m5-11v8m5-5v2M3 3l18 18',
 share:'M12 16V2m-5 5 5-5 5 5M4 12v9h16v-9',shield:'M12 2l9 4v6q-1 7-9 10-8-3-9-10V6zM8 12l3 3 5-6',
 box:'M2 7l10-5 10 5v10l-10 5-10-5zM2 7l10 5 10-5M12 12v10',info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 11v6m0-10v1'
}
function Icon({id}:{id:keyof typeof paths}){return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinejoin="round" strokeLinecap="round" aria-hidden><path d={paths[id]}/></svg>}
function Logo(){return <span className="brand"><svg width="36" height="40" viewBox="-19 -21 38 42" fill="none" stroke="currentColor" strokeWidth=".9">{[17,12,7,2].map(x=><path key={x} d={`M0 -20 L${x} -3 V3 L0 20 L-${x} 3 V-3 Z`}/>)}</svg>ORVÈNE</span>}
function Gem({i}:{i:number}){return <img draggable="false" className={'gem g'+i} src={asset(i)} alt={stones[i].name}/>}
function Rows({data}:{data:Record<string,React.ReactNode>}){return <div className="rows">{Object.entries(data).map(([k,v])=><div key={k}>{k}<strong>{v}</strong></div>)}</div>}
type Pull={i:number,id:number,status:string}
const serial=(p:Pull)=>'OR–01–'+String(p.id).padStart(3,'0')
function App(){
 const [page,go]=useState(''),[feature,setFeature]=useState(3),[grail,toggle]=useState(false),[sound,mute]=useState(false)
 const [all,save]=useState<Pull[]>(()=>JSON.parse(localStorage.getItem('orvene-v1')||'[]'))
 const [pull,set]=useState<Pull>({i:3,id:0,status:''})
 const audio=useRef<AudioContext|null>(null)
 const {i,id,status}=pull,s=stones[i],balance=all.reduce((a,p)=>a+(p.status==='Sold'?stones[p.i].value*.85:0),0)
 const featured=stones[feature]
 function chime(high=false){
  const ctx=audio.current??=new AudioContext()
  ctx.resume()
  ;(high?[330,495,660,988,1320]:[440,660]).forEach((f,k)=>{
   const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+k*.13
   o.frequency.value=f;g.gain.setValueAtTime(.045,t);g.gain.exponentialRampToValueAtTime(.0001,t+2)
   o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+2)
  })
 }
 function update(p:Pull){
  set(p);const next=[p,...all.filter(x=>x.id!==p.id)];save(next);localStorage.setItem('orvene-v1',JSON.stringify(next))
 }
 function rip(){
  const standard=[0,1,0,2];update({i:grail?3:standard[all.filter(p=>p.i!==3).length%4],id:all.length+1,status:'Revealed'})
  if(sound)chime(grail);go('reveal')
 }
 function finish(status:string){update({...pull,status});go('done')}
 function inspect(i:number){set({i,id:0,status:''});go('details')}
 useEffect(()=>{
  document.body.style.overflow=page?'hidden':''
  if(page)document.querySelector<HTMLElement>('article')?.focus()
  const key=(e:KeyboardEvent)=>{if(e.key==='Escape')go('')}
  window.addEventListener('keydown',key)
  return ()=>window.removeEventListener('keydown',key)
 },[page])
 const selector=<div className="selector"><span>Demo pull</span>{['Standard','Grail'].map((v,k)=><button key={v} aria-pressed={grail===!!k} onClick={()=>toggle(!!k)}>{v}</button>)}</div>
 const nav=<><button onClick={()=>go('')} className={!page?'active':''}>Vault Series</button><button onClick={()=>go('odds')}>How it works</button><button onClick={()=>go('deposit')}>Partners</button></>
 const open=<button className="primary" onClick={()=>go('seal')}><Icon id="gem"/>Open Pack <b/> $5,000 <Icon id="arrow"/></button>
 const back=()=>go(id?'result':'')
 const more=<button className="outline" onClick={()=>go('seal')}>Rip another <Icon id="arrow"/></button>
 return <>
 <header inert={!!page}><button onClick={()=>go('')}><Logo/></button><nav>{nav}</nav><div className="tools">
 <button aria-label={sound?'Mute':'Enable sound'} onClick={()=>{mute(!sound);if(!sound)chime()}}><Icon id={sound?'sound':'mute'}/></button>
 <button className="wallet" onClick={()=>go('vault')}><Icon id="vault"/> My Vault</button>
 <button className="mobile" aria-label="Menu" onClick={()=>go('menu')}><Icon id="menu"/></button></div></header>
 <main inert={!!page}>
 <section className="hero">
 <div className={'art a'+feature} key={feature}><div className="light" style={{backgroundImage:"url(./assets/light.webp)"}}/><button className="float" onClick={()=>inspect(feature)}><Gem i={feature}/><i className="spark"/><i className="spark second"/></button>
 <div className="caption"><button aria-label="Previous specimen" onClick={()=>setFeature((feature+3)%4)}><Icon id="left"/></button><button onClick={()=>inspect(feature)}><em>{featured.name}</em><label>{featured.ct} CT　·　{featured.tier} tier</label></button><button aria-label="Next specimen" onClick={()=>setFeature((feature+1)%4)}><Icon id="right"/></button></div>
 </div>
 <div className="intro"><label><span className="rule"/>Vault Series　/　01</label><h1>Chromatic<br/><i>Reserve</i></h1>
 <p>100 certified gemstones. One sealed collection.<br/>Reveal a single stone from the Geneva vault.</p></div>
 <div className="access">{open}{selector}<small>Illustrative sample data</small></div>
 </section>
 <section className="tiers" id="tiers"><div className="line"><h2>Inside the Reserve</h2><button onClick={()=>go('odds')}><Icon id="info"/>Series details</button></div>
 <div className="grid">{stones.map((v,j)=><button key={v.name} onClick={()=>inspect(j)}><Gem i={j}/><div><label>{v.n}%</label><em>{v.tier}</em><span>{v.name}</span></div><Icon id="right"/></button>)}</div>
 <footer><span><Icon id="shield"/> Insured Swiss custody</span>{sample}<button onClick={()=>go('deposit')}>Deposit stones & provide liquidity <Icon id="arrow"/></button></footer></section>
 </main>
 {page&&<div className="overlay" onMouseDown={e=>{if(e.target===e.currentTarget)go('')}}>
 <article tabIndex={-1} key={page} role="dialog" aria-modal="true" aria-label={page} className={page+' '+(i===3?'rare':'')}>
 <button className="close" aria-label="Close" onClick={()=>go('')}><Icon id="close"/></button>
 {page==='menu'&&<div className="stack"><Logo/>{nav}</div>}
 {page==='odds'&&<><label>Vault Series 01</label><h2>Series details</h2>{sample}<p>One sealed pack contains one of 100 stones held in insured Geneva custody. Each comes with a lab dossier and a vault serial.</p>
 <Rows data={Object.fromEntries(stones.map(v=>[v.n+' × '+v.tier,money(v.value)+' each']))}/><Rows data={{'Pack price':'$5,000','Mean appraisal':'$5,500','Instant buyback':'85% of appraisal'}}/>
 <p>Demo pulls replay the edition without depleting it. Standard cycles through non-Grail stones. Grail always reveals the emerald.</p>{open}</>}
 {page==='seal'&&<Seal rip={rip} selector={selector}/>}
 {['reveal','result'].includes(page)&&<>
 {page==='reveal'&&<div className="split" aria-hidden><span/><span/></div>}<div className="display"><div className="halo"/><Gem i={i}/><i className="spark"/></div>
 <div className="outcome"><label>✧　{s.tier} tier　·　{s.n}%　✧</label><h2>{s.name}</h2>
 <p>{s.ct} ct　·　{s.origin}　·　{s.cut}</p>
 <button className="detailLink" onClick={()=>go('details')}>Lab dossier <Icon id="arrow"/></button>
 <Rows data={{'Sample appraisal':money(s.value),'Vault serial':serial(pull)}}/>
 {['Revealed','Vaulted'].includes(status)?<>
 {status==='Revealed'&&<button className="primary" onClick={()=>finish('Vaulted')}><Icon id="vault"/>Vault & Keep</button>}
 <button className="outline" onClick={()=>go('sell')}>85% buyback · {money(s.value*.85)}</button>
 <div className="pair"><button onClick={()=>go('delivery')}><Icon id="box"/>Insured delivery</button><button onClick={()=>go('share')}><Icon id="share"/>Share pull</button></div></>:<><p>{status}</p><button onClick={()=>go('share')}>Share pull</button></>}
 {more}{sample}</div></>}
 {page==='details'&&<><label>{s.tier} tier　/　{s.n} in 100</label><h2>{s.name}</h2><Gem i={i}/>{sample}
 <Rows data={{'Species / variety':s.species+' / '+s.name,'Weight & origin':s.ct+' ct · '+s.origin,'Treatment':s.treatment,'Cut':s.cut,'Size (mm)':s.size,'Clarity':i===3?'Slightly included':'Eye clean','Color grade':s.color,'Mock lab report':'SSEF · SAMPLE-'+(8010+(id||i)),'Vault ID':id?serial(pull):'OR–01–EX0'+i,'Sample appraisal':money(s.value)}}/>
 <small>Fictional report · No laboratory endorsement</small>{id?<button className="outline" onClick={back}>Back to stone</button>:open}</>}
 {page==='sell'&&<><label>Instant buyback</label><h2>{s.name}</h2>{sample}<Rows data={{'Appraisal':money(s.value),'15% deduction':'−'+money(.15*s.value),'Net payout · 85%':money(.85*s.value),'New balance':money(balance+.85*s.value)}}/><button className="primary" onClick={()=>finish('Sold')}>Confirm mock sale</button><button className="outline" onClick={back}>Cancel</button></>}
 {page==='delivery'&&<form onSubmit={e=>{e.preventDefault();finish('Delivery requested')}}><label>Insured delivery</label><h2>Request dispatch</h2><p>{s.name} · {serial(pull)}</p><small>Mock delivery · Use fictional details only</small>
 {['Recipient','Street address','City and postal code','Country'].map(v=><label key={v}>{v}<input required pattern=".*\S.*" autoComplete="off"/></label>)}
 <button className="primary">Request insured delivery</button></form>}
 {page==='done'&&<><label>Mock confirmation</label><h2>{status==='Vaulted'?'Saved to vault':status==='Sold'?'Buyback complete':status}</h2><Gem i={i}/><p>{s.name} · {serial(pull)}</p>
 {status==='Sold'&&<p>Sample balance　{money(balance)}</p>}
 <button className="primary" onClick={()=>go('vault')}>View my vault</button><button className="outline" onClick={()=>go('share')}>Share pull</button>{more}{sample}</>}
 {page==='share'&&<Card pull={pull} back={back}/>}
 {page==='vault'&&<><label>Orvène　/　Private collection</label><h2>My Vault</h2>{sample}<Rows data={{'Buyback balance':money(balance),'Vaulted stones':all.filter(x=>x.status==='Vaulted').length}}/>
 {all.length?<>{all.map(x=><button key={x.id} className="entry" onClick={()=>{set(x);go('result')}}><Gem i={x.i}/><div>{stones[x.i].name}<small>{serial(x)} · {x.status}</small></div><Icon id="right"/></button>)}{more}</>:<><p>Your vault is empty. Open your first pack to start a collection.</p>{open}</>}</>}
 {['deposit','liquidity'].includes(page)&&<Partners mode={page} go={go}/>}
 </article></div>}
 </>
}
function Seal({rip,selector}:{rip:()=>void,selector:React.ReactNode}){
 const [progress,change]=useState(0),frame=useRef(0),start=useRef(0)
 function begin(){
  if(frame.current)return
  start.current=performance.now()
  function next(){
   const p=Math.min(1,(performance.now()-start.current)/1350)
   change(p)
   if(p<1)frame.current=requestAnimationFrame(next)
   else rip()
  }
  next()
 }
 function stop(){cancelAnimationFrame(frame.current);frame.current=0;change(0)}
 useEffect(()=>()=>cancelAnimationFrame(frame.current),[])
 return <div className="ritual" style={{'--p':progress} as React.CSSProperties}>
 <label>Chromatic Reserve　/　01</label>
 <button className="pack" aria-label="Hold to unseal" onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);begin()}} onPointerCancel={stop} onPointerUp={stop} onKeyDown={e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();begin()}}} onKeyUp={stop} onBlur={stop} onContextMenu={e=>e.preventDefault()}>
 <Logo/><svg className="engrave" viewBox="-150 -210 300 420">{Array.from({length:50},(_,j)=><ellipse key={j} rx="106" ry="164" transform={'rotate('+j*3.6+')'}/>)}</svg>
 <span className="seal"><Icon id="gem"/><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" pathLength="100" strokeDasharray={progress*100+' 100'}/></svg></span>
 <label>Swiss vault　·　N° 01</label></button>
 <h2>{progress?'Unsealing…':'Hold to unseal'}</h2><p>Press and hold the pack to reveal your stone.</p>{selector}<small>$5,000 per pack · Illustrative sample data</small></div>
}
function Card({pull,back}:{pull:Pull,back:()=>void}){
 const canvas=useRef<HTMLCanvasElement>(null),[url,set]=useState('')
 useEffect(()=>{
 const c=canvas.current!,ctx=c.getContext('2d')!,s=stones[pull.i]
 const gem=new Image(),light=new Image()
 gem.src=asset(pull.i);light.src='./assets/light.webp'
 Promise.all([gem.decode(),light.decode(),document.fonts.ready]).then(()=>{
 ctx.fillStyle='#090b0b';ctx.fillRect(0,0,1080,1920)
 ctx.globalCompositeOperation='screen';ctx.drawImage(light,-360,140,1800,1200);ctx.globalCompositeOperation='source-over'
 ctx.filter=pull.i===3?'hue-rotate(34deg)':'none';ctx.drawImage(gem,110,265,860,860);ctx.filter='none'
 ctx.strokeStyle='#bba37b';ctx.lineWidth=2;ctx.strokeRect(42,42,996,1836);ctx.textAlign='center'
 function line(t:string,y:number,size:number,serif=false){ctx.fillStyle=serif?'#fff6e6':'#dfc396';ctx.font=size+'px '+(serif?'Editorial':'"Manrope Variable"');ctx.fillText(t,540,y,955)}
 line('O R V È N E',190,68,true);line('CHROMATIC RESERVE    /    01',264,27)
 line(s.tier.toUpperCase()+'    ·    '+s.n+'%',1230,36);line(s.name,1360,102,true);line(s.ct+' ct   /   '+s.origin+'   /   '+s.cut,1450,36)
 line(money(s.value),1615,91,true);line('ILLUSTRATIVE SAMPLE APPRAISAL',1675,24);line(serial(pull),1800,32);set(c.toDataURL())
 })
 },[])
 return <><label>Collector pull card</label><canvas width="1080" height="1920" ref={canvas}/><a className="primary" href={url} download={serial(pull)+'.png'}>Download PNG</a><button className="outline" onClick={back}>Back to pull</button></>
}
function Partners({mode,go}:{mode:string,go:(p:string)=>void}){
 const deposit=mode==='deposit',[idx,select]=useState(3),[ct,weigh]=useState('2'),[amount,invest]=useState(10000),[step,next]=useState(0)
 const [origin,setOrigin]=useState(''),[report,setReport]=useState('')
 const stone=stones[idx],val=Math.round(+ct*stone.value/stone.ct/100)*100
 const band=(v:number)=>money(v*.9)+' – '+money(v*1.1)
 return <><label>Partner access</label><div className="pair tabs"><button aria-pressed={deposit} onClick={()=>go('deposit')}>Deposit a stone</button><button aria-pressed={!deposit} onClick={()=>go('liquidity')}>Provide liquidity</button></div>{sample}
 {deposit?<form onSubmit={e=>{e.preventDefault();next(step+1)}}>
 {!step?<><h2>Stone intake</h2><p>Submit a fictional stone for the next Geneva vault series.</p>
 <label>Variety<select value={idx} onChange={e=>select(+e.target.value)}>{stones.map((s,i)=><option key={i} value={i}>{s.name}</option>)}</select></label>
 <label>Carat weight<input type="number" required min=".1" max="50" step=".01" value={ct} onChange={e=>weigh(e.target.value)}/></label>
 <label>Origin & treatment<input required value={origin} onChange={e=>setOrigin(e.target.value)} placeholder="Colombia, minor oil"/></label>
 <label>Lab & sample report ID<input required value={report} onChange={e=>setReport(e.target.value)} placeholder="SSEF · SAMPLE-0001"/></label>
 <button className="primary">Preview appraisal</button></>:step===1?<><h2>Intake estimate</h2><p>{stone.name} · {ct} ct</p><Rows data={{'Appraisal band':band(val),'Fee · 5%':band(val*.05),'Net payout':band(val*.95)}}/><p>Sample estimate based on variety and weight. Final terms follow inspection and report verification.</p><button className="primary">Submit mock deposit</button><button className="outline" type="button" onClick={()=>next(0)}>Edit details</button></>:<><h2>Deposit submitted</h2><p>Sample intake OR–D01 is awaiting mock inspection.</p></>}
 </form>:<><h2>Buyback reserve</h2><p>Back instant offers at 85% of appraisal for the 100-stone edition. Your share funds purchases in exchange for proportional proceeds when stones resell.</p>
 <label>Sample commitment · {money(amount)}<input disabled={!!step} type="range" min="5000" max="100000" step="5000" value={amount} onChange={e=>invest(+e.target.value)}/></label>
 <Rows data={{'Series capacity':'$467,500','Reserve share':(amount/4675).toFixed(2)+'%','Minimum term':'90 days','Fee on resale gains':'10%'}}/>
 <p>Capital stays committed until resale after the minimum term. Resale prices can fall and losses are possible.</p>
 {step?<h2>Mock pledge recorded</h2>:<button className="primary" onClick={()=>next(1)}>Simulate commitment</button>}</>}
 <small>Fictional terms and reports · No lab affiliation</small></>
}
createRoot(document.getElementById('root')!).render(<App/>)
