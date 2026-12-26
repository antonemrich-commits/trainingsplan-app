import test from 'node:test';
import assert from 'node:assert/strict';
import { createPlan, SPLITS, LEVELS, WEEKS } from '../generator.js';
import { EXERCISES } from '../exercises.js';

const all = [];
for (const days of Object.keys(SPLITS).map(Number)) for (const level of Object.keys(LEVELS)) for (let week = 1; week <= WEEKS; week++) all.push({ days, level, week });

test('jeder Plan hat die gewählte Zahl an Tagen und gültige Vorgaben', () => {
  for (const o of all) {
    const p = createPlan(o);
    assert.equal(p.days.length, o.days);
    for (const d of p.days) {
      assert.ok(d.exercises.length >= 3 && d.exercises.length <= 8, JSON.stringify(o) + d.name);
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
  assert.deepEqual(rir, [3, 3, 2, 2, 1]);
  for (const o of all.filter(o => o.week === 6)) assert.ok(sum(createPlan(o)) < 0.7 * sum(createPlan({ ...o, week: 5 })));
});

test('ungültige Eingaben werden abgelehnt', () => {
  for (const o of [{ days: 1 }, { days: 7 }, { days: 3, level: 'x' }, { days: 3, week: 7 }]) assert.throws(() => createPlan(o), RangeError);
});

test('Wiederholungen liegen in den drei Bereichen 5–8, 8–12 und 15–20', () => {
  const reps = id => EXERCISES[id].reps.join('–');
  assert.deepEqual(new Set(Object.keys(EXERCISES).map(reps)), new Set(['5–8', '8–12', '15–20']));
  assert.equal(reps('squat'), '5–8');
  assert.equal(reps('row'), '8–12');
  assert.equal(reps('legpress'), '15–20');
});
