import { punchDB, type Card, type Challenge, type Completion, activateChallenge, addDays, id, mondayOf, slotsForChallenge, todayKey, weekday } from './data';

const inactiveExamples = (now: string): Card[] => [
  { id: 'example-stretch', title: 'Evening stretch', frequency: 'daily', activities: [{ id: 'example-stretch-activity', label: 'Five-minute stretch', quantity: 1, allowedDays: [0,1,2,3,4,5,6] }], archived: true, origin: 'example', createdAt: now, updatedAt: now },
  { id: 'example-journal', title: 'Write one line', frequency: 'daily', activities: [{ id: 'example-journal-activity', label: 'Journal line', quantity: 1, allowedDays: [0,1,2,3,4,5,6] }], archived: true, origin: 'example', createdAt: now, updatedAt: now },
  { id: 'example-plan', title: 'Plan the week', frequency: 'weekly', activities: [{ id: 'example-plan-activity', label: 'Weekly plan', quantity: 1, allowedDays: [0,1,2,3,4,5,6] }], archived: true, origin: 'example', createdAt: now, updatedAt: now },
];

export async function ensureExampleCardBox() {
  await punchDB.transaction('rw', [punchDB.cards, punchDB.settings], async () => {
    if ((await punchDB.settings.get('main'))?.origin !== 'example') return;
    const cards = await punchDB.cards.toArray();
    if (cards.some(card => card.origin === 'personal')) return;
    const existing = new Set(cards.map(card => card.id));
    const missing = inactiveExamples(new Date().toISOString()).filter(card => !existing.has(card.id));
    if (missing.length) await punchDB.cards.bulkAdd(missing);
  });
}

export async function seedExample() {
  await punchDB.transaction('rw', [punchDB.cards, punchDB.challenges, punchDB.slots, punchDB.completions, punchDB.settings], async () => {
    if (await punchDB.cards.count() || await punchDB.settings.count()) return;
    const today = todayKey(), start = mondayOf(addDays(today, -7));
    const now = new Date().toISOString();
    const cards: Card[] = [
      { id: 'example-daily', title: 'Daily rituals', frequency: 'daily', activities: [{ id: 'example-whitening', label: 'Teeth whitening', quantity: 1, allowedDays: [0,1,2,3,4,5,6] }], archived: false, origin: 'example', createdAt: now, updatedAt: now },
      { id: 'example-weekly', title: 'Weekly commitments', frequency: 'weekly', activities: [
        { id: 'example-weigh', label: 'Weekend weigh-in', quantity: 1, allowedDays: [0,6] },
        { id: 'example-home', label: 'Home project', quantity: 1, allowedDays: [0,1,2,3,4,5,6], milestones: ['Choose the project', 'Gather supplies', 'Build the first piece', 'Finish and celebrate'] },
        { id: 'example-openclaw', label: 'OpenClaw session', quantity: 3, allowedDays: [0,1,2,3,4,5,6] },
        { id: 'example-conga', label: 'Conga session', quantity: 2, allowedDays: [0,1,2,3,4,5,6] },
      ], archived: false, origin: 'example', createdAt: now, updatedAt: now },
      ...inactiveExamples(now),
    ];
    const challenge: Challenge = { id: 'example-challenge', title: 'Four weeks of follow-through', startDate: start, weeks: 4, timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone, activities: cards.filter(card => !card.archived).flatMap(card => card.activities.map(activity => ({ cardId: card.id, cardTitle: card.title, frequency: card.frequency, activity }))), base: { label: 'A slow Saturday morning', threshold: 38 }, stretch: { label: 'A weekend adventure', threshold: 50 }, origin: 'example', createdAt: now };
    const slots = slotsForChallenge(challenge);
    const completed: Completion[] = slots.filter(s => s.date < today && (s.weekIndex === 0 ? !s.id.endsWith(':3') : (s.frequency === 'daily' || s.ordinal === 1) && s.allowedDays.includes(weekday(today)))).map(s => ({ slotId: s.id, punchedAt: now, origin: 'example' }));
    await punchDB.cards.bulkAdd(cards); await punchDB.challenges.add(challenge); await punchDB.slots.bulkAdd(slots); await punchDB.completions.bulkAdd(completed); await punchDB.settings.put({ id: 'main', origin: 'example', sound: true });
  });
}
