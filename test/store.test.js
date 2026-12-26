import test from 'node:test';
import assert from 'node:assert/strict';
import { restore, setsFor, saveSets, switchRange, swapExercise, finishDay, isDone, lastSets } from '../store.js';
import { createPlan } from '../generator.js';

const tick = (s, day, kg = '60') => {
  const ex = day.exercises[0];
  saveSets(s, day.key, ex.id, setsFor(s, day.key, ex).map(x => ({ ...x, kg, ok: true })));
};

test('kaputter oder alter Speicherstand wird aufgefangen', () => {
  for (const x of [null, 5, [], { days: 9, week: 'a', log: [null, {}], done: 3 }]) assert.deepEqual(restore(x), restore({}));
  assert.equal(restore({ days: 3, level: 'beginner', week: 5 }).week, 5);
});

test('Training ohne abgehakten Satz wird nicht gespeichert', () => {
  const s = restore({});
  assert.equal(finishDay(s, 'okA'), false);
  assert.equal(s.log.length, 0);
});

test('Gewichte vom letzten Mal werden vorgeschlagen', () => {
  const s = restore({ days: 2 }), day = createPlan(s).days[0], ex = day.exercises[0];
  tick(s, day, '62,5');
  assert.ok(finishDay(s, day.key));
  assert.ok(isDone(s, day.key));
  s.week = 2;
  assert.equal(setsFor(s, day.key, ex)[0].kg, '62,5');
  assert.equal(setsFor(s, day.key, ex)[0].ok, false);
  assert.equal(lastSets(s, ex.id, day.key)[0].kg, '62,5');
});

test('erneutes Beenden ersetzt den Eintrag', () => {
  const s = restore({}), day = createPlan(s).days[0];
  tick(s, day, '60'); finishDay(s, day.key);
  tick(s, day, '65'); finishDay(s, day.key);
  assert.equal(s.log.length, 1);
  assert.equal(s.log[0].sets[day.exercises[0].id][0].kg, '65');
});

test('nach allen Tagen folgt die nächste Woche, nach Woche 6 ein neuer Zyklus', () => {
  const s = restore({ days: 2 });
  for (let w = 1; w <= 6; w++) {
    assert.equal(s.week, w);
    for (const d of createPlan(s).days) { tick(s, d); finishDay(s, d.key); }
  }
  assert.deepEqual([s.week, s.cycle, s.log.length], [1, 2, 12]);
  assert.equal(isDone(s, 'gkA'), false);
});

test('Deload zählt nicht als letztes Mal, Bereichswechsel behält erledigte Sätze', () => {
  const s = restore({ days: 2, week: 5 }), day = createPlan(s).days[0], ex = day.exercises[0];
  tick(s, day, '100'); finishDay(s, day.key);
  s.week = 6;
  const light = createPlan(s).days[0];
  assert.equal(setsFor(s, day.key, light.exercises[0])[0].kg, '90');
  tick(s, light, '90'); finishDay(s, day.key);
  Object.assign(s, { week: 1, cycle: 2, done: {} });
  assert.equal(lastSets(s, ex.id, day.key)[0].kg, '100');

  const now = createPlan(s).days[0].exercises[0], sets = setsFor(s, day.key, now);
  assert.deepEqual(now.reps, [8, 12]);
  Object.assign(sets[0], { kg: '80', ok: true });
  saveSets(s, day.key, now.id, sets);
  switchRange(s, day.key, now);
  const after = createPlan(s).days[0].exercises[0];
  assert.deepEqual(after.reps, [5, 8]);
  assert.equal(setsFor(s, day.key, after)[0].kg, '80');
  assert.notEqual(setsFor(s, day.key, after)[1].kg, sets[1].kg);
});

test('getauschte Übung gilt bis zum Zyklusende und lässt sich zurücktauschen', () => {
  const s = restore({ days: 2, week: 6 }), row = () => createPlan(s).days[0].exercises.find(e => e.slot === 'row');
  swapExercise(s, row());
  assert.equal(row().id, 'rowDumbbell');
  swapExercise(s, row());
  assert.equal(row().id, 'row');
  for (const d of createPlan(s).days) { tick(s, d); finishDay(s, d.key); }
  assert.deepEqual([s.cycle, s.swaps, s.ranges], [2, {}, {}]);
  assert.equal(row().id, 'rowDumbbell');
});

test('nach dem Tauschen gehen abgehakte Sätze nicht verloren', () => {
  const s = restore({}), day = createPlan(s).days[0], incline = day.exercises.find(e => e.id === 'incline');
  saveSets(s, day.key, 'incline', setsFor(s, day.key, incline).map(x => ({ ...x, kg: '20', ok: true })));
  swapExercise(s, incline);
  assert.ok(finishDay(s, day.key));
  assert.equal(s.log[0].sets.incline[0].kg, '20');
});
