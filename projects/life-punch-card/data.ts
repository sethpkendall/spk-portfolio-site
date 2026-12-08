import Dexie, { type Table } from 'dexie';

export type Frequency = 'daily' | 'weekly';
export type Origin = 'example' | 'personal';
export type Activity = { id: string; label: string; quantity: number; allowedDays: number[]; milestones?: string[] };
export type Card = { id: string; title: string; frequency: Frequency; activities: Activity[]; archived: boolean; origin: Origin; createdAt: string; updatedAt: string; effectiveFrom?: string };
export type Prize = { label: string; threshold: number };
export type Challenge = { id: string; title: string; startDate: string; weeks: number; timeZone: string; activities: { cardId: string; cardTitle: string; frequency: Frequency; activity: Activity }[]; base?: Prize; stretch?: Prize; origin: Origin; createdAt: string };
export type Slot = { id: string; cardId: string; challengeId?: string; activityId: string; label: string; cardTitle: string; frequency: Frequency; date: string; weekStart: string; weekIndex: number; allowedDays: number[]; ordinal: number; origin: Origin };
export type Completion = { slotId: string; punchedAt: string; correctedAt?: string; origin: Origin };
export type Settings = { id: 'main'; origin: Origin; sound: boolean };
export type Backup = { format: 'life-punch-card'; version: 1; exportedAt: string; cards: Card[]; challenges: Challenge[]; slots: Slot[]; completions: Completion[]; settings: Settings[] };

export class PunchDB extends Dexie {
  cards!: Table<Card, string>;
  challenges!: Table<Challenge, string>;
  slots!: Table<Slot, string>;
  completions!: Table<Completion, string>;
  settings!: Table<Settings, string>;
  constructor() {
    super('LifePunchCardDB');
    this.version(1).stores({ cards: 'id, archived, origin', challenges: 'id, origin', slots: 'id, cardId, challengeId, date, weekStart, origin', completions: 'slotId, origin', settings: 'id' });
  }
}
export const punchDB = new PunchDB();

export const todayKey = (date = new Date()): string => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
export function parseKey(key: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) throw new Error('Use a valid YYYY-MM-DD date.');
  const d = new Date(`${key}T12:00:00Z`);
  if (Number.isNaN(d.valueOf()) || d.toISOString().slice(0, 10) !== key) throw new Error('Use a valid calendar date.');
  return d;
}
export const addDays = (key: string, days: number): string => { const d = parseKey(key); d.setUTCDate(d.getUTCDate() + days); return d.toISOString().slice(0, 10); };
export const weekday = (key: string): number => parseKey(key).getUTCDay();
export const mondayOf = (key: string): string => addDays(key, -((weekday(key) + 6) % 7));
export const endOfWeek = (start: string): string => addDays(start, 6);
export const id = () => crypto.randomUUID();

export function validateCard(card: Pick<Card, 'title' | 'frequency' | 'activities'>): void {
  if (!card.title.trim()) throw new Error('Name the card.');
  if (!['daily', 'weekly'].includes(card.frequency)) throw new Error('Choose daily or weekly.');
  if (!card.activities.length) throw new Error('Add at least one activity.');
  for (const a of card.activities) {
    if (!a.id || !a.label.trim()) throw new Error('Name each activity.');
    if (!Number.isSafeInteger(a.quantity) || a.quantity < 1 || a.quantity > 99) throw new Error('Quantity must be a whole number from 1 to 99.');
    if (!a.allowedDays.length || a.allowedDays.some(day => !Number.isInteger(day) || day < 0 || day > 6) || new Set(a.allowedDays).size !== a.allowedDays.length) throw new Error('Select valid, distinct weekdays.');
  }
}

