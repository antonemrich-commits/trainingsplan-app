import test from 'node:test';
import assert from 'node:assert/strict';
import { suggest, parseKg } from '../progress.js';

const next = (kg, reps, rir, target, range = [8, 12]) => suggest({ kg, reps, rir }, { reps: range, rir: target });

test('ohne letztes Mal gibt es kein erfundenes Gewicht', () => {
  assert.deepEqual(suggest(undefined, { reps: [5, 8], rir: 3 }), { kg: '', reps: 5, change: 0 });
});

test('im Bereich steigen zuerst die Wiederholungen', () => {
  assert.deepEqual(next('60', '8', '3', 3), { kg: '60', reps: 9, change: 0 });
  assert.deepEqual(next('60', '8', '3', 2), { kg: '60', reps: 9, change: 0 });
});

test('über dem Bereich steigt das Gewicht, höchstens 10 %', () => {
  const n = next('60', '12', '3', 3);
  assert.deepEqual([n.kg, n.change], ['62,5', 1]);
  assert.ok(n.reps >= 8 && n.reps <= 12);
  assert.ok(parseKg(next('100', '20', '5', 1).kg) <= 110);
});

test('war es zu schwer, sinkt das Gewicht', () => {
  const n = next('60', '6', '0', 3);
  assert.equal(n.change, -1);
  assert.ok(parseKg(n.kg) >= 45);
});

test('Wechsel zu mehr Wiederholungen senkt das Gewicht passend', () => {
  const n = next('100', '8', '3', 3, [15, 20]);
  assert.ok(parseKg(n.kg) >= 80 && parseKg(n.kg) <= 90, n.kg);
});

test('Körpergewicht: nur Wiederholungen, nie über dem Bereich', () => {
  assert.deepEqual(next('', '8', '3', 3, [5, 8]), { kg: '', reps: 8, change: 0 });
});

test('Vorschläge bleiben für alle Eingaben gültig', () => {
  for (const kg of ['1', '4', '19', '20', '62,5', '300']) for (let r = 0; r <= 40; r++) for (let rir = 0; rir <= 10; rir++) for (const range of [[5, 8], [8, 12], [15, 20]]) {
    const n = next(kg, String(r), String(rir), 2, range);
    assert.ok(parseKg(n.kg) > 0 && n.reps >= range[0] && n.reps <= range[1], JSON.stringify([kg, r, rir, range, n]));
  }
});
