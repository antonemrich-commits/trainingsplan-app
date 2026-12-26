import { ALTERNATIVES } from './exercises.js';
import { createPlan, daysWith, rangeIndex, SPLITS, LEVELS, WEEKS } from './generator.js';
import { suggest } from './progress.js';

const START = { days: 4, level: 'intermediate', week: 1, cycle: 1, ranges: {}, swaps: {}, done: {}, drafts: {}, log: [] };
const isObject = x => x !== null && typeof x === 'object' && !Array.isArray(x);

// Übernimmt nur gültige Werte, damit ein alter oder kaputter Speicherstand die App nie blockiert
export function restore(saved) {
  const s = isObject(saved) ? saved : {}, out = structuredClone(START);
  if (Object.hasOwn(SPLITS, s.days)) out.days = Number(s.days);
  if (Object.hasOwn(LEVELS, s.level)) out.level = s.level;
  if (Number.isInteger(s.week) && s.week >= 1 && s.week <= WEEKS) out.week = s.week;
  if (Number.isInteger(s.cycle) && s.cycle >= 1) out.cycle = s.cycle;
  if (isObject(s.ranges)) out.ranges = Object.fromEntries(Object.entries(s.ranges).filter(([, v]) => Number.isInteger(v) && v >= 0));
  if (isObject(s.swaps)) for (const [k, v] of Object.entries(s.swaps)) {
    if (typeof v === 'string') out.swaps[k] = v;
    // Früher galt der Tausch als Ja/Nein für alle Tage
    else if (typeof v === 'boolean') for (const day of daysWith(k)) out.swaps[`${day}-${k}`] = v ? ALTERNATIVES[k] : k;
  }
  if (isObject(s.done)) out.done = Object.fromEntries(Object.entries(s.done).filter(([, v]) => Array.isArray(v)));
  if (isObject(s.drafts)) out.drafts = s.drafts;
  if (Array.isArray(s.log)) out.log = s.log.filter(l => isObject(l) && isObject(l.sets));
  return out;
}

export const isDone = (state, key) => (state.done[state.week] ?? []).includes(key);
const draftId = (state, key) => `${state.week}-${key}`;
const entryOf = (state, key) => state.log.find(l => l.cycle === state.cycle && l.week === state.week && l.key === key);

// Letzte erledigte Sätze dieser Übung aus einem anderen Training. Deload-Wochen zählen nicht, sie sind absichtlich leichter.
export function lastSets(state, id, key) {
  const current = entryOf(state, key);
  return state.log.findLast(l => l !== current && l.week !== WEEKS && l.sets[id]?.length)?.sets[id];
}

// Vorschläge für alle Sätze einer Übung
export function suggestions(state, key, ex) {
  const last = lastSets(state, ex.id, key), deload = state.week === WEEKS;
  return Array.from({ length: ex.sets }, (_, i) => suggest(last?.[i] ?? last?.at(-1), { ...ex, deload }));
}

// Sätze einer Übung zum Eintragen: angefangene Eingaben, sonst schon Gespeichertes, sonst Vorschlag
export function setsFor(state, key, ex) {
  const draft = state.drafts[draftId(state, key)]?.[ex.id];
  const logged = entryOf(state, key)?.sets[ex.id];
  return suggestions(state, key, ex).map((s, i) => {
    if (draft?.[i]) return { rir: String(ex.rir), ...draft[i] };
    if (logged?.[i]) return { rir: String(ex.rir), ...logged[i], ok: true };
    return { kg: s.kg, reps: String(s.reps), rir: String(ex.rir), ok: false };
  });
}

// Nächster Wiederholungsbereich der Übung. Abgehakte Sätze bleiben, offene bekommen einen neuen Vorschlag.
export function switchRange(state, key, ex) {
  state.ranges[ex.id] = (rangeIndex(ex, state.cycle, state.ranges[ex.id]) + 1) % ex.ranges.length;
  const draft = state.drafts[draftId(state, key)];
  if (draft?.[ex.id]) draft[ex.id] = draft[ex.id].map(s => (s?.ok ? s : null));
}

// Übung tauschen, gilt für diesen Trainingstag bis zum Ende des Zyklus
export function swapExercise(state, key, slot, id) {
  state.swaps[`${key}-${slot}`] = id;
}

const okSets = list => list.filter(s => s?.ok).map(({ kg, reps, rir }) => ({ kg, reps, rir }));

// Erledigte Sätze von Übungen, die danach getauscht wurden
export function swappedSets(state, day) {
  const sets = { ...entryOf(state, day.key)?.sets };
  for (const [id, list] of Object.entries(state.drafts[draftId(state, day.key)] ?? {})) sets[id] = okSets(list);
  return Object.fromEntries(Object.entries(sets).filter(([id, list]) => list.length && !day.exercises.some(e => e.id === id)));
}

export function saveSets(state, key, id, sets) {
  (state.drafts[draftId(state, key)] ??= {})[id] = sets;
}

// Speichert die abgehakten Sätze. Sind alle Tage erledigt, beginnt die nächste Woche.
export function finishDay(state, key, at = Date.now()) {
  const plan = createPlan(state), day = plan.days.find(d => d.key === key), sets = swappedSets(state, day);
  for (const ex of day.exercises) {
    const ok = okSets(setsFor(state, key, ex));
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
    else Object.assign(state, { week: 1, cycle: state.cycle + 1, ranges: {}, swaps: {}, done: {}, drafts: {} });
  }
  return true;
}
