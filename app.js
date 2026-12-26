import { EXERCISES } from './exercises.js';
import { createPlan, optionsFor, SPLITS, LEVELS, WEEKS } from './generator.js';
import { restore, isDone, lastSets, suggestions, setsFor, saveSets, switchRange, swapExercise, swappedSets, finishDay } from './store.js';

const $ = id => document.getElementById(id), KEY = 'trainingsplan-v1';
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const reps = e => `${e.reps[0]}–${e.reps[1]}`;
const setWord = n => `${n} ${n === 1 ? 'Satz' : 'Sätze'}`;

let saved = null;
try { saved = JSON.parse(localStorage.getItem(KEY)); } catch { /* ohne Speicher gelten die Startwerte */ }
const state = restore(saved);
let view = 'home', open = null, swapping = null; // swapping: Platz, für den gerade Tauschübungen offen sind

const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* läuft dann nur bis zum Schließen */ } };

// Eine Scheibe pro Trainingstag, erledigte Tage sind farbig
function barbell(total, filled) {
  const plates = [['#d92b2b', 132], ['#ffd21f', 120], ['#23a455', 106], ['#f4f4f2', 90], ['#d92b2b', 76], ['#ffd21f', 62]];
  const side = plates.slice(0, total).map(([c, h], i) => {
    const look = i < filled ? `fill="${c}"` : 'fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2"';
    return `<rect x="${44 + i * 21}" y="${70 - h / 2}" width="18" height="${h}" rx="4" ${look}/>`;
  }).join('');
  const half = `<rect x="0" y="66" width="180" height="8" fill="#cfd4dc"/><rect x="0" y="71" width="180" height="3" fill="#8b93a1"/><rect x="32" y="57" width="9" height="26" rx="2" fill="#e8ebef"/>${side}`;
  return `<svg class="bar" viewBox="0 0 360 140" role="img" aria-label="${filled} von ${total} Trainings erledigt"><g transform="translate(180)">${half}</g><g transform="translate(180) scale(-1 1)">${half}</g></svg>`;
}

function home(plan) {
  const done = plan.days.filter(d => isDone(state, d.key)).length;
  const next = plan.days.find(d => !isDone(state, d.key));
  return `<header><h1>Woche ${state.week}${plan.deload ? ': Deload' : ''}</h1>${barbell(plan.days.length, done)}
    <p>${done} von ${plan.days.length} Trainings erledigt</p></header>
    <main>${state.cycle > 1 && state.week === 1 ? `<p class="note">Neuer Zyklus: Ein Teil der Übungen und die Wiederholungsbereiche haben gewechselt. Starte bei neuen Übungen lieber etwas leichter.</p>` : ''}${plan.days.map(d => `<button type="button" class="day" data-open="${d.key}"><span class="wd">${d.weekday}</span>
      <div><strong>${d.name}</strong><small>${d.exercises.length} Übungen, ${setWord(d.exercises.reduce((n, e) => n + e.sets, 0))}</small></div>
      ${isDone(state, d.key) ? '<span class="tag done">Erledigt</span>' : d === next ? '<span class="tag next">Starten</span>' : ''}</button>`).join('')}</main>`;
}

// Vorschläge zum Tauschen, direkt unter der Übung
function swapList(day, e) {
  return `<div class="swap"><p>Trainiert auch: <b>${[e.main, ...e.also].join(', ')}</b></p>
    ${optionsFor(day, e).map(id => `<button type="button" data-pick="${id}">${EXERCISES[id].name}${id === e.slot ? '<small>aus deinem Plan</small>' : ''}</button>`).join('')}
    <p>Gilt für „${day.name}“ bis zum Ende dieses Zyklus. Erledigte Sätze bleiben gespeichert.</p></div>`;
}

