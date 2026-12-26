import { createPlan, SPLITS, LEVELS, WEEKS } from './generator.js';

const START = { days: 4, level: 'intermediate', week: 1, cycle: 1, done: {}, drafts: {}, log: [] };
const isObject = x => x !== null && typeof x === 'object' && !Array.isArray(x);

// Übernimmt nur gültige Werte, damit ein alter oder kaputter Speicherstand die App nie blockiert
export function restore(saved) {
  const s = isObject(saved) ? saved : {}, out = structuredClone(START);
  if (Object.hasOwn(SPLITS, s.days)) out.days = Number(s.days);
  if (Object.hasOwn(LEVELS, s.level)) out.level = s.level;
  if (Number.isInteger(s.week) && s.week >= 1 && s.week <= WEEKS) out.week = s.week;
  if (Number.isInteger(s.cycle) && s.cycle >= 1) out.cycle = s.cycle;
  if (isObject(s.done)) out.done = Object.fromEntries(Object.entries(s.done).filter(([, v]) => Array.isArray(v)));
  if (isObject(s.drafts)) out.drafts = s.drafts;
  if (Array.isArray(s.log)) out.log = s.log.filter(l => isObject(l) && isObject(l.sets));
  return out;
}

export const isDone = (state, key) => (state.done[state.week] ?? []).includes(key);
const draftId = (state, key) => `${state.week}-${key}`;
const entryOf = (state, key) => state.log.find(l => l.cycle === state.cycle && l.week === state.week && l.key === key);

// Letzte erledigten Sätze dieser Übung aus einem anderen Training
export function lastSets(state, id, key) {
  const current = entryOf(state, key);
  return state.log.findLast(l => l !== current && l.sets[id]?.length)?.sets[id];
}

// Sätze einer Übung zum Eintragen: angefangene Eingaben, sonst Werte vom letzten Mal, sonst Vorgabe
export function setsFor(state, key, ex) {
  const draft = state.drafts[draftId(state, key)]?.[ex.id];
  const logged = entryOf(state, key)?.sets[ex.id];
  const last = lastSets(state, ex.id, key);
  return Array.from({ length: ex.sets }, (_, i) => {
    if (draft?.[i]) return draft[i];
    if (logged?.[i]) return { ...logged[i], ok: true };
    const l = last?.[i] ?? last?.at(-1);
    return { kg: l?.kg ?? '', reps: l?.reps ?? String(ex.reps[0]), ok: false };
  });
}

export function saveSets(state, key, id, sets) {
  (state.drafts[draftId(state, key)] ??= {})[id] = sets;
}

// Speichert die abgehakten Sätze. Sind alle Tage erledigt, beginnt die nächste Woche.
export function finishDay(state, key, at = Date.now()) {
  const plan = createPlan(state), day = plan.days.find(d => d.key === key), sets = {};
  for (const ex of day.exercises) {
    const ok = setsFor(state, key, ex).filter(s => s.ok).map(({ kg, reps }) => ({ kg, reps }));
    if (ok.length) sets[ex.id] = ok;
  }
  if (!Object.keys(sets).length) return false;
  const old = entryOf(state, key);
  if (old) old.sets = sets;
  else state.log.push({ at, cycle: state.cycle, week: state.week, key, name: day.name, sets });
  delete state.drafts[draftId(state, key)];
  if (!isDone(state, key)) (state.done[state.week] ??= []).push(key);
  if (plan.days.every(d => isDone(state, d.key))) {
    if (state.week < WEEKS) state.week++;
    else Object.assign(state, { week: 1, cycle: state.cycle + 1, done: {}, drafts: {} });
  }
  return true;
}
