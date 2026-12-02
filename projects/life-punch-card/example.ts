import { punchDB, type Card, type Challenge, type Completion, addDays, mondayOf, slotsForChallenge, todayKey, weekday } from './data';

const exampleCards = (now: string): Card[] => [
  { id: 'example-daily', title: 'A little each day', frequency: 'daily', activities: [{ id: 'example-whitening', label: 'Read a page', quantity: 1, allowedDays: [0,1,2,3,4,5,6] }], archived: false, origin: 'example', createdAt: now, updatedAt: now },
  { id: 'example-weekly', title: 'Things to try this week', frequency: 'weekly', activities: [
    { id: 'example-weigh', label: 'Try a new recipe', quantity: 1, allowedDays: [0,6] },
    { id: 'example-home', label: 'Tidy a drawer', quantity: 1, allowedDays: [0,1,2,3,4,5,6], milestones: ['Choose a drawer', 'Sort a small stack', 'Put things away', 'Enjoy the clear space'] },
    { id: 'example-openclaw', label: 'Take a short walk', quantity: 3, allowedDays: [0,1,2,3,4,5,6] },
    { id: 'example-conga', label: 'Practice a hobby', quantity: 2, allowedDays: [0,1,2,3,4,5,6] },
  ], archived: false, origin: 'example', createdAt: now, updatedAt: now },
  { id: 'example-stretch', title: 'Stretch break', frequency: 'daily', activities: [{ id: 'example-stretch-activity', label: 'Stretch for five minutes', quantity: 1, allowedDays: [0,1,2,3,4,5,6] }], archived: true, origin: 'example', createdAt: now, updatedAt: now },
  { id: 'example-journal', title: 'Make a sketch', frequency: 'daily', activities: [{ id: 'example-journal-activity', label: 'Sketch one thing', quantity: 1, allowedDays: [0,1,2,3,4,5,6] }], archived: true, origin: 'example', createdAt: now, updatedAt: now },
  { id: 'example-plan', title: 'Plan an outing', frequency: 'weekly', activities: [{ id: 'example-plan-activity', label: 'Pick a place to visit', quantity: 1, allowedDays: [0,1,2,3,4,5,6] }], archived: true, origin: 'example', createdAt: now, updatedAt: now },
];

// Refresh only known fictional records. Filing state and completed punches are never reset.
export async function ensureExampleCardBox() {
  await punchDB.transaction('rw', [punchDB.cards, punchDB.challenges, punchDB.slots, punchDB.settings], async () => {
    if ((await punchDB.settings.get('main'))?.origin !== 'example') return;
    const cards = await punchDB.cards.toArray();
    if (cards.some(card => card.origin === 'personal')) return;
    const now = new Date().toISOString();
    const templates = exampleCards(now);
    const byId = new Map(templates.map(card => [card.id, card]));
    const existing = new Map(cards.map(card => [card.id, card]));
    const changed: Card[] = [];
    for (const template of templates) {
      const old = existing.get(template.id);
      if (!old) { if (template.id !== 'example-daily' && template.id !== 'example-weekly') changed.push(template); continue; }
      if (old.origin !== 'example') continue;
      const next = { ...old, title: template.title, activities: template.activities };
      if (old.title !== next.title || JSON.stringify(old.activities) !== JSON.stringify(next.activities)) changed.push(next);
    }
    if (changed.length) await punchDB.cards.bulkPut(changed);

    const challenges = await punchDB.challenges.where('origin').equals('example').toArray();
    for (const challenge of challenges) {
      const next: Challenge = { ...challenge, activities: challenge.activities.map(source => {
        const card = byId.get(source.cardId);
        const activity = card?.activities.find(item => item.id === source.activity.id);
        return card && activity ? { ...source, cardTitle: card.title, activity: { ...source.activity, label: activity.label, ...(activity.milestones ? { milestones: activity.milestones } : {}) } } : source;
      }) };
      if (JSON.stringify(next.activities) !== JSON.stringify(challenge.activities)) await punchDB.challenges.put(next);
      const labels = new Map(slotsForChallenge(next).map(slot => [slot.id, slot]));
      const slots = await punchDB.slots.where('challengeId').equals(challenge.id).toArray();
      const updated = slots.flatMap(slot => {
        if (slot.origin !== 'example') return [];
        const template = labels.get(slot.id);
        return template && (slot.label !== template.label || slot.cardTitle !== template.cardTitle) ? [{ ...slot, label: template.label, cardTitle: template.cardTitle }] : [];
      });
      if (updated.length) await punchDB.slots.bulkPut(updated);
    }
    const standalone = (await punchDB.slots.where('origin').equals('example').toArray()).filter(slot => !slot.challengeId);
    const updatedStandalone = standalone.flatMap(slot => {
      const card = byId.get(slot.cardId);
      const activity = card?.activities.find(item => item.id === slot.activityId);
      return card && activity && (slot.label !== activity.label || slot.cardTitle !== card.title) ? [{ ...slot, label: activity.label, cardTitle: card.title }] : [];
    });
    if (updatedStandalone.length) await punchDB.slots.bulkPut(updatedStandalone);
  });
}

export async function seedExample() {
  await punchDB.transaction('rw', [punchDB.cards, punchDB.challenges, punchDB.slots, punchDB.completions, punchDB.settings], async () => {
    if (await punchDB.cards.count() || await punchDB.settings.count()) return;
    const today = todayKey(), start = mondayOf(addDays(today, -7));
    const now = new Date().toISOString();
    const cards = exampleCards(now);
    const challenge: Challenge = { id: 'example-challenge', title: 'Four weeks of follow-through', startDate: start, weeks: 4, timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone, activities: cards.filter(card => !card.archived).flatMap(card => card.activities.map(activity => ({ cardId: card.id, cardTitle: card.title, frequency: card.frequency, activity }))), base: { label: 'A slow Saturday morning', threshold: 38 }, stretch: { label: 'A weekend adventure', threshold: 50 }, origin: 'example', createdAt: now };
    const slots = slotsForChallenge(challenge);
    const completed: Completion[] = slots.filter(s => s.date < today && (s.weekIndex === 0 ? !s.id.endsWith(':3') : (s.frequency === 'daily' || s.ordinal === 1) && s.allowedDays.includes(weekday(today)))).map(s => ({ slotId: s.id, punchedAt: now, origin: 'example' }));
    await punchDB.cards.bulkAdd(cards); await punchDB.challenges.add(challenge); await punchDB.slots.bulkAdd(slots); await punchDB.completions.bulkAdd(completed); await punchDB.settings.put({ id: 'main', origin: 'example', sound: true });
  });
}
