---
title: Kalkar Kompakt
description: >-
  Öffentliche Infos zu Kalkar auf einen Blick: Wetter und Rhein,
  Abfuhrtermine, Veranstaltungen, Karte und Öffnungszeiten. Für iPhone,
  iPad, Android und den Browser, ohne Konto. Kein Angebot der Stadt Kalkar.
layout: kompakt
url: /kompakt/

# The web app itself (the Flutter build of kalkar-kompakt, see
# .github/workflows/pages.yml).
app: app/
# The public TestFlight link (group „Beta“) until the App Store link exists.
# Empty: the second button leads to the first section instead.
beta: https://testflight.apple.com/join/KFKCDTay

hero:
  kennung: Bürger-App · iPhone · iPad · Android · Web
  title: Kalkar auf einen Blick.
  text: >-
    Wetter und Rhein, Abfuhrtermine, Veranstaltungen, Hofläden, Vereine
    und das Rathaus: was in Kalkar und den 13 Ortsteilen gerade wichtig
    ist. Zuerst das Wichtigste, Einzelheiten auf Antippen.
  primary: Web-App öffnen
  secondary: Was drin ist
  beta: Beta für iPhone und iPad
  note: Die Beta läuft über TestFlight und öffnet, sobald Apple sie freigegeben hat. Android folgt. Kein Angebot der Stadt Kalkar.

# The screens the phone in the hero runs through, from assets/kompakt/
# (<name>-light.png and <name>-dark.png, 390 × 844 at 2x, taken from the iPhone app).
screens:
  - { name: start, label: Start, alt: "Startseite mit Kacheln für Wetter und Rhein, Abfall, Termine, Einkaufen, Essen und Info" }
  - { name: wetter, label: Wetter & Rhein, alt: "Wetter, Warnungen für den Kreis Kleve und der Pegel des Rheins" }
  - { name: abfall, label: Abfall, alt: "Die nächsten Abfuhren und der Schalter für die Erinnerung am Vorabend" }
  - { name: termine, label: Termine, alt: "Veranstaltungen und Ratssitzungen der Woche" }
  - { name: karte, label: Karte, alt: "Die Karte von Kalkar mit dem Thema Ausflüge" }

# What runs along under the horizon, the Rhine below the town.
ticker:
  - Rhein in Rees · Pegel
  - Warnungen Kreis Kleve
  - Gelbe Tonne · Erinnerung am Vorabend
  - Ratssitzungen
  - Hofläden · jetzt geöffnet
  - Bus · Abfahrten live
  - Apotheken im Notdienst
  - Straßensperrungen
  - Amtsblatt
  - 88 Vereine

sections:
  - id: inhalt
    kennung: Auf einen Blick
    title: Eine Startseite statt zwanzig Webseiten.
    text: >-
      Die Startseite zeigt in Kacheln, was heute zählt: ob es Warnungen
      gibt, wie hoch der Rhein steht, wann die nächste Tonne raus muss, was
      als Nächstes los ist und was gerade geöffnet hat. Ein Tipp auf eine
      Kachel führt zu allem Weiteren.
    facts:
      - { term: Wetter, value: "Warnungen, Vorhersage, Pegel, Pollen" }
      - { term: Abfall, value: "Termine je Straße, Erinnerung am Vorabend" }
      - { term: Termine, value: "Veranstaltungen, Rat, Vereine" }
      - { term: Einkaufen, value: "Märkte und Hofläden, jetzt geöffnet" }
      - { term: Essen, value: "Lokale, jetzt geöffnet" }
      - { term: Vereine, value: "88, nach Art und Ortsteil" }
      - { term: Info, value: "Notfall, Rathaus, Bus, Amtsblatt" }
    shots: [start, wetter, termine]
  - id: karte
    kennung: Unterwegs
    title: Eine Karte, ein Thema.
    text: >-
      Einkaufen, Essen, Bus, Ausflüge, Gesundheit: Die Karte zeigt immer
      ein Thema und bleibt so übersichtlich. Gezeichnet ist sie nur für
      Kalkar und Umgebung, selbst gehostet, nicht bei einem großen
      Kartendienst.
    facts:
      - { term: Karte, value: "OpenStreetMap, selbst gehostet" }
      - { term: Straßen, value: "Sperrungen und Baustellen im Umkreis" }
      - { term: Bus, value: "Abfahrten live" }
      - { term: Ortsteil, value: "Vorschau auf der Startseite" }
    shots: [karte]
  - id: mitmachen
    kennung: Mitmachen
    title: Was fehlt, ergänzt Kalkar selbst.
    text: >-
      Einen Termin oder eine Sperrung melden, einen Verein oder einen
      Hofladen eintragen. Andere bestätigen mit „Stimmt das?“, nach drei
      Bestätigungen steht es in der App.
    facts:
      - { term: Melden, value: "Termine, Sperrungen, Vereine, Hofläden" }
      - { term: Prüfen, value: "drei Bestätigungen von verschiedenen Geräten" }
      - { term: Konto, value: keins nötig }
    # The little report in the section, how it gets confirmed.
    report:
      kind: Gemeldet · Sperrung
      title: Markt
      text: Donnerstags bis 13 Uhr gesperrt, Wochenmarkt
      ask: Stimmt das?
      done: Steht jetzt in der App
      example: Beispiel
  - id: haltung
    kennung: Haltung
    title: Ruhig, offen und aus der Nähe.
    text: >-
      Die Daten kommen aus öffentlichen Quellen wie dem Deutschen
      Wetterdienst, der Warn-App NINA, den Pegeln am Rhein und den Seiten
      der Stadt. Kein Konto, keine Werbung, keine Nutzungsanalyse. Auf
      Deutsch und Englisch.
    facts:
      - { term: Web, value: "jetzt, im Browser" }
      - { term: Apps, value: "iPhone und iPad als Beta, Android in Arbeit" }
      - { term: Sprachen, value: "Deutsch, Englisch" }
      - { term: Von, value: "Kalkar IT Solutions" }
---
