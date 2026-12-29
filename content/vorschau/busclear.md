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

farben:
  { grund: "#f2f7e8", schrift: "#18260c", knopf: "#33600f", knopf_schrift: "#ffffff",
    a: "#cfe5ac", a_schrift: "#18260c", b: "#33600f", b_schrift: "#f3fae8", c: "#14200a", c_schrift: "#e4f3cf" }

auftakt:
  lage: neben
  motiv: taster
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
  - form: fenster
    breit: true
    ton: a
    satz: Mitlesen, was im Haus passiert.
    text: Jede Zeile sagt, wer was geschaltet hat. Tippst du eine an, siehst du den Auslöser und was danach geschah.
    mehr: Busclear liest dein ETS-Projekt und kennt dann alle Namen. Ohne Projekt lernst du die Anlage an, indem du Taster drückst und benennst. Ausprobieren kannst du alles im Demo-Haus, ganz ohne eigene Anlage.
    bilder: [{ name: live-ipad, alt: "Live-Telegramme des Demo-Hauses mit Absender, Name und Wert" }]
  - form: handy
    gross: true
    ton: b
    satz: Abhaken statt ablaufen.
    text: Zur Inbetriebnahme fragt Busclear alle Adressen ab und hakt ab, was antwortet. Das Protokoll für den Kunden kommt als PDF.
    mehr: Für Elektriker ist das der schnelle Weg zur Übergabe, mit Unterschriftsfeld. Später findet dieselbe Prüfung den Fühler, der seit Dienstag schweigt, und den Taster, der das falsche Format schickt.
    bilder:
      - { name: commissioning-phone, alt: "Die Checkliste zur Inbetriebnahme, 32 von 32 beantwortet" }
      - { name: health-phone, alt: "Die Gesundheitsprüfung: 31 von 32 Adressen haben geantwortet" }
  - form: handy
    ton: c
    satz: Auch in Home Assistant.
    text: Als Add-on läuft Busclear neben deiner Automation und liest ab Werk nur mit.
    mehr: So siehst du, was auf deinem Bus passiert, bevor du darauf etwas aufbaust. Add-on und Linux-Version kosten nichts, der Quelltext ist offen.
    bilder: [{ name: overview-phone, alt: "Die Übersicht auf dem Handy mit Rauchmelder, Helligkeit und Wetter" }]

dazu: Baust du gerade? „Haus planen“ führt vom Wunsch über jeden Raum zu Unterlagen, mit denen dein Elektriker etwas anfangen kann.

preis:
  titel: Bezahlen, wenn es Arbeit spart.
  text: Der Blick auf die eigene Anlage ist frei. Plus kostet 24,99 € im Jahr oder einmal 69 €, Pro für die Inbetriebnahme 149 € im Jahr oder 14,99 € im Monat. Beides kannst du erst ausprobieren, und in der Beta ist noch alles frei.

---

## Kontakt

Fragen, Fehler, Wünsche: [hi@kalkar-it.de](mailto:hi@kalkar-it.de).
