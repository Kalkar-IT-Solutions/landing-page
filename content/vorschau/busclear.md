---
title: Busclear
description: Busmonitor und Diagnose für KNX, für Elektriker und Selbermacher.
layout: produkt
url: /vorschau/busclear/
ordner: busclear
vorschau: hero-ipad
# A draft: this product has a site of its own. The page shows how it would look
# there and is never built for kalkar-it.de (hugo -D shows it).
draft: true

knopf: { text: Beta ausprobieren, link: "https://busclear.de/beta/" }
zweiter: { text: Add-on für Home Assistant, link: "https://busclear.de/addon/" }

farbe: "#f6f8f2"

auftakt:
  satz: Warum ging das Licht an?
  text: Auf dem KNX-Bus steht die Antwort, nur nicht lesbar. Busclear übersetzt jedes Telegramm in einen Satz. Drück mal auf den Taster.
  fakten: iPhone, iPad, Mac, Android, Home Assistant und Linux. Alles bleibt in deinem Netz.

motiv:
  telegramme:
    - { roh: "1.1.32 → 2/0/2  0C 58", text: "Im Bad sind es 22,24 °C." }
    - { roh: "1.2.20 → 4/0/0  04 7E", text: "Die Wetterstation meldet 11,5 °C draußen." }
    - { roh: "1.1.30 → 3/2/0  B3", text: "Jemand hat den Rollladen auf 70 Prozent gestellt." }
    - { roh: "1.1.12 → 3/0/0  B3", text: "Der Rollladen meldet: 70 Prozent unten." }

wand:
  - satz: Mitlesen, was im Haus passiert.
    text: Jede Zeile sagt, wer was geschaltet hat. Tippst du eine an, siehst du den Auslöser und was danach geschah.
    mehr: Busclear liest dein ETS-Projekt und kennt dann alle Namen. Ohne Projekt lernst du die Anlage an, indem du Taster drückst und benennst. Ausprobieren kannst du alles im Demo-Haus, ganz ohne eigene Anlage.
    bilder: [{ name: live-ipad, alt: "Live-Telegramme des Demo-Hauses mit Absender, Name und Wert" }]
  - form: handy
    satz: Abhaken statt ablaufen.
    text: Zur Inbetriebnahme fragt Busclear alle Adressen ab und hakt ab, was antwortet. Das Protokoll für den Kunden kommt als PDF.
    mehr: Für Elektriker ist das der schnelle Weg zur Übergabe, mit Unterschriftsfeld. Später findet dieselbe Prüfung den Fühler, der seit Dienstag schweigt, und den Taster, der das falsche Format schickt.
    bilder:
      - { name: commissioning-phone, alt: "Die Checkliste zur Inbetriebnahme, 32 von 32 beantwortet" }
      - { name: health-phone, alt: "Die Gesundheitsprüfung: 31 von 32 Adressen haben geantwortet" }
  - form: handy
    satz: Auch in Home Assistant.
    text: Als Add-on läuft Busclear neben deiner Automation und liest ab Werk nur mit.
    mehr: So siehst du, was auf deinem Bus passiert, bevor du darauf etwas aufbaust. Add-on und Linux-Version kosten nichts, der Quelltext ist offen.
    bilder: [{ name: overview-phone, alt: "Die Übersicht auf dem Handy mit Rauchmelder, Helligkeit und Wetter" }]

dazu: Baust du gerade? „Haus planen“ führt vom Wunsch über jeden Raum zu Unterlagen, mit denen dein Elektriker etwas anfangen kann.

preis:
  titel: Bezahlen, wenn es Arbeit spart.
  text: Ausprobieren kannst du beides, und in der Beta ist noch alles frei.
  stufen:
    - { name: Free, preis: 0 €, text: "Der Blick auf die eigene Anlage." }
    - { name: Plus, preis: "24,99 € im Jahr oder einmal 69 €", text: "Mehr Werkzeuge für dein Haus und der Abgleich zwischen deinen Geräten." }
    - { name: Pro, preis: "149 € im Jahr oder 14,99 € im Monat", text: "Für die Inbetriebnahme, also vor allem für Elektriker." }
---

## Kontakt

Fragen, Fehler, Wünsche: [hi@kalkar-it.de](mailto:hi@kalkar-it.de).