export function slotsForCard(card: Card, date: string): Slot[] {
  const weekStart = mondayOf(date);
  const isDaily = card.frequency === 'daily';
  if (card.effectiveFrom && (isDaily ? date : weekStart) < card.effectiveFrom) return [];
  return card.activities.flatMap(a => {
    if (isDaily && !a.allowedDays.includes(weekday(date))) return [];
    return Array.from({ length: a.quantity }, (_, n) => ({ id: `standalone:${card.id}:${a.id}:${isDaily ? date : weekStart}:${n + 1}`, cardId: card.id, activityId: a.id, label: a.label, cardTitle: card.title, frequency: card.frequency, date: isDaily ? date : weekStart, weekStart, weekIndex: 0, allowedDays: [...a.allowedDays], ordinal: n + 1, origin: card.origin }));
  });
}
export function slotsForChallenge(challenge: Challenge): Slot[] {
  if (!Number.isSafeInteger(challenge.weeks) || challenge.weeks < 1 || challenge.weeks > 52) throw new Error('Challenge length must be 1–52 weeks.');
  parseKey(challenge.startDate);
  const slots: Slot[] = [];
  for (let week = 0; week < challenge.weeks; week++) {
    const start = addDays(challenge.startDate, week * 7);
    for (const source of challenge.activities) {
      const a = source.activity;
      if (source.frequency === 'daily') {
        for (let day = 0; day < 7; day++) {
          const date = addDays(start, day);
          if (!a.allowedDays.includes(weekday(date))) continue;
          for (let n = 1; n <= a.quantity; n++) slots.push({ id: `challenge:${challenge.id}:${source.cardId}:${a.id}:${week}:${day}:${n}`, cardId: source.cardId, challengeId: challenge.id, activityId: a.id, label: a.label, cardTitle: source.cardTitle, frequency: 'daily', date, weekStart: start, weekIndex: week, allowedDays: [...a.allowedDays], ordinal: n, origin: challenge.origin });
        }
      } else {
        for (let n = 1; n <= a.quantity; n++) slots.push({ id: `challenge:${challenge.id}:${source.cardId}:${a.id}:${week}:${n}`, cardId: source.cardId, challengeId: challenge.id, activityId: a.id, label: a.milestones?.[week]?.trim() || a.label, cardTitle: source.cardTitle, frequency: 'weekly', date: start, weekStart: start, weekIndex: week, allowedDays: [...a.allowedDays], ordinal: n, origin: challenge.origin });
      }
    }
  }
  return slots;
}
export function canPunch(slot: Slot, current: string): boolean {
  if (slot.frequency === 'daily') return slot.date === current;
  return current >= slot.weekStart && current <= endOfWeek(slot.weekStart) && slot.allowedDays.includes(weekday(current));
}
export function hasFutureWindow(slot: Slot, current: string): boolean {
  if (slot.frequency === 'daily') return slot.date >= current;
  for (let i = 0; i < 7; i++) { const date = addDays(slot.weekStart, i); if (date >= current && slot.allowedDays.includes(weekday(date))) return true; }
  return false;
}
export function prizeStatus(prize: Prize, completed: number, remaining: number) {
  return completed >= prize.threshold ? { status: 'earned' as const, needed: 0 } : completed + remaining >= prize.threshold ? { status: 'attainable' as const, needed: prize.threshold - completed } : { status: 'unattainable' as const, needed: prize.threshold - completed - remaining };
}
export function challengeCounts(slots: Slot[], completions: Completion[], current: string) {
  const punched = new Set(completions.map(c => c.slotId));
  const completed = slots.filter(s => punched.has(s.id)).length;
  const remaining = slots.filter(s => !punched.has(s.id) && hasFutureWindow(s, current)).length;
  return { completed, remaining, missed: slots.length - completed - remaining, total: slots.length };
}
export function validateChallenge(challenge: Challenge, cards: Card[]): Slot[] {
  if (!challenge.title.trim()) throw new Error('Name the challenge.');
  if (!challenge.activities.length) throw new Error('Select at least one activity.');
  const cardIds = new Set(cards.filter(c => !c.archived).map(c => c.id));
  for (const source of challenge.activities) {
    if (!cardIds.has(source.cardId)) throw new Error('A selected card is unavailable.');
    validateCard({ title: source.cardTitle, frequency: source.frequency, activities: [source.activity] });
  }
  const slots = slotsForChallenge(challenge);
  if (!slots.length) throw new Error('The schedule has no punches.');
  for (const p of [challenge.base, challenge.stretch]) if (p && (!p.label.trim() || !Number.isSafeInteger(p.threshold) || p.threshold < 1 || p.threshold > slots.length)) throw new Error(`Prize thresholds must be whole numbers from 1 to ${slots.length}.`);
  if (challenge.base && challenge.stretch && challenge.stretch.threshold <= challenge.base.threshold) throw new Error('Stretch prize must require more punches than base prize.');
  return slots;
}

