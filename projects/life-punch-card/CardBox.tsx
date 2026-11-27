'use client';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { punchDB, type Card, type Frequency } from './data';

type Motion = { id: string; kind: 'filing' | 'unfiling' } | null;

export default function CardBox({ cards, onClose, onEdit, onMessage }: { cards: Card[]; onClose: () => void; onEdit: (card: Card) => void; onMessage: (message: string) => void }) {
  const [frequency, setFrequency] = useState<Frequency>('daily');
  const [index, setIndex] = useState(0);
  const [flip, setFlip] = useState<'forward' | 'backward'>('forward');
  const [motion, setMotion] = useState<Motion>(null);
  const [returning, setReturning] = useState<string | null>(null);
  const [error, setError] = useState('');
  const closeRef = useRef<HTMLButtonElement>(null);
  const inactive = useMemo(() => cards.filter(card => card.frequency === frequency && card.archived), [cards, frequency]);
  const current = inactive[Math.min(index, inactive.length - 1)];
  const active = cards.filter(card => !card.archived);

  useEffect(() => {
    closeRef.current?.focus();
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    // A filing action still completes if the owner closes the box during its animation.
    return () => { document.body.style.overflow = previous; };
  }, []);
  useEffect(() => { if (index >= inactive.length) setIndex(Math.max(0, inactive.length - 1)); }, [inactive.length, index]);
  useEffect(() => { if (returning) { const position = inactive.findIndex(card => card.id === returning); if (position >= 0 && position !== index) setIndex(position); } }, [returning, inactive, index]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Escape') { event.preventDefault(); onClose(); }
    if (event.key !== 'Tab') return;
    const focusable = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), [tabindex]:not([tabindex="-1"])'));
    if (!focusable.length) return;
    if (event.shiftKey && document.activeElement === focusable[0]) { event.preventDefault(); focusable[focusable.length - 1].focus(); }
    if (!event.shiftKey && document.activeElement === focusable[focusable.length - 1]) { event.preventDefault(); focusable[0].focus(); }
  };
  const changeTab = (next: Frequency) => { setFrequency(next); setIndex(0); setFlip('forward'); setReturning(null); };
  const tabKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const next: Frequency = event.key === 'Home' ? 'daily' : event.key === 'End' ? 'weekly' : frequency === 'daily' ? 'weekly' : 'daily';
    changeTab(next);
    document.getElementById(`pc-cardbox-tab-${next}`)?.focus();
  };
  const turn = (step: number) => { if (inactive.length < 2) return; setFlip(step > 0 ? 'forward' : 'backward'); setIndex((index + step + inactive.length) % inactive.length); setReturning(null); };
  const file = (card: Card, activate: boolean) => {
    if (motion) return;
    setError('');
    setMotion({ id: card.id, kind: activate ? 'filing' : 'unfiling' });
    setTimeout(async () => {
      try {
        await punchDB.cards.update(card.id, { archived: !activate, updatedAt: new Date().toISOString() });
        if (!activate) {
          setFrequency(card.frequency);
          setIndex(0);
          setReturning(card.id);
        }
        onMessage(`${card.title} ${activate ? 'filed into Active cards' : 'returned to the card box'}.`);
      } catch (cause) { setError((cause as Error).message); }
      finally { setMotion(null); }
    }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 360);
  };
  const cardBody = (card: Card) => <>
    <span className="pc-kicker">{card.frequency.toUpperCase()} CARD · {card.origin === 'example' ? 'SAMPLE' : 'PERSONAL'}</span>
    <h3>{card.title}</h3>
    <ul>{card.activities.map(activity => <li key={activity.id}><strong>{activity.label}</strong><span>{activity.quantity} per {card.frequency === 'daily' ? 'day' : 'week'}</span></li>)}</ul>
  </>;

  return createPortal(<div className="pc-overlay pc-box-overlay" onKeyDown={onKeyDown}><section className="pc-modal pc-box-modal" role="dialog" aria-modal="true" aria-label="Card Box">
    <div className="pc-modal-head"><div><span className="pc-kicker">YOUR COLLECTION</span><h2>Card Box</h2></div><button ref={closeRef} className="pc-text-button" onClick={onClose}>Close</button></div>
    <p className="pc-box-intro">Flip through the cards you have put away. File one into Active cards to bring it back into use.</p>
    <div className="pc-box-tabs" role="tablist" aria-label="Card frequency">{(['daily','weekly'] as const).map(tab => <button key={tab} id={`pc-cardbox-tab-${tab}`} type="button" role="tab" aria-controls="pc-cardbox-tray" aria-selected={frequency === tab} tabIndex={frequency === tab ? 0 : -1} onKeyDown={tabKeyDown} onClick={() => changeTab(tab)}>{tab === 'daily' ? 'Daily cards' : 'Weekly cards'} <span>{cards.filter(card => card.frequency === tab && card.archived).length}</span></button>)}</div>
    <div className="pc-rolodex" id="pc-cardbox-tray" role="tabpanel" aria-labelledby={`pc-cardbox-tab-${frequency}`}>
      <div className="pc-rolodex-rail" aria-hidden="true"><span /><span /><span /></div>
      {current ? <div key={`${current.id}-${flip}-${index}`} className={`pc-rolodex-card is-${flip}${motion?.id === current.id && motion.kind === 'filing' ? ' is-filing' : ''}${returning === current.id ? ' is-returning' : ''}`}>
        {cardBody(current)}
        <div className="pc-box-card-actions"><button className="pc-primary" disabled={!!motion} onClick={() => file(current, true)}>Activate card</button>{current.origin === 'personal' && <button className="pc-text-button" onClick={() => onEdit(current)}>Edit</button>}</div>
      </div> : <div className="pc-rolodex-empty" role="status">No inactive {frequency} cards. Deactivate a card below to put it in this tray.</div>}
      <div className="pc-rolodex-controls"><button disabled={inactive.length < 2 || !!motion} aria-label="Previous card" onClick={() => turn(-1)}>←</button><span aria-live="polite">{inactive.length ? `${Math.min(index + 1, inactive.length)} of ${inactive.length}` : 'Empty tray'}</span><button disabled={inactive.length < 2 || !!motion} aria-label="Next card" onClick={() => turn(1)}>→</button></div>
    </div>
    <section className="pc-active-file" aria-label="Active cards"><div className="pc-active-file-head"><span className="pc-kicker">FILED FOR USE</span><h3>Active cards <span>{active.length}</span></h3></div>
      {(['daily','weekly'] as const).map(group => <div className="pc-active-group" key={group}><h4>{group === 'daily' ? 'Daily' : 'Weekly'}</h4>{active.filter(card => card.frequency === group).length ? active.filter(card => card.frequency === group).map(card => <div key={card.id} className={`pc-active-row${motion?.id === card.id && motion.kind === 'unfiling' ? ' is-unfiling' : ''}`}><div><strong>{card.title}</strong><small>{card.activities.length} {card.activities.length === 1 ? 'activity' : 'activities'}{card.origin === 'example' ? ' · Sample' : ''}</small></div>{card.origin === 'personal' && <button className="pc-text-button" onClick={() => onEdit(card)}>Edit</button>}<button className="pc-secondary" disabled={!!motion} onClick={() => file(card, false)}>Deactivate</button></div>) : <p className="pc-active-empty">No active {group} cards.</p>}</div>)}
    </section>{error && <p className="pc-error" role="alert">{error}</p>}
  </section></div>, document.body);
}
