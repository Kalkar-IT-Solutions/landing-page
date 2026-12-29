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

# One entry per product, mixed on purpose: no two games and no two times the same
# device after each other. "bilder" are files in assets/, each in its "geraet"
# (assets/css/geraete.css). "quelle" is a credit.
produkte:
  - id: bahnbaron
    name: "Bahnbaron"
    stand: "Erscheint bald"
    satz: "Aus einem Gleis wird eine Stadt."
    text: "Züge fahren lassen, Höfe und Läden verbinden, immer weiterbauen. Mit eigenem Kindermodus."
    geraete: "iPhone, iPad, Android"
    preis: "Ohne Werbung, Vollversion einmalig"
    link: "https://bahnbaron.app/"
    linktext: "Bahnbaron ansehen"
    bilder:
      - { geraet: tablet, bild: produkt/bahnbaron/stadt.webp, alt: "Eine gewachsene Pixelstadt mit Häusern, Straßen und zwei Bahnstrecken, auf denen Güterzüge fahren" }
  - id: tourenfuchs
    name: "Tourenfuchs"
    stand: "Beta"
    satz: "Findet den Weg auch ohne Netz."
    text: "Wandern und Radfahren mit Karte, Navigation und Höhenprofil, alles offline. An jedem Abzweig tippt die Uhr ans Handgelenk."
    geraete: "iPhone, iPad, Mac, Apple Watch"
    preis: "Kostenlos, Plus einmal 7,99 €"
    link: "https://tourenfuchs.de/"
    linktext: "Tourenfuchs ansehen"
    quelle: "Karte: © OpenStreetMap-Mitwirkende, SRTM, OpenTopoMap (CC-BY-SA)"
    bilder:
      - { geraet: iphone, bild: produkt/tourenfuchs/h-navigation.webp, alt: "Navigation auf einer Rundwanderung: in 200 Metern rechts" }
      - { geraet: uhr, bild: produkt/tourenfuchs/uhr.webp, alt: "Derselbe Abzweig auf der Apple Watch" }
  - id: morgenausgabe
    name: "Morgenausgabe"
    stand: "Beta"
    satz: "Nachrichten, die irgendwann zu Ende sind."
    text: "Ihre Lieblingsseiten als ruhige Ausgabe, jeden Tag. Ohne Konto, ohne Werbung, ohne Algorithmus."
    geraete: "iPhone, iPad, Mac"
    preis: "Kostenlos, Plus einmal 4,99 €"
    link: "/morgenausgabe/"
    linktext: "Morgenausgabe ansehen"
    bilder:
      - { geraet: laptop, bild: produkt/morgenausgabe/lesen.webp, alt: "Die Leseansicht mit einem Artikel und der Liste neuer Beiträge" }
  - id: kompakt
    name: "Kalkar Kompakt"
    stand: "Läuft"
    satz: "Die ganze Stadt auf einen Blick."
    text: "Wetter und Rhein, Abfuhrtermine, Veranstaltungen, Hofläden und Vereine. Kein Angebot der Stadt Kalkar."
    geraete: "Browser, iPhone, iPad, Android"
    preis: "Kostenlos, ohne Konto"
    link: "/kompakt/"
    linktext: "Kalkar Kompakt ansehen"
    bilder:
      - { geraet: iphone, bild: produkt/kompakt/h-start.webp, alt: "Der Startbildschirm mit Wetter, Abfuhrterminen, Veranstaltungen und Hofläden" }
      - { geraet: iphone, bild: produkt/kompakt/h-termine.webp, alt: "Die nächsten Veranstaltungen in Kalkar" }
  - id: blende
    name: "Blende"
    stand: "Erscheint bald"
    satz: "Mehr aus Apple Fotos holen."
    text: "Bewerten, filtern und bearbeiten, direkt in der eigenen Fotomediathek. Ohne Import, ohne zweiten Katalog."
    geraete: "Mac, iPad, iPhone"
    preis: "Kostenlos, Trinkgeld freiwillig"
    link: "/blende/"
    linktext: "Mehr zu Blende"
    bilder:
      - { geraet: laptop, bild: portfolio/blende.webp, alt: "Ein Bergpanorama in der Bearbeitung mit Reglern für Licht und Farbe" }
  - id: rechenfaden
    name: "Rechenfaden"
    stand: "Beta"
    satz: "Ändert sich eine Zahl, rechnet alles mit."
    text: "Für Wandfarbe, Terrasse, Bad und Stromkosten, also für alles, was mehr als eine Zeile braucht."
    geraete: "iPhone, iPad, Mac"
    preis: "Kostenlos, Trinkgeld freiwillig"
    link: "/rechenfaden/"
    linktext: "Rechenfaden ausprobieren"
    bilder:
      - { geraet: iphone, bild: produkt/rechenfaden/h-zettel.webp, alt: "Eine Badsanierung als Zettel, Zeile für Zeile" }
      - { geraet: iphone, bild: produkt/rechenfaden/h-flaeche.webp, alt: "Wandfarbe als Karten, die Fäden verbinden" }
  - id: panzergefecht
    name: "Panzergefecht"
    stand: "Jetzt spielbar"
    satz: "Der Letzte gewinnt."
    text: "Schnelle Panzerduelle von oben: allein, gegeneinander oder im Trupp gegen Wellen. Läuft sofort im Browser."
    geraete: "Browser, iPhone, iPad, Mac, Apple TV, Apple Watch, Android"
    preis: "Ohne Werbung, ohne Anmeldung"
    link: "https://panzergefecht.de/"
    linktext: "Jetzt spielen"
    bilder:
      - { geraet: laptop, bild: produkt/panzergefecht/gefecht.webp, alt: "Ein Gefecht in der Wüste von oben" }
      - { geraet: iphone, bild: produkt/panzergefecht/h-gefecht.webp, alt: "Dasselbe Spiel auf dem iPhone mit zwei Sticks" }
  - id: busclear
    name: "Busclear"
    stand: "Läuft"
    satz: "Sehen, was im Smart Home wirklich passiert."
    text: "Zeigt jedes Telegramm auf dem KNX-Bus im Klartext, ordnet es dem ETS-Projekt zu und findet Fehler in der Anlage."
    geraete: "Home Assistant, Linux, iPhone, iPad, Mac, Android"
    preis: "Kostenlos, Plus ab 24,99 € im Jahr"
    link: "https://busclear.de/"
    linktext: "Busclear ansehen"
    bilder:
      - { geraet: tablet, bild: produkt/busclear/hero-ipad.webp, alt: "Die Übersicht einer KNX-Anlage mit Helligkeit, Wetter und einem Hinweis auf eine Auffälligkeit" }

auftrag:
  titel: Und was fehlt bei Ihnen?
  text: >-
    Alles hier ist selbst entworfen, entwickelt und gestaltet. Genauso
    entsteht, was Sie brauchen. Kundenprojekte stehen hier noch keine, denn das
    Unternehmen gibt es erst seit November 2026.
---
