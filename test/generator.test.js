import test from 'node:test';
import assert from 'node:assert/strict';
import { createPlan, weeklyVolume, SPLITS, LEVELS, WEEKS, optionsFor } from '../generator.js';
import { EXERCISES, ALTERNATIVES, GROUPS } from '../exercises.js';

const all = [];
for (const days of Object.keys(SPLITS).map(Number)) for (const level of Object.keys(LEVELS)) for (let week = 1; week <= WEEKS; week++) all.push({ days, level, week });

test('jeder Plan hat die gewählte Zahl an Tagen und gültige Vorgaben', () => {
  for (const o of all) {
    const p = createPlan(o);
    assert.equal(p.days.length, o.days);
    for (const d of p.days) {
      assert.ok(d.exercises.length >= 3 && d.exercises.length <= 9, JSON.stringify(o) + d.name);
      assert.ok(d.exercises.reduce((n, e) => n + e.sets, 0) <= LEVELS[o.level].cap);
      assert.equal(new Set(d.exercises.map(e => e.id)).size, d.exercises.length);
      for (const e of d.exercises) assert.ok(e.sets >= 1 && e.sets <= 4 && e.rir >= 1 && e.rir <= 4 && e.reps[0] < e.reps[1]);
    }
  }
});

test('Mehrgelenksübungen stehen vor Isolationsübungen', () => {
  for (const o of all) for (const d of createPlan(o).days) {
    const kinds = d.exercises.map(e => e.compound);
    assert.deepEqual(kinds, [...kinds].sort((a, b) => b - a), d.name);
  }
});

test('große Muskelgruppen kommen an mindestens zwei Tagen dran', () => {
  for (const o of all) for (const m of ['Brust', 'Rücken', 'Quadrizeps', 'Beinbeuger', 'Gesäß', 'Seitliche Schulter']) {
    const n = createPlan(o).days.filter(d => d.exercises.some(e => e.main === m || e.also.includes(m))).length;
    assert.ok(n >= 2, `${m} ${JSON.stringify(o)}`);
  }
});

test('jeder Muskel erreicht in Aufbauwochen mindestens 4 Sätze (Minimaldosis)', () => {
  for (const o of all.filter(o => o.week < 6)) for (const [m, v] of Object.entries(createPlan(o).volume)) assert.ok(v >= 4, `${m} ${v} ${JSON.stringify(o)}`);
});

test('RIR sinkt über den Zyklus, Deload hat weniger Sätze', () => {
  const sum = p => Object.values(p.volume).reduce((a, b) => a + b);
  const rir = [1, 2, 3, 4, 5].map(week => createPlan({ days: 4, week }).days[0].exercises[0].rir);
  assert.deepEqual(rir, [3, 2, 2, 1, 1]);
  for (const o of all.filter(o => o.week === 6)) assert.ok(sum(createPlan(o)) < 0.7 * sum(createPlan({ ...o, week: 5 })));
});

test('ungültige Eingaben werden abgelehnt', () => {
  for (const o of [{ days: 1 }, { days: 7 }, { days: 3, level: 'x' }, { days: 3, week: 7 }]) assert.throws(() => createPlan(o), RangeError);
});

test('Wiederholungsbereiche wechseln je Zyklus und lassen sich selbst wählen', () => {
  const bench = o => createPlan({ days: 4, ...o }).days[0].exercises.find(e => e.id === 'bench').reps.join('–');
  assert.deepEqual([1, 2, 3].map(cycle => bench({ cycle })), ['5–8', '8–12', '5–8']);
  assert.equal(bench({ ranges: { bench: 1 } }), '8–12');
  for (const e of Object.values(EXERCISES)) for (const r of e.ranges) assert.ok(['5–8', '8–12', '15–20'].includes(r.join('–')));
});

test('kein Muskel bekommt mehr als 11 Sätze pro Einheit', () => {
  for (const o of all) for (const d of createPlan(o).days) for (const [m, v] of Object.entries(weeklyVolume([d]))) assert.ok(v <= 11, `${m} ${v} ${d.name}`);
});

