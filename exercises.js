// Übungskatalog: main = Zielmuskel (zählt 1 Satz), also = mittrainiert (zählt je 0,5 Satz)
export const MUSCLES = ['Brust', 'Rücken', 'Seitliche Schulter', 'Hintere Schulter', 'Bizeps', 'Trizeps', 'Quadrizeps', 'Beinbeuger', 'Gesäß', 'Waden', 'Bauch'];

// Wiederholungsbereiche je Übungsart. Der erste gilt im ersten Zyklus, danach wird gewechselt.
const low = [5, 8], mid = [8, 12], high = [15, 20];
const basic = [low, mid], free = [mid, low], machine = [high, mid], light = [mid, high];
const c = (name, ranges, main, ...also) => ({ name, ranges, main, also, compound: true });
const i = (name, ranges, main, ...also) => ({ name, ranges, main, also, compound: false });

// Auswahl nach direkten Vergleichsstudien, Quellen im Recherche-Dokument:
// Beinbeuger sitzend statt liegend, Waden mit gestrecktem Knie, Trizeps über Kopf, Beinstrecker für den Rectus femoris.
// Hip Thrusts zählen nicht für den Beinbeuger, weil er davon kaum wächst.
export const EXERCISES = {
  squat: c('Kniebeugen', basic, 'Quadrizeps', 'Gesäß'),
  hack: c('Hackenschmidt-Kniebeugen', machine, 'Quadrizeps', 'Gesäß'),
  legpress: c('Beinpresse', machine, 'Quadrizeps', 'Gesäß'),
  rdl: c('Rumänisches Kreuzheben', basic, 'Beinbeuger', 'Gesäß'),
  thrust: c('Hip Thrusts', free, 'Gesäß'),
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
  curlSeated: i('Beinbeuger sitzend', machine, 'Beinbeuger'),
  lateral: i('Seitheben mit Kurzhanteln', light, 'Seitliche Schulter'),
  lateralCable: i('Seitheben am Kabelzug', light, 'Seitliche Schulter'),
  reverse: i('Reverse Butterfly', machine, 'Hintere Schulter'),
  facepull: i('Face Pulls', light, 'Hintere Schulter'),
  preacher: i('Scottcurls', light, 'Bizeps'),
  curlIncline: i('Schrägbankcurls', light, 'Bizeps'),
  overhead: i('Trizepsstrecken über Kopf am Kabelzug', light, 'Trizeps'),
  calfStand: i('Wadenheben stehend', machine, 'Waden'),
  crunch: i('Crunches am Kabelzug', light, 'Bauch'),
  legraise: i('Beinheben', light, 'Bauch'),

  // Austausch für den nächsten Zyklus, siehe ALTERNATIVES
  smithSquat: c('Kniebeugen an der Multipresse', free, 'Quadrizeps', 'Gesäß'),
  lunge: c('Ausfallschritte', free, 'Quadrizeps', 'Gesäß'),
  thrustMachine: c('Hip Thrusts an der Maschine', free, 'Gesäß'),
  inclineSmith: c('Schrägbankdrücken an der Multipresse', free, 'Brust', 'Trizeps'),
  dips: c('Dips', free, 'Brust', 'Trizeps'),
  shoulderPress: c('Schulterpresse', machine, 'Seitliche Schulter', 'Trizeps'),
  pulldownClose: c('Latzug mit engem Griff', free, 'Rücken', 'Bizeps'),
  rowDumbbell: c('Einarmiges Kurzhantelrudern', free, 'Rücken', 'Bizeps', 'Hintere Schulter'),
  tbar: c('T-Bar-Rudern', free, 'Rücken', 'Bizeps', 'Hintere Schulter'),
  flyCable: i('Fliegende am Kabelzug', light, 'Brust'),
  lateralMachine: i('Seitheben an der Maschine', machine, 'Seitliche Schulter'),
  lateralIncline: i('Seitheben auf der Schrägbank', light, 'Seitliche Schulter'),
  reverseCable: i('Reverse Flys am Kabelzug', light, 'Hintere Schulter'),
  reverseDumbbell: i('Reverse Flys mit Kurzhanteln', light, 'Hintere Schulter'),
  curlBar: i('Bizepscurls mit der SZ-Stange', light, 'Bizeps'),
  curlCable: i('Bizepscurls am Kabelzug', light, 'Bizeps'),
  french: i('French Press', light, 'Trizeps'),
  overheadDumbbell: i('Trizepsstrecken über Kopf mit Kurzhantel', light, 'Trizeps'),
  overheadSingle: i('Einarmiges Trizepsstrecken über Kopf am Kabelzug', light, 'Trizeps'),
  calfPress: i('Wadenheben an der Beinpresse', machine, 'Waden'),
  crunchMachine: i('Bauchpresse', machine, 'Bauch'),

  // Nur zum Tauschen, siehe GROUPS
  squatFront: c('Frontkniebeugen', basic, 'Quadrizeps', 'Gesäß'),
  splitSquat: c('Bulgarische Kniebeugen', free, 'Quadrizeps', 'Gesäß'),
  rdlDumbbell: c('Rumänisches Kreuzheben mit Kurzhanteln', free, 'Beinbeuger', 'Gesäß'),
  goodMorning: c('Good Mornings', free, 'Beinbeuger', 'Gesäß'),
  hyper: c('Rückenstrecken am Gerät', light, 'Beinbeuger', 'Gesäß'),
  bridge: c('Glute Bridges mit Langhantel', free, 'Gesäß'),
  thrustSingle: c('Einbeinige Hip Thrusts', light, 'Gesäß'),
  benchDumbbell: c('Bankdrücken mit Kurzhanteln', free, 'Brust', 'Trizeps'),
  benchSmith: c('Bankdrücken an der Multipresse', free, 'Brust', 'Trizeps'),
  inclineBar: c('Schrägbankdrücken mit Langhantel', basic, 'Brust', 'Trizeps'),
  inclineMachine: c('Schrägbankdrücken an der Maschine', machine, 'Brust', 'Trizeps'),
  ohpBar: c('Schulterdrücken mit Langhantel', basic, 'Seitliche Schulter', 'Trizeps'),
  ohpSmith: c('Schulterdrücken an der Multipresse', free, 'Seitliche Schulter', 'Trizeps'),
  pullupAssist: c('Klimmzüge mit Unterstützung', free, 'Rücken', 'Bizeps'),
  chinup: c('Klimmzüge im Untergriff', basic, 'Rücken', 'Bizeps'),
  rowBar: c('Langhantelrudern', basic, 'Rücken', 'Bizeps', 'Hintere Schulter'),
  rowMachine: c('Rudern an der Maschine', machine, 'Rücken', 'Bizeps', 'Hintere Schulter'),
  flyDumbbell: i('Fliegende mit Kurzhanteln', light, 'Brust'),
  legextSingle: i('Beinstrecker einbeinig', machine, 'Quadrizeps'),
  sissy: i('Sissy Squats', light, 'Quadrizeps'),
  curlStanding: i('Beinbeuger stehend', machine, 'Beinbeuger'),
  nordic: i('Nordic Curls', [low, mid], 'Beinbeuger'),
  curlLying: i('Beinbeuger liegend', machine, 'Beinbeuger'),
  hammer: i('Hammercurls', light, 'Bizeps'),
  pushdown: i('Trizepsdrücken am Kabelzug', light, 'Trizeps'),
  calfSmith: i('Wadenheben an der Multipresse', machine, 'Waden'),
  calfSingle: i('Einbeiniges Wadenheben mit Kurzhantel', light, 'Waden'),
  crunchDecline: i('Crunches auf der Negativbank', light, 'Bauch'),
  abWheel: i('Bauchroller', light, 'Bauch'),
};

