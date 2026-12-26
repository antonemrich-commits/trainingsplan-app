// Übungskatalog: main = Zielmuskel (zählt 1 Satz), also = mittrainiert (zählt je 0,5 Satz)
export const MUSCLES = ['Brust', 'Rücken', 'Seitliche Schulter', 'Hintere Schulter', 'Bizeps', 'Trizeps', 'Quadrizeps', 'Beinbeuger', 'Gesäß', 'Waden', 'Bauch'];

// Wiederholungsbereiche je Übungsart. Der erste gilt im ersten Zyklus, danach wird gewechselt.
const low = [5, 8], mid = [8, 12], high = [15, 20];
const basic = [low, mid], free = [mid, low], machine = [high, mid], light = [mid, high];
const c = (name, ranges, main, ...also) => ({ name, ranges, main, also, compound: true });
const i = (name, ranges, main, ...also) => ({ name, ranges, main, also, compound: false });

export const EXERCISES = {
  squat: c('Kniebeugen', basic, 'Quadrizeps', 'Gesäß'),
  hack: c('Hackenschmidt-Kniebeugen', machine, 'Quadrizeps', 'Gesäß'),
  legpress: c('Beinpresse', machine, 'Quadrizeps', 'Gesäß'),
  split: c('Bulgarische Split Squats', free, 'Gesäß', 'Quadrizeps'),
  rdl: c('Rumänisches Kreuzheben', basic, 'Beinbeuger', 'Gesäß'),
  thrust: c('Hip Thrusts', free, 'Gesäß', 'Beinbeuger'),
  bench: c('Bankdrücken', basic, 'Brust', 'Trizeps'),
  incline: c('Schrägbankdrücken mit Kurzhanteln', free, 'Brust', 'Trizeps'),
  chestpress: c('Brustpresse', machine, 'Brust', 'Trizeps'),
  ohp: c('Schulterdrücken mit Kurzhanteln', free, 'Seitliche Schulter', 'Trizeps'),
  pullup: c('Klimmzüge', basic, 'Rücken', 'Bizeps'),
  pulldown: c('Latzug', free, 'Rücken', 'Bizeps'),
  row: c('Rudern am Kabelzug', free, 'Rücken', 'Bizeps', 'Hintere Schulter'),
  chestrow: c('Brustgestütztes Rudern', free, 'Rücken', 'Bizeps', 'Hintere Schulter'),
  fly: i('Butterfly', machine, 'Brust'),
  legext: i('Beinstrecker', machine, 'Quadrizeps'),
  curlLying: i('Beinbeuger liegend', machine, 'Beinbeuger'),
  curlSeated: i('Beinbeuger sitzend', machine, 'Beinbeuger'),
  lateral: i('Seitheben mit Kurzhanteln', light, 'Seitliche Schulter'),
  lateralCable: i('Seitheben am Kabelzug', light, 'Seitliche Schulter'),
  reverse: i('Reverse Butterfly', machine, 'Hintere Schulter'),
  facepull: i('Face Pulls', light, 'Hintere Schulter'),
  curl: i('Bizepscurls mit Kurzhanteln', light, 'Bizeps'),
  curlIncline: i('Schrägbankcurls', light, 'Bizeps'),
  pushdown: i('Trizepsdrücken am Kabelzug', light, 'Trizeps'),
  overhead: i('Trizepsstrecken über Kopf', light, 'Trizeps'),
  calfStand: i('Wadenheben stehend', machine, 'Waden'),
  calfSeat: i('Wadenheben sitzend', machine, 'Waden'),
  crunch: i('Crunches am Kabelzug', light, 'Bauch'),
  legraise: i('Beinheben', light, 'Bauch'),
};