test('bei 4 Tagen wiederholt sich am Oberkörper keine Übung, der Schwerpunkt steht am Anfang', () => {
  for (const level of Object.keys(LEVELS)) {
    const { days } = createPlan({ days: 4, level }), ids = [days[0], days[2]].flatMap(d => d.exercises.map(e => e.id));
    assert.equal(new Set(ids).size, ids.length);
    assert.deepEqual([days[0], days[2]].map(d => d.exercises.slice(0, 2).map(e => e.main)), [['Brust', 'Brust'], ['Rücken', 'Rücken']]);
  }
});

test('neuer Zyklus tauscht Übungen, Grundübungen und Wochensätze bleiben', () => {
  for (const [a, b] of Object.entries(ALTERNATIVES)) for (const k of ['main', 'also', 'compound']) assert.deepEqual(EXERCISES[a][k], EXERCISES[b][k], `${a} ${b}`);
  for (const o of all) {
    const one = createPlan({ ...o, cycle: 1 }), two = createPlan({ ...o, cycle: 2 });
    assert.deepEqual(two.volume, one.volume);
    const names = p => new Set(p.days.flatMap(d => d.exercises.map(e => e.id)));
    const kept = [...names(one)].filter(id => names(two).has(id));
    assert.ok(kept.length < names(one).size / 2 + 1, JSON.stringify([o, kept]));
    for (const id of ['squat', 'bench', 'rdl', 'pullup']) assert.equal(names(two).has(id), names(one).has(id));
    assert.deepEqual(names(createPlan({ ...o, cycle: 3 })), names(one));
  }
});

test('Übungsauswahl folgt den Vergleichsstudien', () => {
  for (const o of all) {
    const ids = createPlan(o).days.flatMap(d => d.exercises.map(e => e.id));
    for (const id of ['curlSeated', 'calfStand', 'legext', 'incline']) assert.ok(ids.includes(id), `${id} ${JSON.stringify(o)}`);
    assert.ok(ids.some(id => id.startsWith('overhead')));
  }
});

test('Fortgeschrittene erreichen ab 4 Tagen mindestens 10 Sätze, außer Waden und Bauch', () => {
  for (const days of [4, 5, 6]) for (const [m, v] of Object.entries(createPlan({ days }).volume)) if (!['Waden', 'Bauch'].includes(m)) assert.ok(v >= 10, `${m} ${v} bei ${days} Tagen`);
});

test('jede Übung hat mindestens zwei Tauschübungen für dieselben Muskeln', () => {
  assert.deepEqual(GROUPS.flat().sort(), Object.keys(EXERCISES).sort());
  for (const g of GROUPS) for (const id of g) for (const k of ['main', 'also', 'compound']) assert.deepEqual(EXERCISES[id][k], EXERCISES[g[0]][k], id);
  for (const o of all) for (const cycle of [1, 2]) {
    const plan = createPlan({ ...o, cycle });
    for (const d of plan.days) for (const e of d.exercises) {
      const options = optionsFor(d, e);
      assert.ok(options.length >= 2, `${e.id} ${JSON.stringify(o)}`);
      for (const id of options) {
        const after = createPlan({ ...o, cycle, swaps: { [`${d.key}-${e.slot}`]: id } });
        assert.equal(after.days.find(x => x.key === d.key).exercises.find(x => x.slot === e.slot).id, id);
        assert.deepEqual(after.volume, plan.volume);
      }
    }
  }
});

test('eine Übung steht nie doppelt an einem Tag', () => {
  const ids = createPlan({ days: 4, swaps: { 'okA-lateral': 'lateralCable', 'okB-pullup': 'chinup', 'okB-chestrow': 'kaputt' } }).days.map(d => d.exercises.map(e => e.id));
  for (const list of ids) assert.equal(new Set(list).size, list.length);
  assert.ok(ids[0].includes('lateralCable') && ids[2].includes('chinup') && ids[2].includes('chestrow'));
  const gkA = createPlan({ days: 2, swaps: { 'gkA-squat': 'dips' } }).days[0].exercises[0];
  assert.equal(gkA.id, 'squat');
});

test('Bauch kommt in jedem Plan an mindestens zwei Tagen vor', () => {
  for (const o of all) assert.ok(createPlan(o).days.filter(d => d.exercises.some(e => e.main === 'Bauch')).length >= 2, JSON.stringify(o));
});
