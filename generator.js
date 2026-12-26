import { EXERCISES, MUSCLES, ALTERNATIVES, GROUPS } from './exercises.js';

const DAY = {
  gkA: ['Ganzkörper A', 'squat bench row curlSeated lateral overheadDumbbell calfStand crunch'],
  gkB: ['Ganzkörper B', 'rdl pulldown incline legext lateralCable curlIncline reverse calfStand legraise'],
  gkC: ['Ganzkörper C', 'hack chestpress chestrow thrust curlSeated lateral overhead preacher'],
  // Bei 4 Tagen hat jeder Oberkörpertag einen Schwerpunkt, der am Anfang steht
  okA: ['Oberkörper: Brust', 'bench incline row fly reverse lateral overheadDumbbell preacher'],
  okB: ['Oberkörper: Rücken', 'pullup chestrow ohp chestpress facepull lateralCable overhead curlIncline'],
  ok: ['Oberkörper', 'bench row ohp pulldown lateral reverse overheadDumbbell preacher'],
  ukA: ['Unterkörper A', 'squat rdl legpress curlSeated calfStand crunch'],
  ukB: ['Unterkörper B', 'hack thrust legext curlSeated calfStand legraise'],
  pushA: ['Push A', 'bench ohp incline lateral overheadDumbbell'],
  pushB: ['Push B', 'incline chestpress lateralCable fly overhead'],
  pullA: ['Pull A', 'pullup row reverse preacher'],
  pullB: ['Pull B', 'pulldown chestrow facepull curlIncline'],
};

// Trainingstage, an denen ein Platz vorkommt
export const daysWith = slot => Object.keys(DAY).filter(k => DAY[k][1].split(' ').includes(slot));

export const SPLITS = {
  2: { name: 'Ganzkörper', days: [['Mo', 'gkA'], ['Do', 'gkB']] },
  3: { name: 'Ganzkörper', days: [['Mo', 'gkA'], ['Mi', 'gkB'], ['Fr', 'gkC']] },
  4: { name: 'Oberkörper / Unterkörper', days: [['Mo', 'okA'], ['Di', 'ukA'], ['Do', 'okB'], ['Fr', 'ukB']] },
  5: { name: 'Oberkörper / Unterkörper + Push / Pull / Beine', days: [['Mo', 'ok'], ['Di', 'ukA'], ['Do', 'pushB'], ['Fr', 'pullB'], ['Sa', 'ukB']] },
  6: { name: 'Push / Pull / Beine', days: [['Mo', 'pushA'], ['Di', 'pullA'], ['Mi', 'ukA'], ['Do', 'pushB'], ['Fr', 'pullB'], ['Sa', 'ukB']] },
};

// Zielsätze pro Muskel und Woche (indirekte Sätze zählen halb) und Obergrenze pro Einheit
export const LEVELS = {
  beginner: { name: 'Anfänger', target: 8, cap: 21 },
  intermediate: { name: 'Fortgeschritten', target: 12, cap: 24 },
  advanced: { name: 'Erfahren', target: 16, cap: 26 },
};

export const WEEKS = 6; // 5 Aufbauwochen + 1 Deload
const RIR = [3, 2, 2, 1, 1]; // 1 bis 2 RIR bringen etwa so viel wie Muskelversagen, bei weniger Ermüdung
const MIN_SETS = 2, MAX_SETS = 4;
const MAX_PER_SESSION = 11; // darüber bringen weitere Sätze für denselben Muskel kaum noch etwas

export function weeklyVolume(days) {
  const v = Object.fromEntries(MUSCLES.map(m => [m, 0]));
  for (const d of days) for (const e of d.exercises) {
    v[e.main] += e.sets;
    for (const m of e.also) v[m] += e.sets / 2;
  }
  return v;
}

const total = d => d.exercises.reduce((n, e) => n + e.sets, 0);

