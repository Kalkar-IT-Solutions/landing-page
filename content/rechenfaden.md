---
title: Rechenfaden
description: >-
  Rechner für iPhone, iPad und Mac, in dem Zahlen Namen haben und
  miteinander verbunden sind. Ohne Konto und ohne Tracking.
layout: produkt
url: /rechenfaden/
ordner: rechenfaden
vorschau: haus

# The public TestFlight link; the App Store link takes its place once the app
# is out.
knopf: { text: Beta in TestFlight testen, kurz: Beta testen, link: "https://testflight.apple.com/join/2UbP2w3q" }
zweiter: { text: Quelltext auf GitHub, link: "https://github.com/regetskcob/rechenfaden" }

farben:
  { grund: "#e4ebff", schrift: "#101f4d", knopf: "#2456d6", knopf_schrift: "#ffffff",
    a: "#ffffff", a_schrift: "#101f4d", b: "#2456d6", b_schrift: "#ffffff", c: "#c4f0d3", c_schrift: "#0d3a22" }

auftakt:
  lage: neben
  motiv: faeden
  satz: Ändert sich eine Zahl, rechnet alles mit.
  text: Wie viele Eimer Farbe braucht das Zimmer? Zieh an einer Zahl und sieh den Fäden zu.
  fakten: Für iPhone, iPad und Mac. Alles frei, ohne Konto.

wand:
  - form: fenster
    breit: true
    ton: a
    satz: Vom Fundament bis zum Dach.
    text: Leg Karten auf eine Fläche und verbinde sie. Beim Gartenhaus siehst du, welche Zahl in welche andere fließt.
    mehr: Das Beispiel hat 44 Werte. Länge, Breite und Wandhöhe führen über Fäden zu Fundament, Wänden und Dach, und was gerade nicht zählt, klappst du zu. Tippst du auf eine Zahl, siehst du, woher sie kommt.
    bilder: [{ name: gartenhaus, lage: "100% 0", alt: "Die Rechnung für ein Gartenhaus als Karten, verbunden durch Fäden: Länge, Breite und Wandhöhe führen zu Grundfläche, Wandfläche und Fundament" }]
  - form: handy
    gross: true
    ton: b
    satz: Als Zettel oder als Fläche.
    text: Dieselbe Rechnung steht untereinander wie auf Papier oder als Karten mit Fäden. Du wechselst mit einem Tipp.
    mehr: Auf iPad und Mac siehst du beides nebeneinander. Einheiten rechnen mit, aus Metern werden Quadratmeter und mit dem Preis Euro. Einen halben Eimer gibt es nicht, darum lässt sich auch aufrunden.
    bilder:
      - { name: h-zettel, alt: "Eine Badsanierung als Liste mit Material, Handwerk, Puffer und Mehrwertsteuer" }
      - { name: h-flaeche, alt: "Die Rechnung für Wandfarbe als verbundene Karten" }
  - form: handy
    ton: c
    satz: Was kostet mich mehr Verbrauch?
    text: Zieh am Regler, und die Kurve zeigt, wie der Abschlag mitgeht.
    mehr: So probierst du aus, was sich lohnt, bevor du es bezahlst. Das Blatt lässt sich als Vorlage sichern und im nächsten Jahr mit neuen Zahlen wieder benutzen.
    bilder: [{ name: h-strom, alt: "Stromkosten mit Regler und Kurve für den Abschlag" }]

dazu: Fertige Blätter gibst du als PDF, Bild oder Text weiter, auf Wunsch mit dem ganzen Rechenweg. Die Summe eines Blattes kannst du in ein anderes holen, dort bleibt sie aktuell.

preis:
  titel: Alles ist frei.
  text: Keine Werbung, kein Abo, kein Konto. Wer mag, gibt in der App ein Trinkgeld, es schaltet nichts frei. Der Quelltext steht offen auf GitHub.

demo:
  hint: Zieh an einer Zahl.
  inputs:
    - { id: laenge, name: Länge, unit: m, value: 5, min: 2, max: 10, step: 0.1 }
    - { id: breite, name: Breite, unit: m, value: 4, min: 2, max: 10, step: 0.1 }
    - { id: hoehe, name: Höhe, unit: m, value: 2.5, min: 2, max: 4, step: 0.1 }
    - { id: preis, name: Preis je Eimer, unit: €, value: 39.9, min: 15, max: 90, step: 0.1 }
  note: Zwei Anstriche, ein Eimer reicht für 35 m².
---

## Hilfe

- **Einstieg:** Die Einführung und fertige Beispiele lassen sich im Menü der
  App jederzeit wieder öffnen.
- **Rechnung beschreiben:** Auf Geräten mit Apple Intelligence schlägt das
  Sprachmodell auf dem Gerät einen Rechenweg vor. Gerechnet wird immer in
  der App.
- **Lasermessgerät:** Bluetooth einschalten und das Gerät in der App suchen.
  Unterstützt werden Geräte von Leica und Bosch; geprüft ist das bisher nur
  mit nachgebildeten Geräten.
- **Trinkgeld:** Es ist freiwillig und schaltet nichts frei. Bezahlt wird
  einmalig über den App Store.

## Kontakt

Fragen, Fehler, Wünsche: [hi@kalkar-it.de](mailto:hi@kalkar-it.de) oder im
[öffentlichen Repository](https://github.com/regetskcob/rechenfaden/issues).
Wie die App mit Daten umgeht, steht unter [Datenschutz](/rechenfaden/datenschutz/).