// Übungen, die sich im Training gegenseitig ersetzen: gleicher Zielmuskel und gleiche Mithelfer.
// Vorschläge kommen in dieser Reihenfolge, schwächer belegte Varianten stehen hinten.
export const GROUPS = [
  'squat hack legpress smithSquat squatFront lunge splitSquat',
  'rdl rdlDumbbell hyper goodMorning',
  'thrust thrustMachine bridge thrustSingle',
  'bench benchDumbbell chestpress benchSmith dips',
  'incline inclineBar inclineSmith inclineMachine',
  'ohp shoulderPress ohpBar ohpSmith',
  'pullup pulldown pulldownClose pullupAssist chinup',
  'row chestrow rowDumbbell tbar rowMachine rowBar',
  'fly flyCable flyDumbbell',
  'legext legextSingle sissy',
  'curlSeated curlStanding curlLying nordic',
  'lateral lateralCable lateralMachine lateralIncline',
  'reverse reverseCable reverseDumbbell facepull',
  'preacher curlIncline curlBar curlCable hammer',
  'overhead overheadDumbbell overheadSingle french pushdown',
  'calfStand calfPress calfSmith calfSingle',
  'crunch crunchMachine legraise crunchDecline abWheel',
].map(g => g.split(' '));

// In jedem zweiten Zyklus ersetzt die Alternative das Original. Gleicher Zielmuskel und gleiche Mithelfer,
// damit die Wochensätze stimmen. Kniebeugen, Bankdrücken, Kreuzheben und Klimmzüge bleiben immer im Plan.
export const ALTERNATIVES = {
  hack: 'smithSquat', legpress: 'lunge', thrust: 'thrustMachine', incline: 'inclineSmith', chestpress: 'dips', ohp: 'shoulderPress',
  pulldown: 'pulldownClose', row: 'rowDumbbell', chestrow: 'tbar', fly: 'flyCable', lateral: 'lateralMachine', lateralCable: 'lateralIncline',
  reverse: 'reverseCable', facepull: 'reverseDumbbell', preacher: 'curlBar', curlIncline: 'curlCable', overheadDumbbell: 'french', overhead: 'overheadSingle',
  calfStand: 'calfPress', crunch: 'crunchMachine',
};
