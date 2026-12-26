// Vorschlag für den nächsten Satz aus dem letzten Mal: Gewicht, Wiederholungen und geschätzte Reserve (RIR)
export const parseKg = s => Number(String(s ?? '').replace(',', '.')) || 0;
export const formatKg = n => String(Math.round(n * 100) / 100).replace('.', ',');

const step = kg => (kg < 20 ? 1 : 2.5);
const MAX_UP = 1.1;   // nie mehr als 10 % auf einmal steigern
const DELOAD = 0.9;

export function suggest(last, { reps: [lo, hi], rir, deload = false }) {
  if (!last) return { kg: '', reps: lo, change: 0 };
  const kg = parseKg(last.kg), done = Number(last.reps) || lo, left = last.rir === undefined || last.rir === '' ? rir : Number(last.rir);
  if (deload) return { kg: kg ? formatKg(Math.max(step(kg), Math.round(kg * DELOAD / step(kg)) * step(kg))) : '', reps: lo, change: kg ? -1 : 0 };

  // Beim Ziel-RIR mögliche Wiederholungen; war das Ziel schon erreicht, kommt eine dazu
  const possible = done + left - rir;
  const goal = possible <= done && left >= rir ? done + 1 : possible;
  if (!kg) return { kg: '', reps: Math.min(hi, Math.max(lo, goal)), change: 0 };

  // Epley-Formel: Wie viele Wiederholungen sind mit einem anderen Gewicht zu erwarten?
  const repsAt = w => Math.floor((kg * (1 + (goal + rir) / 30) / w - 1) * 30 - rir + 1e-6);
  const s = step(kg);
  let w = kg;
  if (goal > hi) do w += s; while (repsAt(w) > hi && w + s <= kg * MAX_UP);
  else if (goal < lo) while (w > s && repsAt(w) < lo) w -= s;
  return { kg: formatKg(w), reps: Math.min(hi, Math.max(lo, w === kg ? goal : repsAt(w))), change: Math.sign(w - kg) };
}
