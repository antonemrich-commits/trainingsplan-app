// Übungskatalog: main = Zielmuskel (zählt 1 Satz), also = mittrainiert (zählt je 0,5 Satz)
export const MUSCLES = ['Brust', 'Rücken', 'Seitliche Schulter', 'Hintere Schulter', 'Bizeps', 'Trizeps', 'Quadrizeps', 'Beinbeuger', 'Gesäß', 'Waden', 'Bauch'];

const heavy = [6, 10], mid = [8, 12], iso = [10, 15], high = [12, 20];
const c = (name, reps, main, ...also) => ({ name, reps, main, also, compound: true });
const i = (name, reps, main, ...also) => ({ name, reps, main, also, compound: false });

export const EXERCISES = {
  squat: c('Kniebeugen', heavy, 'Quadrizeps', 'Gesäß'),
  hack: c('Hackenschmidt-Kniebeugen', mid, 'Quadrizeps', 'Gesäß'),
  legpress: c('Beinpresse', mid, 'Quadrizeps', 'Gesäß'),
  split: c('Bulgarische Split Squats', mid, 'Gesäß', 'Quadrizeps'),
  rdl: c('Rumänisches Kreuzheben', heavy, 'Beinbeuger', 'Gesäß'),
  thrust: c('Hip Thrusts', mid, 'Gesäß', 'Beinbeuger'),
  bench: c('Bankdrücken', heavy, 'Brust', 'Trizeps'),
  incline: c('Schrägbankdrücken mit Kurzhanteln', mid, 'Brust', 'Trizeps'),
  chestpress: c('Brustpresse', mid, 'Brust', 'Trizeps'),
  ohp: c('Schulterdrücken mit Kurzhanteln', mid, 'Seitliche Schulter', 'Trizeps'),
  pullup: c('Klimmzüge', heavy, 'Rücken', 'Bizeps'),
  pulldown: c('Latzug', mid, 'Rücken', 'Bizeps'),
  row: c('Rudern am Kabelzug', mid, 'Rücken', 'Bizeps', 'Hintere Schulter'),
  chestrow: c('Brustgestütztes Rudern', mid, 'Rücken', 'Bizeps', 'Hintere Schulter'),
  fly: i('Butterfly', iso, 'Brust'),
  legext: i('Beinstrecker', iso, 'Quadrizeps'),
  curlLying: i('Beinbeuger liegend', iso, 'Beinbeuger'),
  curlSeated: i('Beinbeuger sitzend', iso, 'Beinbeuger'),
  lateral: i('Seitheben mit Kurzhanteln', high, 'Seitliche Schulter'),
  lateralCable: i('Seitheben am Kabelzug', high, 'Seitliche Schulter'),
  reverse: i('Reverse Butterfly', high, 'Hintere Schulter'),
  curl: i('Bizepscurls mit Kurzhanteln', iso, 'Bizeps'),
  curlIncline: i('Schrägbankcurls', iso, 'Bizeps'),
  pushdown: i('Trizepsdrücken am Kabelzug', iso, 'Trizeps'),
  overhead: i('Trizepsstrecken über Kopf', iso, 'Trizeps'),
  calfStand: i('Wadenheben stehend', iso, 'Waden'),
  calfSeat: i('Wadenheben sitzend', high, 'Waden'),
  crunch: i('Crunches am Kabelzug', iso, 'Bauch'),
  legraise: i('Beinheben', iso, 'Bauch'),
};
