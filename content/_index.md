---
title: Technik, die läuft
description: >-
  IT-Hilfe aus Kalkar für Zuhause, für Betrieb und Hof und für den Verein:
  Computer, Handy, WLAN, Webseiten, Smart Home und Software nach Maß. Ein Ansprechpartner,
  der vorbeikommt und den Preis vorher nennt.
layout: neu
# The start page since 1.12.2026: the ride (layouts/neu.html). The preview
# address of before leads here. Prices of data/preise.yaml beside the
# services only with "preise: true".
aliases: [/neu/]
preise: false

# The ride in page order; layouts/neu.html builds the frame of each scene
# from this table and takes its inside from layouts/_partials/neu/<id>.html.
#   id       one word: anchor, partial, CSS file and place of the stage
#   wort     the name of the scene as a word
#   flaeche  ground of the scene in the reading version: offen (the page
#            itself), hell, vertieft, weiss, dunkel, nacht
#   himmel   sky behind its drawing in the reading version: morgen, mittag,
#            nachmittag, abend, nacht
#   tag      time of day at its start and its end, 0 sunrise to 1 night
#   strecke  scroll way of the ride in svh, desk and phone (below 840 px)
#   halt     the stop: from and to as progress of the scene, if it has one
#   kopf     its label in the head line, if it has one
szenen:
  - { id: hero,      wort: Start,     flaeche: offen,    himmel: morgen,     tag: [0.00, 0.06], strecke: [240, 200] }
  - { id: einstiege, wort: Einstiege, flaeche: hell,     himmel: morgen,     tag: [0.06, 0.10], strecke: [140, 110], halt: [0.30, 0.78] }
  - { id: zuhause,   wort: Zuhause,   flaeche: hell,     himmel: morgen,     tag: [0.10, 0.18], strecke: [400, 300], halt: [0.22, 1.00], kopf: Zuhause }
  - { id: abo,       wort: Abo,       flaeche: dunkel,   himmel: mittag,     tag: [0.18, 0.26], strecke: [260, 210], halt: [0.00, 0.86], kopf: Abo }
  - { id: heimnetz,  wort: Heimnetz,  flaeche: hell,     himmel: mittag,     tag: [0.26, 0.34], strecke: [300, 230] }
  - { id: betrieb,   wort: Betrieb,   flaeche: hell,     himmel: mittag,     tag: [0.34, 0.44], strecke: [420, 330], halt: [0.22, 0.90], kopf: Betrieb und Hof }
  - { id: verein,    wort: Verein,    flaeche: dunkel,   himmel: nachmittag, tag: [0.44, 0.54], strecke: [400, 320], halt: [0.22, 0.90], kopf: Verein }
  - { id: netz,      wort: Netz,      flaeche: hell,     himmel: nachmittag, tag: [0.54, 0.62], strecke: [420, 320] }
  - { id: werkstatt, wort: Werkstatt, flaeche: vertieft, himmel: nachmittag, tag: [0.62, 0.78], strecke: [300, 230] }
  # The field of the projects is out until there are real references; to
  # bring it back, put this line in again and give werkstatt tag [0.62, 0.70],
  # strecke [240, 180]:
  # - { id: flur,      wort: Flur,      flaeche: dunkel,   himmel: abend,      tag: [0.70, 0.78], strecke: [420, 320], halt: [0.20, 0.90], kopf: Projekte }
  - { id: weg,       wort: Weg,       flaeche: hell,     himmel: abend,      tag: [0.78, 0.86], strecke: [380, 290] }
  - { id: mensch,    wort: Mensch,    flaeche: weiss,    himmel: abend,      tag: [0.86, 0.94], strecke: [240, 190], halt: [0.25, 0.88] }
  - { id: fragen,    wort: Fragen,    flaeche: dunkel,   himmel: nacht,      tag: [0.94, 0.98], strecke: [400, 320], halt: [0.18, 1.00], kopf: Fragen }
  - { id: nacht,     wort: Nacht,     flaeche: nacht,    himmel: nacht,      tag: [0.98, 1.00], strecke: [180, 150], halt: [0.00, 1.00] }