function basePlan(dayCount, level) {
  const split = SPLITS[dayCount], { target, cap } = LEVELS[level] ?? {};
  if (!split || !target) throw new RangeError(`Ungültige Auswahl: ${dayCount} Tage, ${level}`);
  const days = split.days.map(([weekday, key]) => ({
    key, weekday, name: DAY[key][0],
    exercises: DAY[key][1].split(' ').map(id => ({ id, ...EXERCISES[id], sets: MIN_SETS })),
  }));

  // Isolationsübung streichen, wenn der Muskel auch ohne sie genug Sätze bekommt
  for (const d of [...days].reverse()) for (const e of [...d.exercises].reverse()) {
    if (!e.compound && weeklyVolume(days)[e.main] - e.sets >= target) d.exercises.splice(d.exercises.indexOf(e), 1);
  }

  // Sätze einzeln dorthin geben, wo der größte Rückstand zum Ziel ist
  const full = new Set();
  for (;;) {
    const v = weeklyVolume(days);
    const m = MUSCLES.filter(x => !full.has(x) && v[x] < target).sort((a, b) => v[a] - v[b])[0];
    if (!m) break;
    // Ohne eigene Übung im Plan (z. B. Gesäß bei 2 Tagen) zählen die mittrainierenden Übungen
    const direct = days.some(d => d.exercises.some(e => e.main === m));
    const pick = days.filter(d => total(d) < cap)
      .flatMap(d => d.exercises.filter(e => (direct ? e.main === m : e.also.includes(m)) && e.sets < MAX_SETS && weeklyVolume([d])[m] < MAX_PER_SESSION).map(e => ({ d, e })))
      .sort((a, b) => a.e.sets - b.e.sets || total(a.d) - total(b.d))[0];
    if (pick) pick.e.sets++; else full.add(m);
  }
  return { split: split.name, days };
}

// Welcher Wiederholungsbereich gilt: eigene Wahl, sonst Wechsel mit jedem Zyklus
export const rangeIndex = (ex, cycle, choice) => (choice ?? cycle - 1) % ex.ranges.length;

// Setzt eine Übung auf ihren Platz im Plan. slot ist der feste Platz, id die Übung, die gerade dort steht.
const place = (e, id) => Object.assign(e, EXERCISES[id], { id });

// Mögliche Tauschübungen, ohne die Übungen, die an dem Tag schon vorkommen
export const optionsFor = (day, ex) => GROUPS.find(g => g.includes(ex.slot)).filter(id => !day.exercises.some(e => e.id === id));

// swaps: eigene Wahl je Trainingstag und Platz, z. B. { 'okA-bench': 'dips' }
function fillSlots(day, cycle, swaps) {
  const standard = e => (cycle % 2 === 0 && ALTERNATIVES[e.slot]) || e.slot;
  for (const e of day.exercises) {
    e.slot = e.id;
    const choice = swaps[`${day.key}-${e.slot}`];
    place(e, GROUPS.find(g => g.includes(e.slot)).includes(choice) ? choice : standard(e));
  }
  // Nach einem Wechsel der Trainingserfahrung kann eine Wahl doppelt vorkommen, dann gilt wieder der Plan
  const twice = e => e.id !== standard(e) && day.exercises.some(x => x !== e && x.id === e.id);
  for (let e; (e = day.exercises.find(twice));) place(e, standard(e));
}

export function createPlan({ days, level = 'intermediate', week = 1, cycle = 1, ranges = {}, swaps = {} }) {
  if (!Number.isInteger(week) || week < 1 || week > WEEKS) throw new RangeError(`Ungültige Woche: ${week}`);
  const plan = basePlan(days, level), deload = week === WEEKS;
  for (const d of plan.days) fillSlots(d, cycle, swaps);
  for (const d of plan.days) for (const e of d.exercises) {
    if (deload) e.sets = Math.ceil(e.sets / 2);
    e.reps = e.ranges[rangeIndex(e, cycle, ranges[e.id])];
    // Isolationsübungen ermüden weniger, leichte Gewichte brauchen mehr Anstrengung: beide näher ans Muskelversagen
    e.rir = deload ? 4 : Math.max(1, RIR[week - 1] - (e.compound && e.reps[0] < 15 ? 0 : 1));
    e.rest = e.compound ? '2–3 min' : '1–2 min';
  }
  return { ...plan, level, week, deload, volume: weeklyVolume(plan.days) };
}