export async function materializeStandalone(cards: Card[], date: string): Promise<Slot[]> {
  const generated = cards.filter(c => !c.archived).flatMap(c => slotsForCard(c, date));
  await punchDB.transaction('rw', punchDB.slots, async () => {
    const existing = new Set((await punchDB.slots.bulkGet(generated.map(s => s.id))).filter(Boolean).map(s => s!.id));
    await punchDB.slots.bulkAdd(generated.filter(s => !existing.has(s.id)));
  });
  return generated;
}
export async function punch(slot: Slot, current = todayKey(), correction = false): Promise<boolean> {
  if (!correction && !canPunch(slot, current)) throw new Error('This punch window is closed. Use history correction for a past slot.');
  return punchDB.transaction('rw', punchDB.completions, async () => {
    if (await punchDB.completions.get(slot.id)) return false;
    await punchDB.completions.add({ slotId: slot.id, punchedAt: new Date().toISOString(), ...(correction ? { correctedAt: new Date().toISOString() } : {}), origin: slot.origin });
    return true;
  });
}
export async function undo(slotId: string) { await punchDB.completions.delete(slotId); }
export async function activateChallenge(challenge: Challenge, cards: Card[]) {
  const slots = validateChallenge(challenge, cards);
  await punchDB.transaction('rw', punchDB.challenges, punchDB.slots, async () => {
    if (await punchDB.challenges.get(challenge.id)) throw new Error('Challenge already activated.');
    await punchDB.challenges.add(challenge);
    await punchDB.slots.bulkAdd(slots);
  });
}
export async function saveCard(card: Card, replaceExample = false) {
  validateCard(card);
  await punchDB.transaction('rw', [punchDB.cards, punchDB.challenges, punchDB.slots, punchDB.completions, punchDB.settings], async () => {
    const old = await punchDB.cards.get(card.id);
    if (old && old.updatedAt !== card.updatedAt) {
      const boundary = card.frequency === 'daily' ? addDays(todayKey(), 1) : addDays(mondayOf(todayKey()), 7);
      card.effectiveFrom = boundary;
      const future = (await punchDB.slots.where('cardId').equals(card.id).toArray()).filter(s => !s.challengeId && s.date >= boundary);
      const punched = new Set((await punchDB.completions.bulkGet(future.map(s => s.id))).filter(Boolean).map(c => c!.slotId));
      await punchDB.slots.bulkDelete(future.filter(s => !punched.has(s.id)).map(s => s.id));
    }
    if (replaceExample) {
      const exampleSlotIds = (await punchDB.slots.where('origin').equals('example').primaryKeys()) as string[];
      await punchDB.completions.bulkDelete(exampleSlotIds);
      await punchDB.slots.where('origin').equals('example').delete();
      await punchDB.challenges.where('origin').equals('example').delete();
      await punchDB.cards.where('origin').equals('example').delete();
    }
    await punchDB.cards.put(card);
    await punchDB.settings.put({ id: 'main', origin: 'personal', sound: (await punchDB.settings.get('main'))?.sound ?? true });
  });
}
export async function snapshot(): Promise<Backup> { return { format: 'life-punch-card', version: 1, exportedAt: new Date().toISOString(), cards: await punchDB.cards.toArray(), challenges: await punchDB.challenges.toArray(), slots: await punchDB.slots.toArray(), completions: await punchDB.completions.toArray(), settings: await punchDB.settings.toArray() }; }
export function validateBackup(value: unknown): Backup {
  if (!value || typeof value !== 'object') throw new Error('Invalid backup file.');
  const b = value as Backup;
  if (b.format !== 'life-punch-card' || b.version !== 1 || !['cards','challenges','slots','completions','settings'].every(k => Array.isArray((b as unknown as Record<string, unknown>)[k]))) throw new Error('Unsupported or incomplete backup.');
  const unique = (ids: string[]) => ids.every((x, i) => typeof x === 'string' && x.length > 0 && ids.indexOf(x) === i);
  if (!unique(b.cards.map(x => x.id)) || !unique(b.challenges.map(x => x.id)) || !unique(b.slots.map(x => x.id)) || !unique(b.completions.map(x => x.slotId))) throw new Error('Backup contains duplicate or invalid IDs.');
  const cards = new Set(b.cards.map(c => c.id)), challenges = new Set(b.challenges.map(c => c.id)), slots = new Set(b.slots.map(s => s.id));
  for (const c of b.cards) { validateCard(c); if (!['example', 'personal'].includes(c.origin) || typeof c.archived !== 'boolean') throw new Error('Invalid card data.'); }
  for (const c of b.challenges) { parseKey(c.startDate); if (!Number.isInteger(c.weeks) || c.weeks < 1 || c.weeks > 52 || !Array.isArray(c.activities)) throw new Error('Invalid challenge data.'); if (c.activities.some(a => !cards.has(a.cardId))) throw new Error('Challenge references a missing card.'); }
  for (const s of b.slots) { parseKey(s.date); parseKey(s.weekStart); if (!cards.has(s.cardId) || (s.challengeId && !challenges.has(s.challengeId)) || !['daily','weekly'].includes(s.frequency) || !Array.isArray(s.allowedDays) || s.allowedDays.some(d => !Number.isInteger(d) || d < 0 || d > 6)) throw new Error('Invalid slot or missing card/challenge.'); }
  if (b.completions.some(c => !slots.has(c.slotId) || !Number.isFinite(Date.parse(c.punchedAt)))) throw new Error('Invalid completion or missing slot.');
  if (b.settings.length > 1 || b.settings.some(s => s.id !== 'main' || !['example','personal'].includes(s.origin) || typeof s.sound !== 'boolean')) throw new Error('Invalid settings.');
  return b;
}
export async function replaceFromBackup(backup: Backup) {
  validateBackup(backup);
  await punchDB.transaction('rw', [punchDB.cards, punchDB.challenges, punchDB.slots, punchDB.completions, punchDB.settings], async () => {
    await Promise.all([punchDB.completions.clear(), punchDB.slots.clear(), punchDB.challenges.clear(), punchDB.cards.clear(), punchDB.settings.clear()]);
    await punchDB.cards.bulkAdd(backup.cards); await punchDB.challenges.bulkAdd(backup.challenges); await punchDB.slots.bulkAdd(backup.slots); await punchDB.completions.bulkAdd(backup.completions); await punchDB.settings.bulkAdd(backup.settings);
  });
}
