---
title: Portfolio
description: >-
  Alles, was Kalkar IT Solutions selbst entwickelt: Spiele, Apps und Werkzeuge
  für iPhone, iPad, Mac, Android, Browser und Smart Home. Aus Kalkar am Niederrhein.
layout: portfolio
url: /portfolio/

kopf:
  titel: Selbst gebaut, in Kalkar.
  text: >-
    Spiele, Apps und Werkzeuge von Kalkar IT Solutions. Vieles davon können
    Sie heute schon ausprobieren.

# One entry per product, mixed on purpose: no two games, no two wide tiles
# after each other. A row is one wide tile ("breit") or a pair of a large one
# ("gross") and a small one; "gespiegelt" puts the picture on the left. "bild"
# is a file in assets/portfolio/, "form" its frame: voll (fills the tile),
# fenster (a window that runs out of the tile), geraete or handy. "quelle" is a credit under it. Colours: the world of each product,
# on its tile only.
produkte:
  - { id: bahnbaron, breit: true, name: Bahnbaron, form: voll, bild: bahnbaron.webp, alt: "Eine gewachsene Pixelstadt mit Häusern, Straßen und zwei Bahnstrecken, auf denen Güterzüge fahren", grund: "#17331f", schrift: "#ffffff", knopf: "#ffd15c", knopf_schrift: "#1d1a10",
      satz: "Aus einem Gleis wird eine Stadt.", text: "Züge fahren lassen, Höfe und Läden verbinden, immer weiterbauen. Mit eigenem Kindermodus.", geraete: "iPhone, iPad, Android", preis: "Ohne Werbung, Vollversion einmalig", stand: Erscheint bald, link: "https://bahnbaron.app/", linktext: Bahnbaron ansehen }
  - { id: tourenfuchs, gross: true, name: Tourenfuchs, form: voll, bild: tourenfuchs.webp, alt: "Eine Rundwanderung mit neun Wegpunkten auf der Karte, steile Abschnitte rot markiert", quelle: "Karte: © OpenStreetMap-Mitwirkende, SRTM, OpenTopoMap (CC-BY-SA)", grund: "#e3efc9", schrift: "#14301f", knopf: "#1f4a2f", knopf_schrift: "#ffffff",
      satz: "Findet den Weg auch ohne Netz.", text: "Wandern und Radfahren mit Karte, Navigation und Höhenprofil, alles offline. An jedem Abzweig tippt die Uhr ans Handgelenk.", geraete: "iPhone, iPad, Mac, Apple Watch", preis: "Kostenlos, Plus einmal 7,99 €", stand: Beta, link: "https://tourenfuchs.de/", linktext: Tourenfuchs ansehen }
  - { id: kompakt, name: Kalkar Kompakt, form: handy, bild: kompakt.webp, alt: "Der Startbildschirm mit Wetter, Abfuhrterminen, Veranstaltungen und Hofläden", grund: "#f1cdbd", schrift: "#4a1c10", knopf: "#8f3b22", knopf_schrift: "#ffffff",
      satz: "Die ganze Stadt auf einen Blick.", text: "Wetter und Rhein, Abfuhrtermine, Veranstaltungen, Hofläden und Vereine. Kein Angebot der Stadt Kalkar.", geraete: "Browser, iPhone, iPad, Android", preis: "Kostenlos, ohne Konto", stand: Läuft, link: /kompakt/, linktext: Kalkar Kompakt ansehen }
  - { id: morgenausgabe, name: Morgenausgabe, form: fenster, bild: morgenausgabe.webp, alt: "Die Leseansicht mit einem Artikel und der Liste neuer Beiträge", grund: "#d5e4e1", schrift: "#12302f", knopf: "#1f5a57", knopf_schrift: "#ffffff",
      satz: "Nachrichten, die irgendwann zu Ende sind.", text: "Ihre Lieblingsseiten als ruhige Ausgabe, jeden Tag. Ohne Konto, ohne Werbung, ohne Algorithmus.", geraete: "iPhone, iPad, Mac", preis: "Kostenlos, Plus einmal 4,99 €", stand: Beta, link: /morgenausgabe/, linktext: Morgenausgabe ansehen }
  - { id: blende, gross: true, name: Blende, form: fenster, bild: blende.webp, alt: "Ein Bergpanorama in der Bearbeitung mit Reglern für Licht und Farbe", grund: "#0f1419", schrift: "#f3f5f7", knopf: "#7fd858", knopf_schrift: "#0c1608",
      satz: "Mehr aus Apple Fotos holen.", text: "Bewerten, filtern und bearbeiten, direkt in der eigenen Fotomediathek. Ohne Import, ohne zweiten Katalog.", geraete: "Mac, iPad, iPhone", preis: "Kostenlos, Trinkgeld freiwillig", stand: Erscheint bald, link: /blende/, linktext: Mehr zu Blende }
  - { id: panzergefecht, breit: true, name: Panzergefecht, form: geraete, bild: panzergefecht.webp, alt: "Panzergefecht auf iPhone, iPad, Fernseher, Mac und Apple Watch", grund: "#1a2115", schrift: "#f6f1df", knopf: "#f5b63f", knopf_schrift: "#1b1606",
      satz: "Der Letzte gewinnt.", text: "Schnelle Panzerduelle von oben: allein, gegeneinander oder im Trupp gegen Wellen. Läuft sofort im Browser.", geraete: "Browser, iPhone, iPad, Mac, Android", preis: "Ohne Werbung, ohne Anmeldung", stand: Jetzt spielbar, link: "https://panzergefecht.de/", linktext: Jetzt spielen }
  - { id: busclear, gross: true, name: Busclear, form: fenster, bild: busclear.webp, alt: "Die Übersicht einer KNX-Anlage mit Helligkeit, Wetter und einem Hinweis auf eine Auffälligkeit", grund: "#dcebc4", schrift: "#18260c", knopf: "#33600f", knopf_schrift: "#ffffff",
      satz: "Sehen, was im Smart Home wirklich passiert.", text: "Zeigt jedes Telegramm auf dem KNX-Bus im Klartext, ordnet es dem ETS-Projekt zu und findet Fehler in der Anlage.", geraete: "Home Assistant, Linux, iPhone, iPad, Mac, Android", preis: "Kostenlos, Plus ab 24,99 € im Jahr", stand: Läuft, link: "https://busclear.de/", linktext: Busclear ansehen }
  - { id: rechenfaden, name: Rechenfaden, form: fenster, bild: rechenfaden.webp, alt: "Ein Fundament als verbundene Rechnung: Länge, Breite und Preise hängen mit Fäden zusammen", grund: "#cfdcff", schrift: "#101f4d", knopf: "#2456d6", knopf_schrift: "#ffffff",
      satz: "Ändert sich eine Zahl, rechnet alles mit.", text: "Für Wandfarbe, Terrasse, Bad und Stromkosten, also für alles, was mehr als eine Zeile braucht.", geraete: "iPhone, iPad, Mac", preis: "Kostenlos, Trinkgeld freiwillig", stand: Erscheint bald, link: /rechenfaden/, linktext: Rechenfaden ausprobieren }

auftrag:
  titel: Und was fehlt bei Ihnen?
  text: >-
    Alles hier ist selbst entworfen, entwickelt und gestaltet. Genauso
    entsteht, was Sie brauchen. Kundenprojekte stehen hier noch keine, denn das
    Unternehmen gibt es erst seit November 2026.
  leistungen:
    - { name: Apps und Software, text: "Vom kleinen Helfer für die Verwaltung bis zur App fürs Handy." }
    - { name: Webseiten, text: "Für Betriebe, Höfe und Vereine, mit Hosting und Pflege." }
    - { name: Smart Home, text: "Home Assistant und KNX, von der Beratung bis zur Übergabe." }
    - { name: 3D-Druck, text: "Gehäuse und Ersatzteile, die es nicht mehr zu kaufen gibt." }
  knopf: Projekt besprechen
  betreff: Projekt besprechen
  zurueck: Alle Leistungen
---
