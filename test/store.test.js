import test from 'node:test';
import assert from 'node:assert/strict';
import { restore, setsFor, saveSets, finishDay, isDone, lastSets } from '../store.js';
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
