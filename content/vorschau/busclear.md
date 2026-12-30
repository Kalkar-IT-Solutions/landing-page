---
title: Busclear
description: Busmonitor und Diagnose für KNX, für Elektriker und Selbermacher.
layout: produkt
url: /vorschau/busclear/
ordner: busclear
# A draft: this product has a site of its own. The page shows how it would look
# there and is never built for kalkar-it.de (hugo -D shows it).
draft: true

knopf: { text: Beta ausprobieren, link: "https://busclear.de/beta/" }
zweiter: { text: Add-on für Home Assistant, link: "https://busclear.de/addon/" }

farbe: "#f6f8f2"

auftakt:
  satz: Warum ging das Licht an?
  text: Dein KNX-Bus weiß es, nur schreibt er in Zahlen. Busclear macht daraus einen Satz.
  fakten: iPhone, iPad, Mac, Android, Home Assistant und Linux. Alles bleibt in deinem Netz.

# The light goes on by itself once, then it is the switch of the visitor.
motiv:
  start: { roh: "1.1.20 → 1/0/0  01", text: "Weil der Bewegungsmelder im Wohnzimmer jemanden gesehen hat." }
  telegramme:
    - { roh: "1.1.32 → 2/0/2  0C 58", text: "Im Bad sind es 22,24 °C." }
    - { roh: "1.2.20 → 4/0/0  04 7E", text: "Die Wetterstation meldet 11,5 °C draußen." }
    - { roh: "1.1.30 → 3/2/0  B3", text: "Jemand hat den Rollladen auf 70 Prozent gestellt." }
    - { roh: "1.1.12 → 3/0/0  B3", text: "Der Rollladen meldet: 70 Prozent unten." }
    - { roh: "1.2.20 → 4/0/3  00", text: "Es regnet nicht." }
  taster: { roh: "1.1.30 → 1/0/0", text: "Weil du gerade auf den Taster gedrückt hast." }

wand:
  - satz: Und was war sonst noch los?
    text: Busclear hört mit und übersetzt jedes Telegramm. Drück auf die Tasten und schau, was der Bus dazu sagt.
    mehr: In der App tippst du eine Zeile an und siehst, was sie ausgelöst hat und was danach geschah. Busclear liest dein ETS-Projekt und kennt dann alle Namen. Ohne Projekt lernst du die Anlage an, indem du Taster drückst und benennst. Ausprobieren kannst du alles im Demo-Haus, ganz ohne eigene Anlage.
    bilder: [{ name: live-ipad, alt: "Live-Telegramme des Demo-Hauses mit Absender, Name und Wert" }]
  - form: handy
    satz: Antworten eigentlich alle?
    text: Im Demo-Haus haben von 32 Adressen 31 geantwortet. Welche schweigt, zeigt ein Tipp auf „Stumm“.
    mehr: Für Elektriker ist das der schnelle Weg zur Übergabe, das Protokoll kommt als PDF mit Unterschriftsfeld. Später findet dieselbe Prüfung den Fühler, der seit Dienstag schweigt, und den Taster, der das falsche Format schickt. Baust du gerade erst, führt „Haus planen“ vom Wunsch über jeden Raum zu Unterlagen, mit denen dein Elektriker etwas anfangen kann.
    bilder:
      - { name: commissioning-phone, leiste: "#f5f8f0", alt: "Die Checkliste zur Inbetriebnahme, 32 von 32 beantwortet" }
      - { name: health-phone, leiste: "#f5f8f0", alt: "Die Gesundheitsprüfung: 31 von 32 Adressen haben geantwortet" }
  - form: handy
    satz: Und mit Home Assistant?
    text: Busclear macht aus deinem ETS-Projekt die Einträge für Licht, Rollladen und Heizung. Du wählst aus, was du übernehmen willst.
    mehr: Busclear läuft auch selbst als Add-on in Home Assistant und liest ab Werk nur mit. So siehst du, was auf deinem Bus passiert, bevor du darauf etwas aufbaust. Add-on und Linux-Version kosten nichts, der Quelltext ist offen.
    # A plain button on purpose: the official badge carries the Home Assistant
    # logo, which needs a written permission on the page of a paid product.
    knopf: { text: Add-on hinzufügen, link: "https://my.home-assistant.io/redirect/supervisor_add_addon_repository/?repository_url=https%3A%2F%2Fgithub.com%2Fregetskcob%2FBusclear" }
    bilder: [{ name: homeassistant-phone, leiste: "#f5f8f0", alt: "64 Entitäten für Home Assistant aus dem ETS-Projekt, nach Typ und Raum auswählbar" }]

preis:
  titel: Und was kostet das?
  text: In der Beta nichts. Danach bleibt der Blick auf die eigene Anlage frei. Plus für dein Haus kostet 24,99 € im Jahr oder einmal 69 €, Pro für die Inbetriebnahme 149 € im Jahr oder 14,99 € im Monat.
---

## Kontakt

Fehler und Wünsche schickst du am besten aus der App, unter Einstellungen, „Feedback geben“. Dort liest du auch die Antwort. Sonst: [hi@kalkar-it.de](mailto:hi@kalkar-it.de).