# Every word of the page, by scene (texte.<id>, handed to its partial as .t)
# and the words all scenes share (texte.gemeinsam, handed as .g; the head
# line and the foot take theirs from there too). Links in running text are
# Markdown with a path from the root (RenderString); "ziel" of a button has
# no leading slash and goes through relURL, unless it starts with "#".
# "preis" of a service names its ids in data/preise.yaml; they show
# while "preise: true" is set above.
texte:
  gemeinsam:
    ziel:
      text: Ende der Fahrt.
      hinweis: Wer mag, kommt beim nächsten Besuch gleich zur Seite. Dafür merkt sich Ihr Browser eine Einstellung, nichts davon geht an mich.
      lesen: Weiter zur Seite
      direkt: Beim nächsten Mal direkt zur Seite
    kennen_kopf: Das kennen Sie
    mache_kopf: Das mache ich daraus
    ok: OK
    # Words on the screens of the old programs by the way (drawings).
    altlast: { fehler: Fehler, liste: Liste, besucher: Besucher }
    sprung: Zum Inhalt
    marke: Kalkar IT
    nav: Abschnitte der Seite
    anfrage: Anfrage schreiben
    schalter: Bewegung anhalten
    schalter_wieder: Fahrt starten
    fuss_absender: Inhaber Daniel Bocksteger · Kalkar am Niederrhein
    fuss_heimnetz: Heimnetz sicher in 30 Minuten
    # The answer of the contact form after sending (the other words of the
    # form are those of the start page, content/_index.md "form").
    form_ok: Danke, Ihre Anfrage ist angekommen. Ich melde mich per E-Mail.
  hero:
    kennung: Kalkar IT Solutions · Kalkar am Niederrhein
    titel: ["Technik, die läuft.", "Vom Oldtimer bis zur App."]
    zeile: "IT-Hilfe aus Kalkar: für Zuhause, für Betrieb und Hof, für den Verein."
    knopf: { text: Anfrage schreiben }
    zweitknopf: { text: Leistungen ansehen, ziel: "#einstiege" }
    hinweis: Scrollen Sie, und der Traktor fährt los.
    vorlesen: >-
      Die Seite erzählt eine Fahrt mit dem Traktor auf dem Deich am Niederrhein,
      vom Morgen in die Nacht. Unterwegs wird aus dem Oldtimer ein moderner
      Traktor. Schilder, Zeitung und Anzeigen am Weg stehen hier als Text.
    schild_bild: "Am Weg liegen Disketten, am Himmel gehen Fehlermeldungen auf:"
    fehler:
      fenster:
        - { titel: Drucker, text: Der Drucker ist nicht bereit. Erneut versuchen? }
        - { titel: Netzwerk, text: WLAN verbunden. Kein Internet. }
        - { titel: Kennwort, text: Ihr Kennwort ist abgelaufen. Das neue darf keins der letzten zwölf sein. }
        - { titel: Datensicherung, text: "Letzte Sicherung: nie." }
      antwort: Fehler, OK, wieder Fehler? Das muss nicht so bleiben.
    plakat:
      titel: Ich komme vorbei.
      text: >-
        Ich bin Daniel Bocksteger und führe Kalkar IT Solutions in Kalkar. Ich
        höre erst zu, dann sage ich, was ich vorhabe.
  einstiege:
    kennung: Für wen
    titel: ["Wobei kann ich helfen?", "Drei Wege, ein Ansprechpartner."]
    arme:
      - { wort: Zuhause, zeile: "Computer, Handy, WLAN und Telefon.", ziel: "#zuhause" }
      - { wort: Betrieb und Hof, zeile: "Webseite, E-Mail und Netz bis in die Halle.", ziel: "#betrieb" }
      - { wort: Verein, zeile: "Vereinsseite und WLAN im Vereinsheim.", ziel: "#verein" }
    leise: >-
      Etwas anderes? [Smart Home](#netz), [Software nach Maß und 3D-Druck](#werkstatt)
      kommen später am Weg.
  zuhause:
    schild_bild: "Am Weg: ein Röhrenmonitor mit Fehlermeldung und ein Modem."
    schild: Röhre aus, WLAN bis unters Dach.
    kennung: Zuhause
    titel: ["Technik zu Hause.", "In Ruhe erklärt."]
    kennen: >-
      Das WLAN reicht nicht bis ins Obergeschoss. Das neue Handy liegt seit Wochen
      in der Schachtel, weil die Fotos noch auf dem alten sind. Der Drucker druckt
      nur, wenn er will. Und beim Anbieter hängen Sie in der Warteschleife.
    mache: >-
      Ich komme vorbei, richte ein, suche den Fehler und erkläre es so, dass Sie
      danach allein zurechtkommen. Lohnt sich ein altes Gerät nicht mehr, sage
      ich das.
    leistungen_titel: Was ich zu Hause mache
    leistungen:
      - { name: Hausbesuch, text: "Einrichten, Fehler suchen, erklären. Bei Ihnen, mit Ihren Geräten.", preis: hausbesuch }
      - { name: Fernhilfe, text: "Per Telefon oder Bildschirmfreigabe, ohne Anfahrt.", preis: fernhilfe }
      - { name: Neues Gerät, text: "Handy, Tablet oder Computer: Fotos, Daten und WhatsApp ziehen mit um, Konten und Sicherung richte ich gleich mit ein.", preis: handy-neu computer-neu }
      - { name: WLAN im ganzen Haus, text: "Erst messe ich, wo es schwach ist. Dann kommen Mesh oder Access Points und ein Gäste-WLAN.", preis: wlan-haus }
      - { name: Fotos und Daten retten, text: "Altes Handy, Festplatte oder Speicherkarte auslesen.", preis: daten-retten }
    # One line under the list instead of four more entries on the poster.
    weitere: >-
      Außerdem: Umstieg auf Glasfaser, digitale Vorsorge für die Familie
      (Passwort-Tresor und Notfallzugänge, die Passwörter tragen Sie selbst
      ein), Dias und Videos digitalisieren auf Anfrage und, in Planung, ein
      Kurs „Sicher im Internet“.
    preisnotiz: Preise folgen. Fragen Sie gern an.
    # Only with prices: the prices under the list, by their ids in
    # data/preise.yaml (as "preis" of a service above).
    preis_weitere: glasfaser vorsorge digitalisieren kurs-internet anfahrt mindestauftrag
    hinweis: "Wer regelmäßig Hilfe braucht, nimmt das [Haus-IT-Abo](#abo)."
    knopf: { text: Hausbesuch anfragen, nachricht: "Ich möchte einen Hausbesuch anfragen. Es geht um: " }
  abo:
    kennung: Haus-IT-Abo
    titel: ["Einer für alles.", "Ihr Haus-IT-Abo."]
    text: >-
      Sie haben jemanden, der Ihre Technik kennt und den Sie einfach erreichen.
      Die Grundlage ist für alle gleich, dazu wählen Sie die Bausteine, die
      Sie brauchen.
    hinweis: Wählen Sie aus. Im Haus leuchtet auf, was dazugehört.
    grundlage_titel: Grundlage
    grundlage_leise: immer dabei
    grundlage:
      - "Direkter Draht: Sie schreiben mir, ich antworte selbst"
      - Einmal im Jahr ein Technik-Check bei Ihnen zu Hause
      - Übersicht über Ihre Geräte, Anschlüsse und Verträge
    bausteine_legende: Bausteine zum An- und Abwählen
    bausteine:
      - { wert: wlan, name: Heimnetz und WLAN, zeile: "Router und WLAN im Blick, neue Geräte kommen sicher ins Netz." }
      - { wert: telefon, name: Telefon und Internet, zeile: "Hilfe bei Störung und Vertragswechsel." }
      - { wert: handy, name: Handy und Tablet, zeile: "Bleiben aktuell und gesichert, Fernhilfe inklusive." }
      - { wert: computer, name: Computer und Drucker, zeile: "Updates und Virenschutz, Drucker und Scanner laufen, Fernhilfe inklusive." }
      - { wert: sicherung, name: Sicherung und Fotos, zeile: "Ich prüfe, ob die Sicherung läuft, und helfe beim Wiederherstellen." }
      - { wert: smarthome, name: Smart Home und Energie, zeile: "Home Assistant oder KNX gepflegt, PV, Speicher und Wallbox im Blick." }
    vorschlaege_leise: So kann es aussehen
    vorschlaege:
      - { name: Für die Eltern, auswahl: "handy telefon" }
      - { name: Familie mit Homeoffice, auswahl: "wlan computer sicherung" }
      - { name: Haus mit PV-Anlage, auswahl: "wlan handy smarthome" }
    auswahl_anfang: "Ihr Abo: Grundlage"
    auswahl_leer: "Ihr Abo: Grundlage. Wählen Sie Bausteine dazu."
    preisnotiz: Preise folgen. Fragen Sie gern an.
    # Only with prices: the word before the monthly sum of the choice.
    summe: Zusammen
    knopf: { text: Dieses Abo anfragen, nachricht: "Ich interessiere mich für das Haus-IT-Abo mit: Grundlage." }
    nachricht_anfang: "Ich interessiere mich für das Haus-IT-Abo mit: "
    leise: >-
      Bausteine nehmen Sie dazu oder wählen sie wieder ab. Kinder können das
      Abo auch für ihre Eltern abschließen.
  heimnetz:
    blase: Ist unser Router eigentlich sicher?
    kopf: Neu in Kalkar
    kennung: Schon da
    titel: ["Heimnetz sicher in 30 Minuten.", "Zehn Handgriffe zum Abhaken."]
    text: >-
      Eine Anleitung, mit der Sie Ihr Heimnetz an einem Abend sicherer machen:
      zehn Handgriffe, einer nach dem anderen, zum Abhaken. Und wenn Sie bei
      einem hängen bleiben, komme ich vorbei.
    knopf_anleitung: { text: Zur Anleitung, ziel: "heimnetz/" }
    link_pdf: { text: Als PDF zum Ausdrucken, ziel: "heimnetz/heimnetz-sicher.pdf" }
    meldung:
      titel: "Kalkar Kompakt: die Stadt in einer App"
      text: >-
        Warnungen, Wetter und Rhein, Abfuhrtermine und Veranstaltungen auf einen
        Blick, im Browser auf jedem Gerät, ohne Konto. Kein Angebot der Stadt Kalkar.
      link: { text: Kalkar Kompakt ansehen, ziel: "kompakt/" }
  betrieb:
    blase: In der Halle und im Stall haben wir kein WLAN.
    display_bild: "Am Weg: eine alte Webseite mit Besucherzähler und Baustellenschild."
    display: Besucherzähler war gestern. Heute zeigt die Hofladen-Seite, wann geöffnet ist.
    kennung: Betrieb und Hof
    titel: ["Vom Hofladen bis zur Halle.", "Gefunden werden, erreichbar sein."]
    kennen: >-
      Die Webseite hat vor Jahren ein Bekannter gebaut, und seitdem traut sich
      niemand mehr heran. Die Öffnungszeiten stimmen nicht mehr. Die
      E-Mail-Adresse endet auf den Namen eines Anbieters statt auf Ihren Betrieb.
      Und in der Halle gibt es kein Netz.
    mache: >-
      Eine Webseite, die sagt, was Sie anbieten, wann geöffnet ist und wie man
      Sie erreicht. Impressum und Datenschutz sind eingebaut, Hosting und Pflege
      übernehme ich.
    leistungen:
      - { name: Webseite für Betriebe, text: "Übersichtlich, mit Google-Profil und Kontaktformular.", preis: betriebsseite }
      - { name: Buchung oder Kalender, text: "Für Ferienwohnungen, Termine oder Vorbestellungen im Hofladen.", preis: buchung }
      - { name: E-Mail mit eigener Adresse, text: "Einrichten auf allen Geräten, Umzug vom alten Postfach.", preis: mail-domain }
      - { name: Netz bis in die Halle, text: "Richtfunk und Access Points, mehr dazu bei Netz und Smart Home.", preis: hofnetz }
    preisnotiz: Preise folgen. Fragen Sie gern an.
    hinweis: >-
      Ihre Seite pflegen Sie selbst. Dafür baue ich Redaktion, mein eigenes
      Werkzeug: Termin eintragen, Foto tauschen, fertig. Die Demo können Sie
      schon ausprobieren. [Mehr zu Redaktion](/redaktion-webseiten/)
    knopf: { text: Über Ihre Seite sprechen, nachricht: "Ich möchte über eine Webseite für meinen Betrieb sprechen. " }
  verein:
    blase: Wer pflegt eigentlich unsere Webseite?
    display_bild: "Am Weg: eine Mitgliederliste im grauen Fenster und ein Stapel Disketten."
    display: Mitgliederliste auf Diskette? Heute stehen die Termine für alle online.
    kennung: Verein
    titel: ["Mehr Zeit für den Verein.", "Die Technik übernehme ich."]
    kennen: >-
      Die Vereinsseite pflegt seit Jahren ein einziges Mitglied, und wenn es keine
      Zeit hat, steht das Sommerfest vom letzten Jahr noch oben. Die Zugangsdaten
      kennt nur einer. Die Termine stehen in einer Tabelle auf einem alten Rechner
      im Vereinsheim. Und im Saal reicht das WLAN nicht.
    mache: >-
      Eine Vereinsseite mit Terminen, Ansprechpartnern und Mitgliedschaft, die
      mehrere aus dem Vorstand selbst pflegen können. Hosting, Domain und Pflege
      übernehme ich. Und im Vereinsheim kommt das Netz dorthin, wo es gebraucht wird.
    leistungen:
      - { name: Vereinsseite, text: "Termine, Ansprechpartner, Mitgliedschaft.", preis: vereinsseite }
      - { name: Selbst pflegen, text: "In einfachen Formularen, jede Änderung bleibt als Version erhalten." }
      - { name: E-Mail mit eigener Adresse, text: "Für Vorstand und Abteilungen, auf allen Geräten.", preis: mail-domain }
      - { name: WLAN bis zum Platz, text: "Access Points im Vereinsheim, ein Gäste-WLAN, Richtfunk bis zum Platz.", preis: hofnetz }
    preisnotiz: Preise folgen. Fragen Sie gern an.
    knopf: { text: Über die Vereinsseite sprechen, nachricht: "Ich möchte über eine Seite für unseren Verein sprechen. " }
  netz:
    kennung: Netz und Smart Home
    titel: ["Heizung, Sonne, Strom.", "Alles auf einer Oberfläche."]
    anlage: [Sonne, Speicher, Wallbox, Heizung]
    netz_zeile: "Netz: Halle, Haus und Vereinsheim verbunden"
    kennen: >-
      Die PV-Anlage hat ihre App, die Wallbox eine zweite, die Heizung eine
      dritte. Und keine weiß von der anderen.
    mache: >-
      Ich bringe sie mit Home Assistant auf eine Oberfläche und zeige Ihnen, wie
      Sie damit umgehen. Vorher sehe ich mir vor Ort an, was da ist, und sage
      Ihnen, was sich lohnt.
    leistungen:
      - { name: "Beratung „Was kann mein Haus?“", text: "Bestandsaufnahme vor Ort. Danach wissen Sie, was möglich ist und was sich lohnt.", preis: beratung-haus }
      - { name: Home Assistant einrichten, text: "Heizung, PV, Wallbox und Strompreis auf einer Oberfläche, mit Einweisung.", preis: home-assistant }
      - { name: KNX-Programmierung, text: "Für Bauherren und Elektrobetriebe, mit ETS-Projekt zur Übergabe.", preis: knx }
      - { name: "Netz für Hof, Halle und Vereinsheim", text: "Richtfunk und Access Points über größere Strecken, Angebot nach Besichtigung.", preis: hofnetz }
    zeile_kennung: Für Elektrobetriebe
    zeile: Sie verlegen, ich programmiere. Das ETS-Projekt gehört am Ende Ihnen und Ihrem Kunden.
    hinweis: "Für KNX baue ich ein eigenes Werkzeug. Busclear zeigt, was auf dem Bus passiert. [Zu busclear.de](https://busclear.de)"
    knopf: { text: Beratung anfragen, nachricht: "Ich möchte eine Beratung zu Netz oder Smart Home anfragen. " }
  werkstatt:
    kennung: Werkstatt
    titel: ["Gibt es nicht?", "Wird gebaut."]
    text: >-
      Für manche Aufgaben gibt es kein fertiges Programm, und manches Ersatzteil
      gibt es nicht mehr zu kaufen. Dann entwickle ich die Software dafür oder
      drucke das Teil. Was ich schon gebaut habe, zeigt das [Portfolio](/portfolio/).
    leistungen:
      - { name: Software und Apps nach Maß, text: "Für Betriebe und Vereine. Vom kleinen Helfer für die Verwaltung bis zur App fürs Handy." }
      - { name: 3D-Druck, text: "Gehäuse und Ersatzteile, die es nicht mehr zu kaufen gibt. Bringen Sie das kaputte Teil oder eine Skizze mit." }
    lack: "Lack: Weidengrün"
    knopf: { text: Idee schildern, nachricht: "Ich habe eine Idee und möchte wissen, ob sich das bauen lässt: " }
  flur:
    sprung: Projekte überspringen
    kennung: Eigene Projekte
    titel: ["Was hier wächst.", "Sieben Felder, eine Werkstatt."]
    text: >-
      Neben der Arbeit für Kundinnen und Kunden entstehen eigene Programme, manche
      im Unternehmen, manche nach Feierabend. Was hoch steht, läuft. Was halbhoch
      steht, können Sie als Vorschau ansehen. Was gerade aufgeht, ist in Arbeit.
    reife: { laeuft: läuft, vorschau: Vorschau, arbeit: in Arbeit }
    projekte:
      - { key: kompakt, produkt: kalkar-kompakt, seite: /kompakt, gattung: Bürger-App, linktext: Kalkar Kompakt ansehen,
          text: "Kalkar auf einen Blick: Warnungen, Wetter und Rhein, Abfuhrtermine, Veranstaltungen, Hofläden, Vereine und das Rathaus. Im Browser auf jedem Gerät, App für iPhone und iPad als Beta, Android in Arbeit. Ohne Konto. Kein Angebot der Stadt Kalkar." }
      - { key: redaktion, produkt: "", seite: /redaktion-webseiten, gattung: Webseiten-Pflege, linktext: Mehr zu Redaktion,
          text: "Webseiten, die Betriebe, Praxen und Vereine selbst pflegen: Texte, Termine und Öffnungszeiten in einfachen Formularen, jede Änderung als Version. Die Demo läuft im Browser." }
      - { key: busclear, produkt: knx, flur: knx, gattung: Busmonitor für KNX, linktext: Zu busclear.de,
          text: "Zeigt jedes Telegramm auf dem KNX-Bus, ordnet es dem ETS-Projekt zu und prüft die Anlage." }
      - { key: panzergefecht, produkt: panzergefecht, flur: panzergefecht, gattung: Spiel, linktext: Zu panzergefecht.de,
          text: "Ein schnelles Panzerduell von oben: allein, gegeneinander oder im Trupp. Läuft im Browser, ohne Werbung." }
      - { key: landbote, produkt: landbote, gattung: RSS-Reader, text: "Ihre Nachrichtenquellen an einem Ort, ohne eigenen Server." }
      - { key: gemarkung, produkt: gemarkung, gattung: Git-Client, text: "Behält viele Repositories gleichzeitig im Blick." }
      - { key: streuwerk, produkt: streuwerk, gattung: Werkzeug für soziale Medien, text: "Plant Beiträge für soziale Medien und streut sie auf mehrere Kanäle. Entsteht zu zweit." }
    zeile: >-
      Sie brauchen etwas Ähnliches für Ihren Betrieb oder Ihren Verein? Dann
      wissen Sie jetzt, wen Sie fragen können.
    knopf: { text: Projekt besprechen, nachricht: "Ich möchte ein Projekt besprechen: " }
  weg:
    kennung: So läuft es
    titel: ["Vom ersten Wort.", "Bis es läuft."]
    schritte:
      - { wort: Zuhören, text: "Sie erzählen, was nicht läuft oder was Sie vorhaben. Per Nachricht, per E-Mail oder bei Ihnen am Küchentisch." }
      - { wort: Preis nennen, text: "Bevor ich anfange, sage ich, was es kostet. Erst wenn Sie einverstanden sind, geht es los." }
      - { wort: Umsetzen, text: "Ich richte ein, behebe den Fehler oder baue. Mit Ihren Geräten und in Ihrem Tempo. Ihre Passwörter bleiben bei Ihnen." }
      - { wort: Erklären, text: "Am Ende zeige ich, was ich getan habe und wie Sie es selbst bedienen. Die Rechnung kommt per E-Mail oder auf Papier." }
    danach: "Und danach? Wenn Sie mögen, bleibe ich Ihr Ansprechpartner. [Zum Haus-IT-Abo](#abo)"
  mensch:
    kennung: Wer dahintersteht
    titel: ["Keine Hotline.", "Sie sprechen mit mir."]
    brief:
      - >-
        Ich bin Daniel Bocksteger. Seit dem 1. November 2026 führe ich Kalkar IT
        Solutions als Einzelunternehmen, ohne Vertrieb und ohne Warteschleife. Wer
        schreibt, spricht mit dem, der später auch bei Ihnen am Tisch sitzt.
      - >-
        Ich entwickle Software und baue Dinge, die es hier noch nicht
        gab, zum Beispiel die Bürger-App Kalkar Kompakt.
      - >-
        Das Unternehmen ist neu. Deshalb finden Sie auf dieser Seite keine
        Kundenstimmen und keine Siegel, sondern drei Zusagen und meine E-Mail-Adresse.
    unterschrift: Daniel Bocksteger, Kalkar
    zusagen:
      - { satz: Preis vorher., text: "Sie wissen, was es kostet, bevor ich anfange." }
      - { satz: Passwörter bleiben bei Ihnen., text: "Ich notiere nur, wo etwas liegt, nicht die Zugangsdaten selbst." }
      - { satz: Ehrliche Auskunft., text: "Lohnt sich ein altes Gerät nicht mehr, sage ich das." }
  fragen:
    angekommen:
      titel: Vom Oldtimer zur App.
      text: >-
        Der Traktor vom Anfang ist unterwegs ein anderer geworden. So geht es auch
        Ihrer Technik, wenn sich einmal jemand richtig um sie kümmert.
    kennung: Häufige Fragen
    titel: ["Kurz gefragt.", "Klar geantwortet."]
    fragen:
      - { frage: "Kommen Sie auch zu mir nach Hause?", antwort: "Ja. Ich komme in alle Ortsteile von Kalkar. Umliegende Orte sprechen wir ab." }
      - { frage: "Was kostet das?", antwort: "Die Preise stehen noch nicht auf dieser Seite, sie folgen. Fragen Sie gern an: Sie bekommen einen Preis, bevor ich anfange.",
          antwort_preise: "Die Preise stehen bei den Leistungen auf dieser Seite. Bevor ich anfange, sage ich Ihnen, was es ungefähr kostet." }
      - { frage: "Muss ich Ihnen meine Passwörter geben?", antwort: "Nein. Passwörter bleiben bei Ihnen. Ich notiere nur, wo etwas liegt, nicht die Zugangsdaten selbst." }
      - { frage: "Was ist, wenn sich das alte Gerät nicht mehr lohnt?", antwort: "Dann sage ich das, bevor ich anfange." }
      - { frage: "Kann ich das Abo für meine Eltern abschließen?", antwort: "Ja. Sie schließen ab und bekommen die Rechnung, ich kümmere mich bei Ihren Eltern um die Technik." }
      - { frage: "Kann ich meine Webseite später selbst ändern?", antwort: "Ja. Texte, Termine und Bilder ändern Sie in einfachen Formularen. Jede Änderung bleibt als Version erhalten und lässt sich zurückholen." }
      - { frage: "Arbeiten Sie auch für Elektrobetriebe und Bauherren?", antwort: "Ja. Die Installation macht Ihr Elektrobetrieb, ich programmiere die KNX-Anlage und übergebe am Ende das ETS-Projekt vollständig." }
      - { frage: "Warum stehen hier keine Kundenstimmen?", antwort: "Weil es das Unternehmen erst seit dem 1. November 2026 gibt und ich keine erfinde." }
  nacht:
    kennung: Kontakt
    titel: ["Schreiben Sie mir.", "Ich antworte selbst."]
    text: >-
      Erzählen Sie in zwei, drei Sätzen, worum es geht. Ich melde mich mit einer
      Einschätzung.
    mail_vor: oder per E-Mail an

# The words of the contact form and dialog (layouts/_partials/kontakt-*.html).
form:
  title: Ihre Anfrage.
  # Subject of the mailto link behind the hero's button without JavaScript.
  subject: Anfrage über die Webseite
  name: Name
  namePlaceholder: Vor- und Nachname
  email: E-Mail
  emailPlaceholder: name@beispiel.de
  message: Worum geht es?
  messagePlaceholder: Ein paar Sätze zu Ihrem Vorhaben genügen.
  consent: Ich bin einverstanden, dass meine Angaben gespeichert werden, um meine Anfrage zu beantworten.
  consentLink: Mehr dazu in der Datenschutzerklärung.
  submit: Anfrage senden
  ok: Danke, Ihre Anfrage ist angekommen. Wir melden uns per E-Mail.
  error: Die Anfrage konnte nicht gesendet werden. Bitte prüfen Sie Ihre Angaben und versuchen Sie es noch einmal.
  rate: Gerade kamen sehr viele Anfragen. Bitte versuchen Sie es später noch einmal.
  offline: Die Anfrage konnte nicht gesendet werden. Bitte prüfen Sie Ihre Internetverbindung.

---
