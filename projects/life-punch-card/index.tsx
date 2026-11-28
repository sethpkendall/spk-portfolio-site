'use client';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Settings2 } from 'lucide-react';
import { useLiveQuery } from 'dexie-react-hooks';
import { addDays, canPunch, challengeCounts, endOfWeek, hasFutureWindow, id, materializeStandalone, mondayOf, parseKey, prizeStatus, punch, punchDB, replaceFromBackup, saveCard, slotsForChallenge, snapshot, todayKey, undo, validateBackup, validateCard, validateChallenge, type Activity, type Backup, type Card, type Challenge, type Slot } from './data';
import { ensureExampleCardBox, seedExample } from './example';
import CardBox from './CardBox';
import './style.css';

const days = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const allDays = [0,1,2,3,4,5,6];
const newActivity = (): Activity => ({ id: id(), label: '', quantity: 1, allowedDays: [...allDays] });
const pretty = (key: string) => parseKey(key).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' });
function playPunch() {
  try {
    const Context = window.AudioContext;
    if (!Context) return;
    const context = new Context();
    const start = context.currentTime;
    const noise = (offset: number, duration: number, cutoff: number, volume: number) => {
      const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * duration), context.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = (Math.random() * 2 - 1) * (1 - i / samples.length);
      const source = context.createBufferSource(), filter = context.createBiquadFilter(), gain = context.createGain();
      source.buffer = buffer;
      filter.type = 'bandpass'; filter.frequency.value = cutoff; filter.Q.value = .7;
      gain.gain.setValueAtTime(.001, start + offset);
      gain.gain.linearRampToValueAtTime(volume, start + offset + .004);
      gain.gain.exponentialRampToValueAtTime(.001, start + offset + duration);
      source.connect(filter); filter.connect(gain); gain.connect(context.destination);
      source.start(start + offset); source.stop(start + offset + duration);
    };
    const thud = context.createOscillator(), body = context.createGain();
    thud.type = 'triangle';
    thud.frequency.setValueAtTime(105, start + .034);
    thud.frequency.exponentialRampToValueAtTime(48, start + .16);
    body.gain.setValueAtTime(.001, start + .034);
    body.gain.linearRampToValueAtTime(.21, start + .043);
    body.gain.exponentialRampToValueAtTime(.001, start + .17);
    thud.connect(body); body.connect(context.destination);
    // The dry metal strike, low press, and short return click read as one ka-chunk.
    noise(0, .035, 2350, .22);
    noise(.035, .095, 640, .22);
    noise(.12, .035, 1750, .09);
    thud.start(start + .034); thud.stop(start + .17);
    thud.onended = () => { void context.close(); };
  } catch { /* Sound is optional; punching still works. */ }
}
function CardEditor({ initial, onClose, replaceExample }: { initial?: Card; onClose: () => void; replaceExample?: boolean }) {
  const [title, setTitle] = useState(initial?.title || '');
  const [frequency, setFrequency] = useState<'daily'|'weekly'>(initial?.frequency || 'daily');
  const [activities, setActivities] = useState<Activity[]>(initial?.activities.map(a => ({...a, allowedDays: [...a.allowedDays]})) || [newActivity()]);
  const [error, setError] = useState('');
  const update = (i: number, changes: Partial<Activity>) => setActivities(items => items.map((a, n) => n === i ? {...a, ...changes} : a));
  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      const now = new Date().toISOString();
      const card: Card = { id: initial?.id || id(), title: title.trim(), frequency, activities: activities.map(a => ({...a, label: a.label.trim()})), archived: initial?.archived || false, origin: 'personal', createdAt: initial?.createdAt || now, updatedAt: now };
      validateCard(card); await saveCard(card, replaceExample); onClose();
    } catch (e) { setError((e as Error).message); }
  };
  return createPortal(<div className="pc-overlay" role="presentation"><section className="pc-modal" role="dialog" aria-modal="true" aria-label={initial ? 'Edit card' : 'Create card'}>
    <div className="pc-modal-head"><div><span className="pc-kicker">YOUR NEXT CARD</span><h2>{initial ? 'Edit the card' : 'Make it yours'}</h2></div><button className="pc-text-button" onClick={onClose}>Close</button></div>
    <p className="pc-note">Your cards and punches stay in this browser only. They do not sync; export a backup in Settings if you want to keep a copy.</p>
    <form onSubmit={save} className="pc-form"><label>Card name<input required autoFocus value={title} onChange={e => setTitle(e.target.value)} placeholder="Morning ritual" /></label>
      <fieldset><legend>Repeat</legend><div className="pc-segment"><button type="button" aria-pressed={frequency === 'daily'} onClick={() => setFrequency('daily')}>Daily</button><button type="button" aria-pressed={frequency === 'weekly'} onClick={() => setFrequency('weekly')}>Weekly</button></div></fieldset>
      {activities.map((a,i) => <div className="pc-activity-form" key={a.id}><div className="pc-form-row"><label>Activity<input required value={a.label} onChange={e => update(i,{label:e.target.value})} placeholder="Something worth doing" /></label><label>Per {frequency === 'daily' ? 'day' : 'week'}<input type="number" min="1" max="99" step="1" required value={a.quantity} onChange={e => update(i,{quantity:Number(e.target.value)})} /></label></div>
        <fieldset><legend>{frequency === 'daily' ? 'Active days' : 'Punch on'}</legend><div className="pc-days">{days.map((d, n) => <button type="button" aria-pressed={a.allowedDays.includes(n)} key={d} onClick={() => update(i,{allowedDays: a.allowedDays.includes(n) ? a.allowedDays.filter(x => x !== n) : [...a.allowedDays,n].sort()})}>{d}</button>)}</div></fieldset>
        {activities.length > 1 && <button type="button" className="pc-text-button" onClick={() => setActivities(activities.filter((_,n)=> n!==i))}>Remove activity</button>}
      </div>)}
      <button type="button" className="pc-text-button" onClick={() => setActivities([...activities,newActivity()])}>+ Add activity</button>
      {error && <p role="alert" className="pc-error">{error}</p>}
      <button className="pc-primary" type="submit">{replaceExample ? 'Start my own card' : initial ? 'Save changes' : 'Create card'}</button>
    </form>
  </section></div>, document.body);
}
function ChallengeEditor({ cards, onClose }: { cards: Card[]; onClose: () => void }) {
  const [title,setTitle] = useState('My four-week challenge');
  const [start,setStart] = useState(todayKey()); const [weeks,setWeeks] = useState(4);
  const [selected,setSelected] = useState<string[]>(cards.flatMap(c => c.activities.map(a => `${c.id}/${a.id}`)));
  const [milestones,setMilestones] = useState<Record<string,string[]>>({});
  const [baseLabel,setBaseLabel] = useState(''); const [baseCount,setBaseCount] = useState('');
  const [stretchLabel,setStretchLabel] = useState(''); const [stretchCount,setStretchCount] = useState(''); const [error,setError] = useState('');
  const makeChallenge = (): Challenge => ({ id:id(), title, startDate:start, weeks, timeZone:Intl.DateTimeFormat().resolvedOptions().timeZone, origin:'personal', createdAt:new Date().toISOString(), activities: cards.flatMap(c => c.activities.filter(a => selected.includes(`${c.id}/${a.id}`)).map(a => ({cardId:c.id,cardTitle:c.title,frequency:c.frequency,activity:{...a,milestones: c.frequency === 'weekly' ? milestones[`${c.id}/${a.id}`] || a.milestones : undefined}}))), ...(baseLabel || baseCount ? {base:{label:baseLabel,threshold:Number(baseCount)}} : {}), ...(stretchLabel || stretchCount ? {stretch:{label:stretchLabel,threshold:Number(stretchCount)}} : {}) });
  const preview = useMemo(() => { try { return slotsForChallenge(makeChallenge()).length; } catch { return 0; } }, [cards,selected,start,weeks,milestones]);
  const save = async (e:React.FormEvent) => { e.preventDefault(); try { const challenge=makeChallenge(); const slots=validateChallenge(challenge,cards); if(!slots.length) throw new Error('Select activities.'); await (await import('./data')).activateChallenge(challenge,cards); onClose(); } catch(e) {setError((e as Error).message);} };
  return createPortal(<div className="pc-overlay"><section className="pc-modal" role="dialog" aria-modal="true" aria-label="Create challenge"><div className="pc-modal-head"><div><span className="pc-kicker">A BOUNDED RUN</span><h2>Set a challenge</h2></div><button className="pc-text-button" onClick={onClose}>Close</button></div><form className="pc-form" onSubmit={save}>
    <label>Challenge name<input required value={title} onChange={e=>setTitle(e.target.value)} /></label><div className="pc-form-row"><label>Start date<input type="date" required value={start} onChange={e=>setStart(e.target.value)} /></label><label>Weeks<input type="number" min="1" max="52" step="1" required value={weeks} onChange={e=>setWeeks(Number(e.target.value))} /></label></div>
    <fieldset><legend>Included activities</legend>{cards.flatMap(c => c.activities.map(a => {const key=`${c.id}/${a.id}`;return <div className="pc-select-activity" key={key}><label><input type="checkbox" checked={selected.includes(key)} onChange={e=>setSelected(e.target.checked?[...selected,key]:selected.filter(x=>x!==key))} /> {a.label} <small>· {c.title}</small></label>{selected.includes(key) && c.frequency==='weekly' && <details><summary>Week-specific milestone labels</summary>{Array.from({length: Math.max(0, Math.min(weeks,52))},(_,i)=><label key={i}>Week {i+1}<input value={(milestones[key]||a.milestones||[])[i]||''} placeholder={a.label} onChange={e=>setMilestones(m=>{const arr=[...(m[key]||a.milestones||[])];arr[i]=e.target.value;return {...m,[key]:arr};})} /></label>)}</details>}</div>}))}</fieldset>
    <p className="pc-total">{preview} prospective punches</p><div className="pc-form-row"><label>Base prize<input value={baseLabel} onChange={e=>setBaseLabel(e.target.value)} placeholder="A small treat" /></label><label>Punches needed<input type="number" min="1" max={preview} step="1" value={baseCount} onChange={e=>setBaseCount(e.target.value)} /></label></div><div className="pc-form-row"><label>Stretch prize<input value={stretchLabel} onChange={e=>setStretchLabel(e.target.value)} placeholder="A bigger reward" /></label><label>Punches needed<input type="number" min="1" max={preview} step="1" value={stretchCount} onChange={e=>setStretchCount(e.target.value)} /></label></div>
    <p className="pc-note">The schedule freezes when you start. Later card edits affect standalone periods, not this challenge.</p>{error && <p role="alert" className="pc-error">{error}</p>}<button type="submit" className="pc-primary">Start challenge</button></form></section></div>, document.body);
}
function SettingsPanel({ sound, onSound, onClose }: { sound:boolean; onSound:(value:boolean)=>void; onClose:()=>void }) {
  const [backup,setBackup] = useState<Backup|null>(null), [error,setError]=useState(''), [busy,setBusy]=useState(false);
  const exportBackup = async () => { const b=await snapshot(); const url=URL.createObjectURL(new Blob([JSON.stringify(b,null,2)],{type:'application/json'})); const link=document.createElement('a'); link.href=url; link.download=`punch-cards-${todayKey()}.json`;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000); };
  const choose = async (file?:File) => {setBackup(null);setError('');if(!file)return;try { const b=validateBackup(JSON.parse(await file.text()));setBackup(b); }catch(e){setError((e as Error).message);} };
  const restore = async () => {if(!backup)return;setBusy(true);try{await replaceFromBackup(backup);setBackup(null);onClose();}catch(e){setError((e as Error).message);}finally{setBusy(false);} };
  return createPortal(<div className="pc-overlay"><section className="pc-modal" role="dialog" aria-modal="true" aria-label="Settings and backup"><div className="pc-modal-head"><div><span className="pc-kicker">YOUR CARD BOX</span><h2>Settings & backup</h2></div><button className="pc-text-button" onClick={onClose}>Close</button></div><p className="pc-note">Your cards live only in this browser on this site. There is no account or automatic sync. Clearing browser data may erase them. Export a backup to keep a copy.</p><div className="pc-setting-row"><span>Punch sound</span><button className="pc-secondary" aria-pressed={sound} onClick={()=>onSound(!sound)}>{sound?'On':'Off'}</button></div><div className="pc-setting-row"><div><strong>Export</strong><p>Download every card, challenge, and punch.</p></div><button className="pc-secondary" onClick={exportBackup}>Download JSON</button></div><div className="pc-import"><label>Restore from JSON<input type="file" accept="application/json,.json" onChange={e=>choose(e.target.files?.[0])} /></label>{backup && <div className="pc-note" role="status"><strong>Ready to replace local data:</strong> {backup.cards.length} cards, {backup.challenges.length} challenges, {backup.slots.length} slots, {backup.completions.length} punches. This replaces all current punch-card records. <button disabled={busy} className="pc-primary" onClick={restore}>Confirm replacement</button></div>}{error && <p className="pc-error" role="alert">{error}</p>}</div></section></div>, document.body);
}
function PrizeLine({ prize, completed, remaining }: { prize:{label:string;threshold:number};completed:number;remaining:number }) { const result=prizeStatus(prize,completed,remaining);return <div className={`pc-prize pc-${result.status}`}><span className="pc-prize-icon" aria-hidden="true">✦</span><div><strong>{prize.label}</strong><small>{prize.threshold} punches · {result.status === 'earned' ? 'Earned' : result.status === 'attainable' ? `Attainable — ${result.needed} more needed` : `No longer attainable — ${result.needed} beyond remaining slots`}</small></div></div>; }
function PunchCardApp() {
  const cards=useLiveQuery(()=>punchDB.cards.toArray()); const challenges=useLiveQuery(()=>punchDB.challenges.toArray()); const slots=useLiveQuery(()=>punchDB.slots.toArray()); const completions=useLiveQuery(()=>punchDB.completions.toArray()); const settings=useLiveQuery(()=>punchDB.settings.get('main'));
  const [viewDate,setViewDate]=useState(todayKey()); const [currentDate,setCurrentDate]=useState(todayKey()); const [editor,setEditor]=useState<Card|true|false>(false);const [challengeEditor,setChallengeEditor]=useState(false);const [showSettings,setShowSettings]=useState(false);const [showCardBox,setShowCardBox]=useState(false);const [message,setMessage]=useState('');const [correction,setCorrection]=useState(false);
  const seeded=useRef(false);
  useEffect(()=>{if(cards && cards.length===0 && settings===undefined && !seeded.current){seeded.current=true;seedExample().catch(e=>setMessage((e as Error).message));}},[cards,settings]);
  useEffect(()=>{if(settings?.origin==='example' && cards){void ensureExampleCardBox().catch(e=>setMessage((e as Error).message));}},[cards,settings]);
  useEffect(()=>{const timer=setInterval(()=>setCurrentDate(todayKey()),30000);return ()=>clearInterval(timer);},[]);
  useEffect(()=>{if(mondayOf(viewDate)>=mondayOf(currentDate))setCorrection(false);},[viewDate,currentDate]);
  useEffect(()=>{if(cards?.length){void materializeStandalone(cards,viewDate).catch(e=>setMessage((e as Error).message));}},[cards,viewDate]);
  const all=slots||[], punched=new Set((completions||[]).map(c=>c.slotId));const activeCards=(cards||[]).filter(c=>!c.archived);const personalCards=activeCards.filter(c=>c.origin==='personal');
  const activeChallenge=(challenges||[]).find(c=>viewDate>=c.startDate && viewDate<=addDays(c.startDate,c.weeks*7-1)) || (challenges||[])[0];
  const challengeSlots=activeChallenge?all.filter(s=>s.challengeId===activeChallenge.id):[];
  const inChallenge=activeChallenge && viewDate>=activeChallenge.startDate && viewDate<=addDays(activeChallenge.startDate,activeChallenge.weeks*7-1);
  const challengeCardIds=new Set(inChallenge?activeChallenge.activities.map(a=>a.cardId):[]);const activeCardIds=new Set(activeCards.map(c=>c.id));
  const todaySlots=all.filter(s=>s.frequency==='daily' && s.date===viewDate && (s.challengeId===activeChallenge?.id && inChallenge || !s.challengeId && !challengeCardIds.has(s.cardId) && (activeCardIds.has(s.cardId) || viewDate<currentDate)));
  const weekStart=inChallenge ? addDays(activeChallenge.startDate,Math.floor((parseKey(viewDate).valueOf()-parseKey(activeChallenge.startDate).valueOf())/86400000/7)*7) : mondayOf(viewDate);
  const weekSlots=all.filter(s=>s.frequency==='weekly' && s.weekStart===weekStart && (s.challengeId===activeChallenge?.id && inChallenge || !s.challengeId && !challengeCardIds.has(s.cardId) && (activeCardIds.has(s.cardId) || viewDate<currentDate)));
  const counts=activeChallenge?challengeCounts(challengeSlots,completions||[],currentDate):null;
  const previousWeek=mondayOf(viewDate)<mondayOf(currentDate);
  const personalChallengeInUse=(challenges||[]).some(c=>c.origin==='personal' && currentDate>=c.startDate && currentDate<=addDays(c.startDate,c.weeks*7-1));
  const act=async(slot:Slot) => { try { if(punched.has(slot.id)) { await undo(slot.id);setMessage(`Undid ${slot.label}.`); } else { const corrected=correction && !hasFutureWindow(slot,currentDate);if(await punch(slot,currentDate,corrected)){if(settings?.sound && !window.matchMedia('(prefers-reduced-motion: reduce)').matches)playPunch();setMessage(`${slot.label} punched${corrected?' as a correction':''}.`);} } }catch(e){setMessage((e as Error).message);} };
  const renderSlots=(items:Slot[]) => items.length ? <div className="pc-slot-grid">{items.map(slot=>{const done=punched.has(slot.id), available=canPunch(slot,currentDate), past=!done && !hasFutureWindow(slot,currentDate);return <button key={slot.id} className={`pc-slot ${done?'is-done':''}`} onClick={()=>act(slot)} disabled={!done&&!available&&!(past&&correction)} aria-label={`${slot.label}${slot.ordinal>1?` ${slot.ordinal}`:''}: ${done?'punched, activate to undo': available?'open, activate to punch':past&&correction?'missed, activate to correct':'outside punch window'}`} aria-pressed={done}><span className="pc-slot-hole" aria-hidden="true">{done?'✦':'+'}</span><span className="pc-slot-title">{slot.label}{slot.ordinal>1?` · ${slot.ordinal}`:''}</span><small>{done?'PUNCHED':available?'PUNCH':past?'MISSED':'LATER'}</small></button>})}</div> : <p className="pc-empty-line">No assignments in this section.</p>;
  if(cards===undefined||challenges===undefined||slots===undefined||completions===undefined) return <div className="pc-app pc-loading">Opening your card box…</div>;
  return <main className="pc-app"><div className="pc-shell"><header className="pc-top"><div className="pc-brand"><button className="pc-brand-mark" aria-label="Play punch sound" title="Play punch sound" onClick={()=>{if(settings?.sound !== false) playPunch();}}>✳</button><div><span className="pc-kicker">A LITTLE MORE EVERY DAY</span><h1>Punch Cards</h1></div></div><button className="pc-top-action" aria-label="Settings and backup" title="Settings and backup" onClick={()=>setShowSettings(true)}><Settings2 size={21} strokeWidth={2.2} aria-hidden="true" /></button></header>
  {settings?.origin==='example' && <div className="pc-example-banner"><div><strong>Explore a sample card box</strong><p>These fictional punches show how a four-week challenge works. Ready to make it yours?</p></div><button className="pc-primary" onClick={()=>setEditor(true)}>Start my own card</button></div>}
  <div className={`pc-layout${inChallenge?' has-challenge':''}`}><div className="pc-left"><div className="pc-date-nav"><button aria-label="Previous day" onClick={()=>setViewDate(addDays(viewDate,-1))}>←</button><div><span className="pc-kicker">YOUR DAILY CARD</span><strong>{viewDate===currentDate?'Today':pretty(viewDate)}</strong></div><button aria-label="Next day" onClick={()=>setViewDate(addDays(viewDate,1))}>→</button></div>
    <div className="pc-week-nav"><button onClick={()=>setViewDate(addDays(viewDate,-7))}>← Previous week</button><button onClick={()=>setViewDate(currentDate)}>Today</button><button onClick={()=>setViewDate(addDays(viewDate,7))}>Next week →</button></div><section className="pc-paper pc-daily"><div className="pc-binding" aria-hidden="true"><span/><span/><span/></div><div className="pc-paper-head"><span>YOUR CARD</span><span>{todaySlots.filter(s=>punched.has(s.id)).length} / {todaySlots.length} PUNCHED</span></div><h2>Today&apos;s tasks</h2><p>One small action at a time. Press a circle to punch it through.</p>{renderSlots(todaySlots)}<div className="pc-anytime"><div className="pc-anytime-head"><h3>Anytime this week</h3><span>{weekSlots.filter(s=>punched.has(s.id)).length} / {weekSlots.length}</span></div>{renderSlots(weekSlots)}</div><div className="pc-paper-foot"><span>✳ KEEP GOING</span><span>{pretty(viewDate)}</span></div></section>
    {!activeCards.length && <div className="pc-empty-state"><h2>A fresh card is waiting.</h2><button className="pc-primary" onClick={()=>setEditor(true)}>Create a card</button></div>}
    <div className="pc-toolbar"><button className="pc-secondary" onClick={()=>setEditor(true)}>+ New card</button>{personalCards.length>0&&!personalChallengeInUse&&<button className="pc-challenge-action" onClick={()=>setChallengeEditor(true)}>✦ Add a personal challenge</button>}{previousWeek&&<button className="pc-secondary" aria-pressed={correction} onClick={()=>setCorrection(!correction)}>{correction?'Finish correcting':'Correct history'}</button>}</div><button className="pc-box-launch" onClick={()=>setShowCardBox(true)}>Open Card Box <span aria-hidden="true">→</span></button><p className="pc-guidance">Daily slots belong to one local day. Weekly slots can be punched once on an allowed day in their seven-day week. Edits affect future standalone periods; active challenges keep their original schedule.</p>
  </div>{inChallenge&&activeChallenge&&counts&&<aside className="pc-right"><section className="pc-side-card"><div className="pc-side-heading"><span className="pc-kicker">THE LONG GAME</span><span className="pc-star">✦</span></div><h2>{activeChallenge.title}</h2><p>{activeChallenge.weeks} weeks · from {pretty(activeChallenge.startDate)}</p><div className="pc-big-number">{counts.completed}<span> / {counts.total}</span></div><div className="pc-meter"><i style={{width:`${counts.total?counts.completed/counts.total*100:0}%`}} /></div><div className="pc-counts"><span>{counts.remaining} still available</span><span>{counts.missed} missed</span></div>{activeChallenge.base&&<PrizeLine prize={activeChallenge.base} completed={counts.completed} remaining={counts.remaining}/ >}{activeChallenge.stretch&&<PrizeLine prize={activeChallenge.stretch} completed={counts.completed} remaining={counts.remaining}/ >}{currentDate>endOfWeek(addDays(activeChallenge.startDate,(activeChallenge.weeks-1)*7))&&<p className="pc-note">Final review: {counts.completed} punches completed, {counts.missed} missed. Your standalone cards continue.</p>}</section></aside>}</div><div className="pc-status" role="status" aria-live="polite">{message}</div></div>
  {editor && <CardEditor initial={editor===true?undefined:editor} replaceExample={settings?.origin==='example' && editor===true} onClose={()=>setEditor(false)} />}{challengeEditor&&<ChallengeEditor cards={personalCards} onClose={()=>setChallengeEditor(false)}/ >}{showCardBox&&<CardBox cards={cards} onClose={()=>setShowCardBox(false)} onEdit={card=>{setShowCardBox(false);setEditor(card);}} onMessage={setMessage}/ >}{showSettings&&<SettingsPanel sound={settings?.sound??true} onSound={async value=>{await punchDB.settings.put({id:'main',origin:settings?.origin||'personal',sound:value});}} onClose={()=>setShowSettings(false)}/ >}</main>;
}

export default function LifePunchCard() {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return ready ? <PunchCardApp /> : <div className="pc-app pc-loading">Opening your card box…</div>;
}