function workout(day, plan) {
  const field = (e, n, f, value, label, mode, max) =>
    `<input id="${f}-${e.id}-${n}" data-f="${f}" inputmode="${mode}" autocomplete="off" maxlength="${max}" value="${esc(value)}" placeholder="–" aria-label="${e.name}, Satz ${n + 1}, ${label}">`;
  const list = day.exercises.map((e, i) => {
    const last = lastSets(state, e.id, day.key), change = suggestions(state, day.key, e)[0].change;
    const hint = plan.deload ? 'Deload: bewusst leichter.' : change > 0 ? 'Vorschlag: mehr Gewicht.' : change < 0 ? 'Vorschlag: weniger Gewicht.' : '';
    const lastText = last?.map(s => esc(`${s.kg ? `${s.kg} kg × ` : ''}${s.reps}${s.rir ? ` (RIR ${s.rir})` : ''}`)).join(', ');
    return `<article><h2>${i + 1}. ${e.name}</h2>
      <p class="goal"><b>${setWord(e.sets)}</b>, <b>RIR ${e.rir}</b>, ${e.rest} Pause</p>
      <div class="tools"><button type="button" class="range" data-range="${e.id}" aria-label="${e.name}: ${reps(e)} Wiederholungen, Bereich wechseln"><b>${reps(e)} Wdh.</b> ändern</button><button type="button" class="range" data-swap="${e.slot}" aria-expanded="${swapping === e.slot}" aria-label="${e.name} gegen eine andere Übung tauschen">Übung tauschen</button></div>
      ${swapping === e.slot ? swapList(day, e) : ''}
      ${last ? `<p class="goal">Letztes Mal: ${lastText}${hint && `<br><b>${hint}</b>`}</p>` : ''}
      <div class="set heads"><span></span><span>kg</span><span>Wdh.</span><span>RIR</span><span></span></div>
      ${setsFor(state, day.key, e).map((s, n) => `<div class="set" data-ex="${e.id}" data-n="${n}"><span class="n">${n + 1}</span>
        ${field(e, n, 'kg', s.kg, 'Gewicht in kg', 'decimal', 6)}${field(e, n, 'reps', s.reps, 'Wiederholungen', 'numeric', 3)}${field(e, n, 'rir', s.rir, 'geschätzte RIR', 'numeric', 2)}
        <button type="button" class="ok" aria-pressed="${s.ok}" aria-label="${e.name}, Satz ${n + 1} erledigt"><svg viewBox="0 0 24 24"><path d="M4 12.5l5.5 5.5L20 7"/></svg></button></div>`).join('')}</article>`;
  }).join('');
  const before = Object.entries(swappedSets(state, day)).map(([id, s]) => `${EXERCISES[id]?.name ?? 'Frühere Übung'} (${setWord(s.length)})`).join(', ');
  return `<header><button type="button" class="back" data-go="home">‹ Zurück</button><h1>${day.name}</h1><p class="sub" id="count"></p></header>
    <main>${list}${before && `<p class="note before">Vor dem Tausch erledigt: ${before}</p>`}<button type="button" class="main" id="finish">Training beenden</button></main>`;
}

function planView(plan) {
  const seg = (key, legend, options) => `<fieldset><legend>${legend}</legend><div class="seg">${options.map(([v, label]) =>
    `<button type="button" data-set="${key}" data-v="${v}" aria-pressed="${String(state[key]) === String(v)}">${label}</button>`).join('')}</div></fieldset>`;
  return `<header><h1>Dein Trainingsplan</h1><p class="sub">${plan.split}</p></header><main>
    ${seg('days', 'Trainingstage pro Woche', Object.keys(SPLITS).map(d => [d, d]))}
    ${seg('level', 'Trainingserfahrung', Object.entries(LEVELS).map(([k, l]) => [k, l.name]))}
    ${seg('week', 'Woche', Array.from({ length: WEEKS }, (_, i) => [i + 1, i + 1 === WEEKS ? 'Deload' : i + 1]))}
    <p class="note">RIR heißt: So viele Wiederholungen hättest du am Satzende noch geschafft. Der Wert sinkt bis Woche 5. Woche 6 ist ein Deload mit halb so vielen Sätzen und etwa 10 % weniger Gewicht. Danach startet ein neuer Zyklus: Die schweren Grundübungen bleiben, die meisten anderen Übungen und die Wiederholungsbereiche wechseln.</p>
    ${plan.days.map(d => `<section><h2>${d.weekday}: ${d.name}</h2><ol>${d.exercises.map((e, i) => `<li><b>${i + 1}. ${e.name}</b><span>${setWord(e.sets)}, ${reps(e)} Wdh., RIR ${e.rir}</span></li>`).join('')}</ol></section>`).join('')}</main>`;
}

