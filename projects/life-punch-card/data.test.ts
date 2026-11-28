import 'fake-indexeddb/auto';
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { addDays, canPunch, challengeCounts, hasFutureWindow, id, mondayOf, prizeStatus, punch, punchDB, replaceFromBackup, saveCard, slotsForCard, slotsForChallenge, snapshot, todayKey, undo, validateBackup, validateCard, validateChallenge, type Card, type Challenge } from './data';

const now = new Date().toISOString();
const card = (frequency:'daily'|'weekly', quantity=1, allowedDays=[0,1,2,3,4,5,6]):Card => ({ id:id(), title:'Card', frequency, activities:[{id:id(),label:'Activity',quantity,allowedDays}], archived:false, origin:'personal', createdAt:now, updatedAt:now });
const challenge = (cards:Card[], startDate='2026-11-23', weeks=4):Challenge => ({id:id(),title:'Run',startDate,weeks,timeZone:'America/Los_Angeles',activities:cards.flatMap(c=>c.activities.map(activity=>({cardId:c.id,cardTitle:c.title,frequency:c.frequency,activity:{...activity}}))),origin:'personal',createdAt:now});
beforeEach(async()=>{await punchDB.transaction('rw',[punchDB.cards,punchDB.challenges,punchDB.slots,punchDB.completions,punchDB.settings],async()=>{await punchDB.completions.clear();await punchDB.slots.clear();await punchDB.challenges.clear();await punchDB.cards.clear();await punchDB.settings.clear();});});
test('local dates roll over calendar and DST; weekly weekend slot is singular',()=>{
 assert.equal(addDays('2026-03-08',1),'2026-03-09');assert.equal(mondayOf('2026-03-08'),'2026-03-02');
 const daily=slotsForCard(card('daily'),'2026-03-08')[0]; assert.equal(canPunch(daily,'2026-03-08'),true);assert.equal(canPunch(daily,'2026-03-09'),false);
 const weekly=slotsForCard(card('weekly',1,[0,6]),'2026-03-02')[0];assert.equal(canPunch(weekly,'2026-03-06'),false);assert.equal(canPunch(weekly,'2026-03-07'),true);assert.equal(canPunch(weekly,'2026-03-08'),true);assert.equal(hasFutureWindow(weekly,'2026-03-09'),false);
});
test('four-week fixture makes 56 stable slots with week labels and frozen snapshot',()=>{
 const daily=card('daily');const weekly=card('weekly');weekly.activities=[{id:id(),label:'Recipe',quantity:1,allowedDays:[0,6]},{id:id(),label:'Tidy',quantity:1,allowedDays:[0,1,2,3,4,5,6],milestones:['Choose','Sort','Put away','Enjoy']},{id:id(),label:'Walk',quantity:3,allowedDays:[0,1,2,3,4,5,6]},{id:id(),label:'Hobby',quantity:2,allowedDays:[0,1,2,3,4,5,6]}];
 const run=challenge([daily,weekly]);const slots=validateChallenge(run,[daily,weekly]);assert.equal(slots.length,56);assert.equal(new Set(slots.map(s=>s.id)).size,56);assert.deepEqual(slots.filter(s=>s.activityId===weekly.activities[1].id).map(s=>s.label),['Choose','Sort','Put away','Enjoy']);weekly.activities[1].label='Changed';assert.equal(slots[0].label,'Activity');assert.equal(slots.some(s=>s.label==='Changed'),false);
});
test('punch is idempotent, undo reverses; past punch requires correction',async()=>{
 const c=card('daily'), s=slotsForCard(c,'2026-11-23')[0];await punchDB.slots.add(s);assert.equal(await punch(s,'2026-11-23'),true);assert.equal(await punch(s,'2026-11-23'),false);assert.equal(await punchDB.completions.count(),1);await undo(s.id);assert.equal(await punchDB.completions.count(),0);await assert.rejects(punch(s,'2026-11-24'));assert.equal(await punch(s,'2026-11-24',true),true);assert.ok((await punchDB.completions.get(s.id))?.correctedAt);
});
test('prize status follows finite opportunities and correction',()=>{
 const c=card('weekly',2);const run=challenge([c],'2026-11-23',1);const slots=slotsForChallenge(run);let counts=challengeCounts(slots,[],'2026-11-23');assert.deepEqual(counts,{completed:0,remaining:2,missed:0,total:2});assert.equal(prizeStatus({label:'Base',threshold:2},counts.completed,counts.remaining).status,'attainable');counts=challengeCounts(slots,[],'2026-11-30');assert.equal(prizeStatus({label:'Base',threshold:2},counts.completed,counts.remaining).status,'unattainable');counts=challengeCounts(slots,slots.map(s=>({slotId:s.id,punchedAt:now,origin:'personal'})),'2026-11-30');assert.equal(prizeStatus({label:'Base',threshold:2},counts.completed,counts.remaining).status,'earned');
});
test('backup round-trip and invalid replacement preserves data',async()=>{
 const c=card('daily');await saveCard(c);const s=slotsForCard(c,'2026-11-23')[0];await punchDB.slots.add(s);await punch(s,'2026-11-23');const b=await snapshot();await punchDB.cards.clear();await replaceFromBackup(b);assert.equal(await punchDB.cards.count(),1);assert.equal(await punchDB.completions.count(),1);const corrupt={...b,completions:[...b.completions,{slotId:'missing',punchedAt:now,origin:'personal'}]};assert.throws(()=>validateBackup(corrupt));await assert.rejects(replaceFromBackup(corrupt as typeof b));assert.equal(await punchDB.cards.count(),1);
});
test('card validation rejects zero and fractional quantities; prize validation blocks invalid thresholds',()=>{
 const c=card('daily',0);assert.throws(()=>validateCard(c));c.activities[0].quantity=1.5;assert.throws(()=>validateCard(c));c.activities[0].quantity=1;const run=challenge([c]);run.base={label:'Base',threshold:28};run.stretch={label:'Stretch',threshold:28};assert.throws(()=>validateChallenge(run,[c]));
});
test('separate database never opens or imports legacy GoalKeeperDB',async()=>{
 assert.equal(punchDB.name,'LifePunchCardDB');
 assert.equal((await indexedDB.databases()).some(d=>d.name==='GoalKeeperDB'),false);
 const c=card('daily');await saveCard(c);assert.equal((await indexedDB.databases()).some(d=>d.name==='GoalKeeperDB'),false);
});
test('example takeover is atomic and leaves personal records alone',async()=>{
 const {seedExample,ensureExampleCardBox}=await import('./example');await seedExample();assert.equal(await punchDB.cards.count(),5);const exampleSlots=await punchDB.slots.count();assert.equal(exampleSlots,56);assert.ok((await punchDB.completions.count())>0);
 const examplePunches=await punchDB.completions.count();await punchDB.cards.bulkDelete(['example-stretch','example-journal','example-plan']);await ensureExampleCardBox();await ensureExampleCardBox();assert.equal(await punchDB.cards.count(),5);assert.equal(await punchDB.completions.count(),examplePunches);
 const c=card('daily');await saveCard(c,true);assert.deepEqual((await punchDB.cards.toArray()).map(x=>x.id),[c.id]);assert.equal(await punchDB.challenges.count(),0);assert.equal(await punchDB.slots.where('origin').equals('example').count(),0);assert.equal((await punchDB.settings.get('main'))?.origin,'personal');
 await seedExample();await ensureExampleCardBox();assert.equal(await punchDB.cards.count(),1);
});
test('example refresh replaces old goal labels without resetting punches or filing state',async()=>{
 const {seedExample,ensureExampleCardBox}=await import('./example');await seedExample();
 const beforePunches=await punchDB.completions.toArray();
 const daily=await punchDB.cards.get('example-daily');assert.ok(daily);
 await punchDB.cards.put({...daily,title:'Old sample card',activities:[{...daily.activities[0],label:'Old sample task'}],archived:true});
 const run=await punchDB.challenges.get('example-challenge');assert.ok(run);
 await punchDB.challenges.put({...run,activities:run.activities.map(source=>source.cardId==='example-daily'?{...source,cardTitle:'Old sample card',activity:{...source.activity,label:'Old sample task'}}:source)});
 const oldSlot=(await punchDB.slots.where('cardId').equals('example-daily').first());assert.ok(oldSlot);
 await punchDB.slots.put({...oldSlot,label:'Old sample task',cardTitle:'Old sample card'});
 await ensureExampleCardBox();
 assert.equal((await punchDB.cards.get('example-daily'))?.title,'A little each day');
 assert.equal((await punchDB.cards.get('example-daily'))?.archived,true);
 assert.equal((await punchDB.challenges.get('example-challenge'))?.activities[0].activity.label,'Read a page');
 assert.equal((await punchDB.slots.get(oldSlot.id))?.label,'Read a page');
 assert.deepEqual(await punchDB.completions.toArray(),beforePunches);
 const personal=card('daily');await punchDB.cards.add(personal);await punchDB.cards.update('example-daily',{title:'Leave alone'});await ensureExampleCardBox();
 assert.equal((await punchDB.cards.get('example-daily'))?.title,'Leave alone');
});
test('card edits preserve current standalone slots and refresh later periods',async()=>{
 const c=card('daily');await saveCard(c);const {materializeStandalone}=await import('./data');await materializeStandalone([c],todayKey());const todaySlots=await punchDB.slots.where('date').equals(todayKey()).toArray();assert.equal(todaySlots.length,1);
 const changed={...c,title:'Changed card',activities:[{...c.activities[0],label:'Changed activity'}],updatedAt:new Date(Date.now()+1000).toISOString()};await saveCard(changed);assert.equal((await punchDB.slots.get(todaySlots[0].id))?.label,'Activity');assert.equal(slotsForCard(changed,todayKey()).length,0);const later=addDays(todayKey(),1);assert.equal(slotsForCard(changed,later)[0].label,'Changed activity');
});
