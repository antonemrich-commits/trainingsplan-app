# Trainingsplan-App (MVP)

Erstellt aus Trainingstagen pro Woche (2–6) und Trainingserfahrung automatisch einen 6-Wochen-Plan: Übungen, Reihenfolge, Sätze, Wiederholungen, RIR.

- `exercises.js`: Übungskatalog mit Zielmuskel, mittrainierten Muskeln und Wiederholungsbereich
- `generator.js`: Split-Vorlagen und Regeln für Volumen, RIR und Deload
- `progress.js`: Vorschlag für Gewicht und Wiederholungen aus dem letzten Training
- `store.js`: Trainingsfortschritt, eingetragene Sätze, Wochenwechsel
- `app.js`, `index.html`, `style.css`: Handy-Oberfläche ohne Build-Schritt
- `sw.js`, `manifest.webmanifest`: Installation auf dem Home-Bildschirm und Offline-Modus

Alle Eingaben bleiben im Speicher des Geräts, es gibt keinen Server.

`npm start` startet die App auf http://localhost:8080, `npm test` prüft alle Kombinationen.
