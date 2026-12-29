---
title: Rechenfaden
description: >-
  Rechner für iPhone, iPad und Mac, in dem Zahlen Namen haben und
  miteinander verbunden sind. Kostenlos, ohne Konto und ohne Tracking.
layout: rechenfaden
url: /rechenfaden/

# The App Store link once the app is out; empty, the page says it comes soon.
store: ""

hero:
  kennung: Rechner · iPhone · iPad · Mac
  title: Ändert sich eine Zahl, rechnet alles mit.
  text: >-
    In Rechenfaden haben Zahlen Namen und sind miteinander verbunden. Für
    Wandfarbe, Terrasse, Bad und Stromkosten, also alles, was mehr als eine
    Zeile braucht.
  store: Im App Store laden
  soon: Erscheint bald im App Store
  help: Hilfe & Kontakt

facts:
  - [Preis, "kostenlos, alle Funktionen frei, freiwilliges Trinkgeld"]
  - [Einheiten, "m, m², €, €/m², Stück, h, kWh und mehr"]
  - [Daten, "bleiben auf dem Gerät, ohne Konto und ohne Netz"]
  - [Quelltext, "[offen auf GitHub](https://github.com/regetskcob/rechenfaden), MIT-Lizenz"]

# The calculation on the page: the example „Wandfarbe“ of the app, with two
# coats and 35 m² a bucket fixed.
demo:
  hint: Zieh an einer Zahl.
  inputs:
    - { id: laenge, name: Länge, unit: m, value: 5, min: 2, max: 10, step: 0.1 }
    - { id: breite, name: Breite, unit: m, value: 4, min: 2, max: 10, step: 0.1 }
    - { id: hoehe, name: Höhe, unit: m, value: 2.5, min: 2, max: 4, step: 0.1 }
    - { id: preis, name: Preis je Eimer, unit: €, value: 39.9, min: 15, max: 90, step: 0.1 }
  note: Zwei Anstriche, ein Eimer reicht für 35 m².

more:
  - title: Als Zettel oder als Fläche
    text: >-
      Dieselbe Rechnung steht als Liste da oder als Karten, die Fäden
      verbinden. Auf iPad und Mac siehst du beides nebeneinander. Lange
      Rechnungen gliederst du in Gruppen und klappst sie zu.
  - title: Einheiten passen auf
    text: >-
      Aus Metern werden Quadratmeter, aus Quadratmetern und Preis werden
      Euro. Was nicht zusammenpasst, wird nicht addiert. Aufrunden,
      abrunden, Minimum und Maximum sind dabei.
  - title: Weitergeben und wiederverwenden
    text: >-
      Teile ein Blatt als PDF, Bild oder Text, sichere es als Vorlage oder
      hol seine Summe in ein anderes Blatt. Dort bleibt sie aktuell.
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
Wie die App mit Daten umgeht, steht unter [Datenschutz](/datenschutz/#rechenfaden).