const currentDay = () => createPlan(state).days.find(d => d.key === open);

function updateCount() {
  const day = currentDay(), sets = day.exercises.flatMap(e => setsFor(state, day.key, e)), ok = sets.filter(s => s.ok).length;
  const before = Object.keys(swappedSets(state, day)).length > 0;
  $('count').textContent = `${ok} von ${sets.length} Sätzen erledigt`;
  $('finish').disabled = ok === 0 && !before;
}

function render() {
  const plan = createPlan(state), day = view === 'workout' && plan.days.find(d => d.key === open);
  $('view').innerHTML = day ? workout(day, plan) : view === 'plan' ? planView(plan) : home(plan);
  $('tabs').hidden = Boolean(day);
  for (const b of $('tabs').children) b.toggleAttribute('aria-current', false), b.dataset.go === view && b.setAttribute('aria-current', 'page');
  if (day) updateCount();
}

function go(to) { view = to; swapping = null; render(); scrollTo(0, 0); }

function changeSet(row, change) {
  const day = currentDay(), ex = day.exercises.find(e => e.id === row.dataset.ex);
  const sets = setsFor(state, day.key, ex);
  Object.assign(sets[row.dataset.n], change(sets[row.dataset.n]));
  saveSets(state, day.key, ex.id, sets);
  save();
  updateCount();
  return sets[row.dataset.n];
}

document.addEventListener('click', ev => {
  const b = ev.target.closest('button');
  if (!b) return;
  if (b.dataset.go) go(b.dataset.go);
  else if (b.dataset.open) { open = b.dataset.open; go('workout'); }
  else if (b.dataset.set) {
    state[b.dataset.set] = b.dataset.set === 'level' ? b.dataset.v : Number(b.dataset.v);
    save(); render();
    document.querySelector(`[data-set="${b.dataset.set}"][data-v="${b.dataset.v}"]`).focus({ preventScroll: true });
  } else if (b.dataset.swap) {
    swapping = swapping === b.dataset.swap ? null : b.dataset.swap;
    render();
    document.querySelector(`[data-swap="${b.dataset.swap}"]`).focus({ preventScroll: true });
  } else if (b.dataset.pick) {
    const slot = swapping;
    swapExercise(state, open, slot, b.dataset.pick);
    swapping = null;
    save(); render();
    const button = document.querySelector(`[data-swap="${slot}"]`);
    button.focus({ preventScroll: true });
    button.closest('article').scrollIntoView({ block: 'nearest' });
  } else if (b.dataset.range) {
    const day = currentDay();
    switchRange(state, day.key, day.exercises.find(e => e.id === b.dataset.range));
    save(); render();
    document.querySelector(`[data-range="${b.dataset.range}"]`).focus({ preventScroll: true });
  } else if (b.classList.contains('ok')) b.setAttribute('aria-pressed', changeSet(b.closest('.set'), s => ({ ok: !s.ok })).ok);
  else if (b.id === 'finish' && finishDay(state, open)) { save(); go('home'); }
});

document.addEventListener('input', ev => {
  const { f } = ev.target.dataset;
  if (!f) return;
  const clean = ev.target.value.replace('.', ',').replace(f === 'kg' ? /[^\d,]/g : /\D/g, '');
  if (clean !== ev.target.value) ev.target.value = clean;
  changeSet(ev.target.closest('.set'), () => ({ [f]: clean }));
});
document.addEventListener('focusin', ev => { if (ev.target.matches('input')) ev.target.select(); });

render();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => { /* ohne Offline-Modus */ });
