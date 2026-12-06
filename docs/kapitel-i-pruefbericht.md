# Kapitel I – Funktions- und Konsistenzprüfung

Grundlage sind die am 6. Dezember 2026 aus Drive gelesenen Dokumente 00–06 und die aktuelle XLSX 07. 07 enthält 30 Entwurfsfamilien und 150 Kapitel-I-Aufgaben. Die Soll-Zuordnung unten folgt Revision 3 und UI-Revision 4. Die Referenznummern dienen der Prüfung. Die Runtime erzeugt IDs im Format `I:<Familie>:a-b`.

## Prüfumfang und Nachweise

GitHub Actions hat den Prüfstand `369f112` mit **43 Node-Tests und 24 Chromium-Tests** erfolgreich geprüft. Die 24 Browser-Tests umfassen acht Desktop-Teilmengen der Parametermatrix und 16 Kapitel- und Interaktionstests verteilt auf Desktop und emuliertes Touch. Die acht Wiederholungen der vollständigen Parametermatrix auf dem Touch-Projekt sind bewusst aus der Suite ausgenommen. [Testlauf](https://github.com/tdwoody-sudo/Zahlenwald/actions/runs/47705151756) · [Screenshots und Ergebnisdateien](https://github.com/tdwoody-sudo/Zahlenwald/actions/runs/47705151756/artifacts/16010948683)

- 1.638 zulässige Kombinationen bei der Obergrenze 10 einschließlich früher Familien mit eigenem Limit 5. 7.245 Modellfälle über alle ganzzahligen Obergrenzen 1–10 einschließlich wiederkehrender Tupel in anderen Zahlenräumen. Der Modelltest prüft vollständige Domänen, Zustandsübergänge, Lösungswerte, Alternativen bei Zerlegung, Überauswahl bei Reisen, Zurücklegen und Duplikatsperre.
- Die Parameter-Browsermatrix nutzt gespeicherte Aufgaben als reproduzierbare Startzustände und löst die Aufgaben über die Bedienelemente der regulären Seite. Sie verwendet DOM-Klicks und die reguläre Formularübermittlung. Grafiken, Audiodateien und Schrift sind nur in dieser Massenprüfung blockiert. Die Kapitel- und Interaktionssuite nutzt zusätzlich echte Browseraktionen, einschließlich Maus, Tastatur und emuliertem Touch.
- Die Kapitelprüfung schreibt pro Familie Start- und Erfolgs-Screenshot sowie die gelöste konkrete Instanz als `familieninteraktionen.json`. Die Tests prüfen den Kapitelabschluss für Luna und Amelia einschließlich F01 und F03.
- Status je Familie ist unten getrennt angegeben. Screenshots dokumentieren die Darstellung in den Testansichten. Eine empiriegestützte pädagogische Erprobung und eine Freigabe sämtlicher Varianten auf physischer Touch-Hardware sind offen.
- `m` ist der kleinere Wert aus der Einstellung und dem Familienlimit. Beide Parameter sind ganzzahlig zwischen 0 und m. Zusätzliche Einschränkungen stehen bei der jeweiligen Familie.

## Gemeinsame Präsentation

Der gemeinsame Numari-Renderer nutzt `assets/pixel/lumis.webp`. Vorrat nutzt `assets/vorratswagen.webp`, Reise nutzt Tor, ST-01 und saisonale Dateien, Paarbildung nutzt die generierten Herkunftsrunen und Verbindungslinien. Das Fünferfeld entsteht aus prozeduralen Bodenlinien. Alle Phasen nutzen das gemeinsame Pergament und die Waldnavigation.

H0 zeigt den dynamischen Auftrag. H1 liest den Auftrag bei aktivierter Stimme über die deutsche Browser-Sprachausgabe. Es gibt keine freigegebenen festen Aufgaben-MP3 für beliebige Zahlenparameter. H2 nutzt einen allgemeinen Strukturhinweis. H3 gibt einen Teilhinweis, bei verfügbaren Handlungsschritten mit Markierung. H4 zeigt den Modellzustand und bietet anschließend eine analoge Aufgabe. Demonstration zählt nicht als selbstständige Lösung. Familienbezogene Einschränkungen sind unten aufgeführt.

„Weiter“ erscheint nach Erfolg. Sichtbare Lumis wechseln in den originalen Sprungzyklus, der Erfolgston ist `aufgabe-geschafft.mp3`. Bei der Reise bleibt der Übergang bis zum Ende der Portalphase gesperrt. Die Aufgabe bleibt je Profil speicherbar.

## Story- und Buchregister

Die ergänzende TSV enthält sämtliche 127 aktiven Dialog-IDs mit Trigger, Seiten-/Zeilenreihenfolge, Bild, Text, Sprecher und Dateipfad. Intros laufen vor der ersten Mission je Profil, der Buchcomic beim ersten Aufrufen des Zauberzahlenbuchs im Spiel. I01, I04 und I06 erscheinen vor der jeweiligen Mission, I09 nach Abschluss. I02, I03, I05, I07, I08 sowie F01/F03 sind Begleiterdialoge auf der Lichtung. Aufgaben- und Hilfetexte laufen über den dynamischen Sprachkanal.

Das Zauberzahlenbuch verwendet den Originalatlas mit sechs Frames und dem umgekehrten Ablauf beim Schließen. Comics verwenden das vorhandene offene Buch `assets/zahlenbuch.webp`, links Bild ohne Beschnitt und rechts dynamischer Dialog. Der zugehörige freigegebene Designentwurf liegt unter `assets/sources/STORYBOOK-MASTER.png`. Die Datei ist RGB ohne Alphakanal und enthält das Schachbrettmuster als Bildpixel. Dokument 04 hält einen produktionsfähigen Export und eine spezifische Umblätteranimation offen. C-R01, C-R02 und C-F01 sind vorhanden und werden in der geprüften Laufzeit verwendet. Dokument 03 bezeichnet ihre Bildfreigabe als ausstehend. Die dialogzeilengenaue Seitenzuordnung der vier Farnbilder folgt dem Bestand. Neutralaufnahmen für übersprungene oder nicht nachweisbare Rettungen sind laut 02 noch offen. Der reguläre Kapitelpfad verlangt eine positive Zusammenführung in I04. Die fachliche und akustische Einzelprüfung der Aufnahmen bleibt separat offen.

## Familienverträge

### I01-01 · `count-field`

- **Lernziel und Kompetenz** – Ungeordnet zählen und Kardinalität bestimmen · `K-A01`.
- **Parameter** – b = 0. Familienlimit 5. 6 Tupel bei Obergrenze 10, 50 Testfälle über alle Obergrenzen.
- **Anfang und sichtbare Numari** – a Lumis auf einer freien Fläche. Die darstellungsabhängigen Originalassets sind unter „Gemeinsame Präsentation“ benannt.
- **Auftrag und Audio** – Für (3, 0) lautet der Anfangsauftrag „Wie viele Lumis siehst du?“. Text und dynamische Vorlesestimme folgen der aktiven Phase.
- **Interaktion und Abschluss** – Zahl a eingeben. Zahlantwort ja, direkt.
- **Raster** – Keine. Ein Feld bleibt bei strukturierten Aufgaben während Handlung, Antwort und Erfolg sichtbar.
- **H0–H4 und Erfolg** – Gemeinsamer Hilfe- und Erfolgspfad. H2 ermöglicht freiwilliges Markieren, H3 zeigt einen Zählschritt.
- **Story und Freischaltung** – Begegnung im Geschichtenbuch vor I01.
- **Prüfstatus** – Fachlich in Revision 3 beschrieben und in der Runtime vorhanden. Automatisierter Parameter- und Browsernachweis über die genannten Suites. Bildbelege `count-field.png` und `count-field-erfolg.png` je Projekt; konkrete Szenario-ID und Interaktionsergebnis in `familieninteraktionen.json`. Eine eigenständige visuelle Freigabe für sämtliche Varianten und pädagogische Erprobung sind offen.
- **Abweichung oder Klärungsbedarf** – I01.1: Kurzform „ohne Raster/Zahlantwort“ ist mehrdeutig. Vorherige ausdrückliche Fachvorgabe nennt Zahlantwort. Bestand unverändert.

### I01-02 · `build-quantity`

- **Lernziel und Kompetenz** – Menge aus dem Wagen herstellen · `K-A01`.
- **Parameter** – b = 0. Familienlimit 5. 6 Tupel bei Obergrenze 10, 50 Testfälle über alle Obergrenzen.
- **Anfang und sichtbare Numari** – Leere Fläche, m Lumis im Wagen. Die darstellungsabhängigen Originalassets sind unter „Gemeinsame Präsentation“ benannt.
- **Auftrag und Audio** – Für (3, 0) lautet der Anfangsauftrag „Hole 3 Lumis aus dem Vorratswagen und bestätige deine Menge.“. Text und dynamische Vorlesestimme folgen der aktiven Phase.
- **Interaktion und Abschluss** – Lumis in beide Richtungen verschieben, bei a auf der Fläche bestätigen. Zahlantwort entfällt.
- **Raster** – Keine. Ein Feld bleibt bei strukturierten Aufgaben während Handlung, Antwort und Erfolg sichtbar.
- **H0–H4 und Erfolg** – Gemeinsamer Hilfe- und Erfolgspfad. H3 schlägt einen Schritt vor, H4 stellt die Zielmenge her.
- **Story und Freischaltung** – Begegnung im Geschichtenbuch vor I01.
- **Prüfstatus** – Fachlich in Revision 3 beschrieben und in der Runtime vorhanden. Automatisierter Parameter- und Browsernachweis über die genannten Suites. Bildbelege `build-quantity.png` und `build-quantity-erfolg.png` je Projekt; konkrete Szenario-ID und Interaktionsergebnis in `familieninteraktionen.json`. Eine eigenständige visuelle Freigabe für sämtliche Varianten und pädagogische Erprobung sind offen.
- **Abweichung oder Klärungsbedarf** – Korrekte Nullmenge kann direkt bestätigt werden.

### I01-03 · `select-quantity`

- **Lernziel und Kompetenz** – Zahl einer sichtbaren Menge zuordnen · `K-A01`.
- **Parameter** – a ≠ b. Familienlimit 5. 30 Tupel bei Obergrenze 10, 220 Testfälle über alle Obergrenzen.
- **Anfang und sichtbare Numari** – Zwei antippbare Flächen mit a und b Lumis. Die darstellungsabhängigen Originalassets sind unter „Gemeinsame Präsentation“ benannt.
- **Auftrag und Audio** – Für (3, 0) lautet der Anfangsauftrag „Welche Gemeinschaft hat 3 Lumis?“. Text und dynamische Vorlesestimme folgen der aktiven Phase.
- **Interaktion und Abschluss** – Fläche mit a wählen, auch bei 0. Zahlantwort entfällt.
- **Raster** – Keine. Ein Feld bleibt bei strukturierten Aufgaben während Handlung, Antwort und Erfolg sichtbar.
- **H0–H4 und Erfolg** – Gemeinsamer Hilfe- und Erfolgspfad. H3 gibt einen Teilmengenhinweis.
- **Story und Freischaltung** – Begegnung im Geschichtenbuch vor I01.
- **Prüfstatus** – Fachlich in Revision 3 beschrieben und in der Runtime vorhanden. Automatisierter Parameter- und Browsernachweis über die genannten Suites. Bildbelege `select-quantity.png` und `select-quantity-erfolg.png` je Projekt; konkrete Szenario-ID und Interaktionsergebnis in `familieninteraktionen.json`. Eine eigenständige visuelle Freigabe für sämtliche Varianten und pädagogische Erprobung sind offen.
- **Abweichung oder Klärungsbedarf** – 07 benennt die Zuordnung in umgekehrter Richtung. Die Zielgruppe `a` steht im aktuellen Renderer links. Die didaktische Freigabe der Positionierung ist offen.

### I02-01 · `five-frame`

- **Lernziel und Kompetenz** – Struktur im Fünferfeld lesen · `K-A02`.
- **Parameter** – b = 0. Familienlimit 10. 11 Tupel bei Obergrenze 10, 65 Testfälle über alle Obergrenzen.
- **Anfang und sichtbare Numari** – a Lumis linksbündig im Feld. Die darstellungsabhängigen Originalassets sind unter „Gemeinsame Präsentation“ benannt.
- **Auftrag und Audio** – Für (5, 0) lautet der Anfangsauftrag „Wie viele Lumis siehst du?“. Text und dynamische Vorlesestimme folgen der aktiven Phase.
- **Interaktion und Abschluss** – Zahl a eingeben. Zahlantwort ja, direkt.
- **Raster** – 2 × 5. Ein Feld bleibt bei strukturierten Aufgaben während Handlung, Antwort und Erfolg sichtbar.
- **H0–H4 und Erfolg** – Gemeinsamer Hilfe- und Erfolgspfad. H3 verweist auf Zählen, H4 zeigt die Anzahl.
- **Story und Freischaltung** – Begleiterdialog vor I02.
- **Prüfstatus** – Fachlich in Revision 3 beschrieben und in der Runtime vorhanden. Automatisierter Parameter- und Browsernachweis über die genannten Suites. Bildbelege `five-frame.png` und `five-frame-erfolg.png` je Projekt; konkrete Szenario-ID und Interaktionsergebnis in `familieninteraktionen.json`. Eine eigenständige visuelle Freigabe für sämtliche Varianten und pädagogische Erprobung sind offen.

### I02-02 · `build-five`

- **Lernziel und Kompetenz** – Fünferstruktur legen · `K-A02`.
- **Parameter** – b = 0. Familienlimit 10. 11 Tupel bei Obergrenze 10, 65 Testfälle über alle Obergrenzen.
- **Anfang und sichtbare Numari** – Leeres Feld, m Lumis im Wagen. Die darstellungsabhängigen Originalassets sind unter „Gemeinsame Präsentation“ benannt.
- **Auftrag und Audio** – Für (5, 0) lautet der Anfangsauftrag „Hole 5 Lumis aus dem Vorratswagen und bestätige deine Menge.“. Text und dynamische Vorlesestimme folgen der aktiven Phase.
- **Interaktion und Abschluss** – Lumis holen oder zurücklegen, bei a im Feld bestätigen. Zahlantwort entfällt.
- **Raster** – 2 × 5. Ein Feld bleibt bei strukturierten Aufgaben während Handlung, Antwort und Erfolg sichtbar.
- **H0–H4 und Erfolg** – Gemeinsamer Hilfe- und Erfolgspfad. H4 zeigt die Zielbelegung.
- **Story und Freischaltung** – Begleiterdialog vor I02.
- **Prüfstatus** – Fachlich in Revision 3 beschrieben und in der Runtime vorhanden. Automatisierter Parameter- und Browsernachweis über die genannten Suites. Bildbelege `build-five.png` und `build-five-erfolg.png` je Projekt; konkrete Szenario-ID und Interaktionsergebnis in `familieninteraktionen.json`. Eine eigenständige visuelle Freigabe für sämtliche Varianten und pädagogische Erprobung sind offen.

### I02-03 · `match-five`

- **Lernziel und Kompetenz** – Strukturierte und ungeordnete Mengen zuordnen · `K-A02`.
- **Parameter** – a ≠ b. Familienlimit 10. 110 Tupel bei Obergrenze 10, 440 Testfälle über alle Obergrenzen.
- **Anfang und sichtbare Numari** – Referenzfeld mit a, freie Gruppen mit a und b. Die darstellungsabhängigen Originalassets sind unter „Gemeinsame Präsentation“ benannt.
- **Auftrag und Audio** – Für (5, 6) lautet der Anfangsauftrag „Welche Gemeinschaft hat genauso viele Lumis wie das Fünferfeld?“. Text und dynamische Vorlesestimme folgen der aktiven Phase.
- **Interaktion und Abschluss** – Gleich große freie Gruppe antippen. Zahlantwort entfällt.
- **Raster** – 2 × 5 nur auf Referenzfläche. Ein Feld bleibt bei strukturierten Aufgaben während Handlung, Antwort und Erfolg sichtbar.
- **H0–H4 und Erfolg** – Gemeinsamer Hilfe- und Erfolgspfad. H3 gibt einen Teilmengenhinweis.
- **Story und Freischaltung** – Begleiterdialog vor I02.
- **Prüfstatus** – Fachlich in Revision 3 beschrieben und in der Runtime vorhanden. Automatisierter Parameter- und Browsernachweis über die genannten Suites. Bildbelege `match-five.png` und `match-five-erfolg.png` je Projekt; konkrete Szenario-ID und Interaktionsergebnis in `familieninteraktionen.json`. Eine eigenständige visuelle Freigabe für sämtliche Varianten und pädagogische Erprobung sind offen.

- **Abweichung oder Klärungsbedarf** – Die zur Referenz passende freie Gruppe steht im aktuellen Renderer links.

### I03-01 · `split-fixed`

- **Lernziel und Kompetenz** – Vorgegebenen Teil herstellen · `K-A05`.
- **Parameter** – b ≤ a. Familienlimit 10. 66 Tupel bei Obergrenze 10, 285 Testfälle über alle Obergrenzen.
- **Anfang und sichtbare Numari** – a Lumis auf zwei Flächen, in der Regel a/0. Die darstellungsabhängigen Originalassets sind unter „Gemeinsame Präsentation“ benannt.
- **Auftrag und Audio** – Für (7, 5) lautet der Anfangsauftrag „Teile die Lichtung so, dass auf einer Seite 5 Lumis stehen.“. Text und dynamische Vorlesestimme folgen der aktiven Phase.
- **Interaktion und Abschluss** – Lumis zwischen den Flächen verschieben, bestätigen wenn eine Seite b enthält. Zahlantwort entfällt.
- **Raster** – Keine. Ein Feld bleibt bei strukturierten Aufgaben während Handlung, Antwort und Erfolg sichtbar.
- **H0–H4 und Erfolg** – Gemeinsamer Hilfe- und Erfolgspfad. H4 zeigt b und a−b.
- **Story und Freischaltung** – Begleiterdialog vor I03.
- **Prüfstatus** – Fachlich in Revision 3 beschrieben und in der Runtime vorhanden. Automatisierter Parameter- und Browsernachweis über die genannten Suites. Bildbelege `split-fixed.png` und `split-fixed-erfolg.png` je Projekt; konkrete Szenario-ID und Interaktionsergebnis in `familieninteraktionen.json`. Eine eigenständige visuelle Freigabe für sämtliche Varianten und pädagogische Erprobung sind offen.
- **Abweichung oder Klärungsbedarf** – Zwei symmetrische Lösungen möglich, gültige Anfangslage bestätigbar.

### I03-02 · `split-missing`

- **Lernziel und Kompetenz** – Fehlenden Teil bestimmen · `K-A05`.
- **Parameter** – b ≤ a. Familienlimit 10. 66 Tupel bei Obergrenze 10, 285 Testfälle über alle Obergrenzen.
- **Anfang und sichtbare Numari** – Sichtbarer Teil b, zweite Fläche leer. Die darstellungsabhängigen Originalassets sind unter „Gemeinsame Präsentation“ benannt.
- **Auftrag und Audio** – Für (7, 5) lautet der Anfangsauftrag „Zusammen sind es 7 Lumis. Wie viele fehlen zum sichtbaren Teil?“. Text und dynamische Vorlesestimme folgen der aktiven Phase.
- **Interaktion und Abschluss** – Zahl a−b eingeben. Zahlantwort ja, direkt.
- **Raster** – Keine. Ein Feld bleibt bei strukturierten Aufgaben während Handlung, Antwort und Erfolg sichtbar.
- **H0–H4 und Erfolg** – Gemeinsamer Hilfe- und Erfolgspfad. H3 verweist auf den sichtbaren Teil.
- **Story und Freischaltung** – Begleiterdialog vor I03.
- **Prüfstatus** – Fachlich in Revision 3 beschrieben und in der Runtime vorhanden. Automatisierter Parameter- und Browsernachweis über die genannten Suites. Bildbelege `split-missing.png` und `split-missing-erfolg.png` je Projekt; konkrete Szenario-ID und Interaktionsergebnis in `familieninteraktionen.json`. Eine eigenständige visuelle Freigabe für sämtliche Varianten und pädagogische Erprobung sind offen.

### I03-03 · `split-open`

- **Lernziel und Kompetenz** – Zwei Zerlegungen derselben Gesamtmenge entdecken · `K-A05`.
- **Parameter** – b = 0, a ≥ 2. Familienlimit 10. 9 Tupel bei Obergrenze 10, 45 Testfälle über alle Obergrenzen.
- **Anfang und sichtbare Numari** – a Lumis links, zweite Fläche leer. Die darstellungsabhängigen Originalassets sind unter „Gemeinsame Präsentation“ benannt.
- **Auftrag und Audio** – Für (6, 0) lautet der Anfangsauftrag „Finde eine Aufteilung der Lumis.“. Text und dynamische Vorlesestimme folgen der aktiven Phase.
- **Interaktion und Abschluss** – Zwei verschiedene linke Anzahlen bestätigen, Summe a erhalten. Zahlantwort entfällt.
- **Raster** – Keine. Ein Feld bleibt bei strukturierten Aufgaben während Handlung, Antwort und Erfolg sichtbar.
- **H0–H4 und Erfolg** – Gemeinsamer Hilfe- und Erfolgspfad. H2 benennt die Flächen, H4 zeigt eine Zerlegung.
- **Story und Freischaltung** – Begleiterdialog vor I03.
- **Prüfstatus** – Fachlich in Revision 3 beschrieben und in der Runtime vorhanden. Automatisierter Parameter- und Browsernachweis über die genannten Suites. Bildbelege `split-open.png` und `split-open-erfolg.png` je Projekt; konkrete Szenario-ID und Interaktionsergebnis in `familieninteraktionen.json`. Eine eigenständige visuelle Freigabe für sämtliche Varianten und pädagogische Erprobung sind offen.
- **Abweichung oder Klärungsbedarf** – Spiegelung zählt derzeit als unterschiedliche Verteilung, 07 bezeichnet Familie als Nullfall.

### I03-04 · `split-reorder`

- **Lernziel und Kompetenz** – Teilmenge nach veränderter Anordnung erkennen · `K-A05`.
- **Parameter** – a ≠ b, a+b ≤ m. Familienlimit 10. 60 Tupel bei Obergrenze 10, 250 Testfälle über alle Obergrenzen.
- **Anfang und sichtbare Numari** – Zwei sichtbar anders angeordnete Teile a und b. Die darstellungsabhängigen Originalassets sind unter „Gemeinsame Präsentation“ benannt.
- **Auftrag und Audio** – Für (3, 4) lautet der Anfangsauftrag „Wo stehen nach der Umordnung 3 Lumis? Zusammen sind es immer noch 7.“. Text und dynamische Vorlesestimme folgen der aktiven Phase.
- **Interaktion und Abschluss** – Fläche mit a wählen. Zahlantwort entfällt.
- **Raster** – Keine. Ein Feld bleibt bei strukturierten Aufgaben während Handlung, Antwort und Erfolg sichtbar.
- **H0–H4 und Erfolg** – Gemeinsamer Hilfe- und Erfolgspfad. H3 gibt einen Teilmengenhinweis.
- **Story und Freischaltung** – Begleiterdialog vor I03.
- **Prüfstatus** – Fachlich in Revision 3 beschrieben und in der Runtime vorhanden. Automatisierter Parameter- und Browsernachweis über die genannten Suites. Bildbelege `split-reorder.png` und `split-reorder-erfolg.png` je Projekt; konkrete Szenario-ID und Interaktionsergebnis in `familieninteraktionen.json`. Eine eigenständige visuelle Freigabe für sämtliche Varianten und pädagogische Erprobung sind offen.
- **Abweichung oder Klärungsbedarf** – Ein sichtbarer Übergang der Umordnung ist im Bestand nicht implementiert.

### I04-01 · `rescue-join`

- **Lernziel und Kompetenz** – Vorhandene Gruppen zusammenführen · `K-C01`.
- **Parameter** – a+b ≤ m, b > 0. Familienlimit 5. 15 Tupel bei Obergrenze 10, 110 Testfälle über alle Obergrenzen.
- **Anfang und sichtbare Numari** – Zwei Flächen mit a und b. Die darstellungsabhängigen Originalassets sind unter „Gemeinsame Präsentation“ benannt.
- **Auftrag und Audio** – Für (1, 3) lautet der Anfangsauftrag „Bringe alle Lumis auf der linken Lichtung zusammen.“. Text und dynamische Vorlesestimme folgen der aktiven Phase.
- **Interaktion und Abschluss** – Nach links verschieben und a+b bestätigen. Zahlantwort entfällt.
- **Raster** – Keine. Ein Feld bleibt bei strukturierten Aufgaben während Handlung, Antwort und Erfolg sichtbar.
- **H0–H4 und Erfolg** – Gemeinsamer Hilfe- und Erfolgspfad. H4 führt die Gruppen zusammen.
- **Story und Freischaltung** – Rettungscomic vor I04. Bei Missionsabschluss F01, Freischaltmeldung beim erstmaligen Erwerb.
- **Prüfstatus** – Fachlich in Revision 3 beschrieben und in der Runtime vorhanden. Automatisierter Parameter- und Browsernachweis über die genannten Suites. Bildbelege `rescue-join.png` und `rescue-join-erfolg.png` je Projekt; konkrete Szenario-ID und Interaktionsergebnis in `familieninteraktionen.json`. Eine eigenständige visuelle Freigabe für sämtliche Varianten und pädagogische Erprobung sind offen.
- **Abweichung oder Klärungsbedarf** – I04-Abschluss trägt zu F01 bei.

### I04-02 · `rescue-add`

- **Lernziel und Kompetenz** – Lumis aus dem Wagen hinzufügen · `K-C02`.
- **Parameter** – a+b ≤ m. Familienlimit 5. 21 Tupel bei Obergrenze 10, 160 Testfälle über alle Obergrenzen.
- **Anfang und sichtbare Numari** – Links a, Vorrat m−a. Die darstellungsabhängigen Originalassets sind unter „Gemeinsame Präsentation“ benannt.
- **Auftrag und Audio** – Für (1, 4) lautet der Anfangsauftrag „Hole 4 weitere Lumis aus dem Vorratswagen.“. Text und dynamische Vorlesestimme folgen der aktiven Phase.
- **Interaktion und Abschluss** – In den Wagen und zurück verschieben, bei a+b links bestätigen. Zahlantwort entfällt.
- **Raster** – Keine. Ein Feld bleibt bei strukturierten Aufgaben während Handlung, Antwort und Erfolg sichtbar.
- **H0–H4 und Erfolg** – Gemeinsamer Hilfe- und Erfolgspfad. H4 stellt a+b her.
- **Story und Freischaltung** – Rettungscomic vor I04. Bei Missionsabschluss F01, Freischaltmeldung beim erstmaligen Erwerb.
- **Prüfstatus** – Fachlich in Revision 3 beschrieben und in der Runtime vorhanden. Automatisierter Parameter- und Browsernachweis über die genannten Suites. Bildbelege `rescue-add.png` und `rescue-add-erfolg.png` je Projekt; konkrete Szenario-ID und Interaktionsergebnis in `familieninteraktionen.json`. Eine eigenständige visuelle Freigabe für sämtliche Varianten und pädagogische Erprobung sind offen.
- **Abweichung oder Klärungsbedarf** – b=0 darf direkt bestätigt werden.

### I04-03 · `rescue-equation`

- **Lernziel und Kompetenz** – Sichtbarer Zusammenführung eine Gleichung zuordnen · `K-C01`.
- **Parameter** – a+b ≤ m. Familienlimit 5. 21 Tupel bei Obergrenze 10, 160 Testfälle über alle Obergrenzen.
- **Anfang und sichtbare Numari** – Zwei Gruppen a und b. Die darstellungsabhängigen Originalassets sind unter „Gemeinsame Präsentation“ benannt.
- **Auftrag und Audio** – Für (1, 4) lautet der Anfangsauftrag „Bringe alle Lumis auf der linken Lichtung zusammen.“. Text und dynamische Vorlesestimme folgen der aktiven Phase.
- **Interaktion und Abschluss** – Zusammenführen und bestätigen, danach passende Gleichung wählen. Zahlantwort entfällt.
- **Raster** – Keine. Ein Feld bleibt bei strukturierten Aufgaben während Handlung, Antwort und Erfolg sichtbar.
- **H0–H4 und Erfolg** – Gemeinsamer Hilfe- und Erfolgspfad. H4 zeigt zusammengeführte Menge.
- **Story und Freischaltung** – Rettungscomic vor I04. Bei Missionsabschluss F01, Freischaltmeldung beim erstmaligen Erwerb.
- **Prüfstatus** – Fachlich in Revision 3 beschrieben und in der Runtime vorhanden. Automatisierter Parameter- und Browsernachweis über die genannten Suites. Bildbelege `rescue-equation.png` und `rescue-equation-erfolg.png` je Projekt; konkrete Szenario-ID und Interaktionsergebnis in `familieninteraktionen.json`. Eine eigenständige visuelle Freigabe für sämtliche Varianten und pädagogische Erprobung sind offen.
- **Abweichung oder Klärungsbedarf** – 07 bezeichnet den Fall pauschal als symbolisch.

### I05-01 · `add-meadow`

- **Lernziel und Kompetenz** – Summe ohne Tauschpflicht bestimmen · `K-C02`.
- **Parameter** – a+b ≤ m. Familienlimit 10. 66 Tupel bei Obergrenze 10, 285 Testfälle über alle Obergrenzen.
- **Anfang und sichtbare Numari** – Zwei sichtbare Gruppen a und b. Die darstellungsabhängigen Originalassets sind unter „Gemeinsame Präsentation“ benannt.
- **Auftrag und Audio** – Für (3, 3) lautet der Anfangsauftrag „Wie viele Lumis sind es zusammen?“. Text und dynamische Vorlesestimme folgen der aktiven Phase.
- **Interaktion und Abschluss** – Zahl a+b eingeben. Zahlantwort ja, direkt.
- **Raster** – Keine. Ein Feld bleibt bei strukturierten Aufgaben während Handlung, Antwort und Erfolg sichtbar.
- **H0–H4 und Erfolg** – Gemeinsamer Hilfe- und Erfolgspfad. H3 verweist auf sichtbare Teilmenge.
- **Story und Freischaltung** – Begleiterdialog vor I05.
- **Prüfstatus** – Fachlich in Revision 3 beschrieben und in der Runtime vorhanden. Automatisierter Parameter- und Browsernachweis über die genannten Suites. Bildbelege `add-meadow.png` und `add-meadow-erfolg.png` je Projekt; konkrete Szenario-ID und Interaktionsergebnis in `familieninteraktionen.json`. Eine eigenständige visuelle Freigabe für sämtliche Varianten und pädagogische Erprobung sind offen.
- **Abweichung oder Klärungsbedarf** – 07 koppelt die Familie an Tausch.

### I05-02 · `swap-groups`

- **Lernziel und Kompetenz** – Summengleichheit bei Tausch der Teile erkennen · `K-C04`.
- **Parameter** – a ≠ b, a+b ≤ m. Familienlimit 10. 60 Tupel bei Obergrenze 10, 250 Testfälle über alle Obergrenzen.
- **Anfang und sichtbare Numari** – Zwei Anordnungen a|b und b|a mit Farbrunen. Die darstellungsabhängigen Originalassets sind unter „Gemeinsame Präsentation“ benannt.
- **Auftrag und Audio** – Für (3, 4) lautet der Anfangsauftrag „Haben die beiden Tauschaufgaben gleich viele Lumis?“. Text und dynamische Vorlesestimme folgen der aktiven Phase.
- **Interaktion und Abschluss** – „Gleich viele“ wählen. Zahlantwort entfällt.
- **Raster** – Keine. Ein Feld bleibt bei strukturierten Aufgaben während Handlung, Antwort und Erfolg sichtbar.
- **H0–H4 und Erfolg** – Gemeinsamer Hilfe- und Erfolgspfad. H3 gibt einen Teilmengenhinweis.
- **Story und Freischaltung** – Begleiterdialog vor I05.
- **Prüfstatus** – Fachlich in Revision 3 beschrieben und in der Runtime vorhanden. Automatisierter Parameter- und Browsernachweis über die genannten Suites. Bildbelege `swap-groups.png` und `swap-groups-erfolg.png` je Projekt; konkrete Szenario-ID und Interaktionsergebnis in `familieninteraktionen.json`. Eine eigenständige visuelle Freigabe für sämtliche Varianten und pädagogische Erprobung sind offen.
- **Abweichung oder Klärungsbedarf** – Die Tauschaufgabe hat aufgrund des Lernziels stets gleiche Summe.

### I05-03 · `add-five`

- **Lernziel und Kompetenz** – Fünferstrategie bei Addition anwenden · `K-C02`.
- **Parameter** – a < 5, b > 0, 5 ≤ a+b ≤ m. Familienlimit 10. 30 Tupel bei Obergrenze 10, 105 Testfälle über alle Obergrenzen.
- **Anfang und sichtbare Numari** – a im Feld, Vorrat m−a. Die darstellungsabhängigen Originalassets sind unter „Gemeinsame Präsentation“ benannt.
- **Auftrag und Audio** – Für (2, 6) lautet der Anfangsauftrag „Hole 6 Lumis aus dem Wagen. Fülle zuerst die Fünferreihe.“. Text und dynamische Vorlesestimme folgen der aktiven Phase.
- **Interaktion und Abschluss** – Bis a+b links ergänzen, bestätigen und Summe eingeben. Zahlantwort ja, nach der Handlung.
- **Raster** – 2 × 5. Ein Feld bleibt bei strukturierten Aufgaben während Handlung, Antwort und Erfolg sichtbar.
- **H0–H4 und Erfolg** – Gemeinsamer Hilfe- und Erfolgspfad. H4 stellt a+b im Feld dar.
- **Story und Freischaltung** – Begleiterdialog vor I05.
- **Prüfstatus** – Fachlich in Revision 3 beschrieben und in der Runtime vorhanden. Automatisierter Parameter- und Browsernachweis über die genannten Suites. Bildbelege `add-five.png` und `add-five-erfolg.png` je Projekt; konkrete Szenario-ID und Interaktionsergebnis in `familieninteraktionen.json`. Eine eigenständige visuelle Freigabe für sämtliche Varianten und pädagogische Erprobung sind offen.
- **Abweichung oder Klärungsbedarf** – 07 nennt Verdoppeln. Die Fünferstrategie wird sichtbar angeboten, aber nicht separat bepunktet.

### I05-04 · `swap-equation`

- **Lernziel und Kompetenz** – Zu sichtbarer Tauschdarstellung die Gleichung wählen · `K-C04`.
- **Parameter** – a ≠ b, a+b ≤ m. Familienlimit 10. 60 Tupel bei Obergrenze 10, 250 Testfälle über alle Obergrenzen.
- **Anfang und sichtbare Numari** – Zwei Anordnungen a|b und b|a. Die darstellungsabhängigen Originalassets sind unter „Gemeinsame Präsentation“ benannt.
- **Auftrag und Audio** – Für (3, 4) lautet der Anfangsauftrag „Welche Gleichung passt zu den Lumis und ihrer Handlung?“. Text und dynamische Vorlesestimme folgen der aktiven Phase.
- **Interaktion und Abschluss** – Kommutative Gleichung wählen. Zahlantwort entfällt.
- **Raster** – Keine. Ein Feld bleibt bei strukturierten Aufgaben während Handlung, Antwort und Erfolg sichtbar.
- **H0–H4 und Erfolg** – Gemeinsamer Hilfe- und Erfolgspfad. H4 zeigt Summengleichheit.
- **Story und Freischaltung** – Begleiterdialog vor I05.
- **Prüfstatus** – Fachlich in Revision 3 beschrieben und in der Runtime vorhanden. Automatisierter Parameter- und Browsernachweis über die genannten Suites. Bildbelege `swap-equation.png` und `swap-equation-erfolg.png` je Projekt; konkrete Szenario-ID und Interaktionsergebnis in `familieninteraktionen.json`. Eine eigenständige visuelle Freigabe für sämtliche Varianten und pädagogische Erprobung sind offen.
- **Abweichung oder Klärungsbedarf** – Kein zusätzlicher bewegter Tausch, 07 nennt Null.

### I06-01 · `travel-portal`

- **Lernziel und Kompetenz** – Reisegruppe herstellen · `K-D01`.
- **Parameter** – b ≤ a. Familienlimit 10. 66 Tupel bei Obergrenze 10, 285 Testfälle über alle Obergrenzen.
- **Anfang und sichtbare Numari** – a Lumis auf der Lichtung, Reisezone leer. Die darstellungsabhängigen Originalassets sind unter „Gemeinsame Präsentation“ benannt.
- **Auftrag und Audio** – Für (7, 5) lautet der Anfangsauftrag „Versammle 5 Lumis auf der Reiselichtung. Tippe dann auf das Lichttor.“. Text und dynamische Vorlesestimme folgen der aktiven Phase.
- **Interaktion und Abschluss** – Zielgruppe durch Verschieben herstellen, bei b > 0 Tor auslösen, bei Null bestätigen. Zahlantwort entfällt.
- **Raster** – Keine. Ein Feld bleibt bei strukturierten Aufgaben während Handlung, Antwort und Erfolg sichtbar.
- **H0–H4 und Erfolg** – Gemeinsamer Hilfe- und Erfolgspfad. H3 vergleicht Auswahl und Auftrag, H4 zeigt den Rest.
- **Story und Freischaltung** – Farncomic vor I06. Bei Missionsabschluss F03, Freischaltmeldung beim erstmaligen Erwerb.
- **Prüfstatus** – Fachlich in Revision 3 beschrieben und in der Runtime vorhanden. Automatisierter Parameter- und Browsernachweis über die genannten Suites. Bildbelege `travel-portal.png` und `travel-portal-erfolg.png` je Projekt; konkrete Szenario-ID und Interaktionsergebnis in `familieninteraktionen.json`. Eine eigenständige visuelle Freigabe für sämtliche Varianten und pädagogische Erprobung sind offen.
- **Abweichung oder Klärungsbedarf** – I06-Abschluss trägt zu F03 bei.

### I06-02 · `travel-remaining`

- **Lernziel und Kompetenz** – Rest nach sichtbarer Abreise bestimmen · `K-D01`.
- **Parameter** – b ≤ a. Familienlimit 10. 66 Tupel bei Obergrenze 10, 285 Testfälle über alle Obergrenzen.
- **Anfang und sichtbare Numari** – a Lumis auf der Lichtung, Reisezone leer. Die darstellungsabhängigen Originalassets sind unter „Gemeinsame Präsentation“ benannt.
- **Auftrag und Audio** – Für (7, 5) lautet der Anfangsauftrag „Versammle 5 Lumis auf der Reiselichtung. Tippe dann auf das Lichttor.“. Text und dynamische Vorlesestimme folgen der aktiven Phase.
- **Interaktion und Abschluss** – b auswählen und bestätigen, nach Abreise Zahl a−b eingeben. Zahlantwort ja, nach der Handlung.
- **Raster** – Keine. Ein Feld bleibt bei strukturierten Aufgaben während Handlung, Antwort und Erfolg sichtbar.
- **H0–H4 und Erfolg** – Gemeinsamer Hilfe- und Erfolgspfad. H4 zeigt Restmenge.
- **Story und Freischaltung** – Farncomic vor I06. Bei Missionsabschluss F03, Freischaltmeldung beim erstmaligen Erwerb.
- **Prüfstatus** – Fachlich in Revision 3 beschrieben und in der Runtime vorhanden. Automatisierter Parameter- und Browsernachweis über die genannten Suites. Bildbelege `travel-remaining.png` und `travel-remaining-erfolg.png` je Projekt; konkrete Szenario-ID und Interaktionsergebnis in `familieninteraktionen.json`. Eine eigenständige visuelle Freigabe für sämtliche Varianten und pädagogische Erprobung sind offen.
- **Abweichung oder Klärungsbedarf** – Bei Null keine Animation, bei voller Abreise bleibt 0.

### I06-03 · `travel-equation`

- **Lernziel und Kompetenz** – Der Reisehandlung die Subtraktionsgleichung zuordnen · `K-D01`.
- **Parameter** – b ≤ a. Familienlimit 10. 66 Tupel bei Obergrenze 10, 285 Testfälle über alle Obergrenzen.
- **Anfang und sichtbare Numari** – a Lumis auf der Lichtung, Reisezone leer. Die darstellungsabhängigen Originalassets sind unter „Gemeinsame Präsentation“ benannt.
- **Auftrag und Audio** – Für (7, 5) lautet der Anfangsauftrag „Versammle 5 Lumis auf der Reiselichtung. Tippe dann auf das Lichttor.“. Text und dynamische Vorlesestimme folgen der aktiven Phase.
- **Interaktion und Abschluss** – b auswählen und bestätigen, danach richtige Gleichung wählen. Zahlantwort entfällt.
- **Raster** – Keine. Ein Feld bleibt bei strukturierten Aufgaben während Handlung, Antwort und Erfolg sichtbar.
- **H0–H4 und Erfolg** – Gemeinsamer Hilfe- und Erfolgspfad. H4 zeigt die Restmenge und Rechnung.
- **Story und Freischaltung** – Farncomic vor I06. Bei Missionsabschluss F03, Freischaltmeldung beim erstmaligen Erwerb.
- **Prüfstatus** – Fachlich in Revision 3 beschrieben und in der Runtime vorhanden. Automatisierter Parameter- und Browsernachweis über die genannten Suites. Bildbelege `travel-equation.png` und `travel-equation-erfolg.png` je Projekt; konkrete Szenario-ID und Interaktionsergebnis in `familieninteraktionen.json`. Eine eigenständige visuelle Freigabe für sämtliche Varianten und pädagogische Erprobung sind offen.
- **Abweichung oder Klärungsbedarf** – 07 benennt ausschließlich volle Abreise, Revision 3 ordnet Gleichung zu.

### I06-04 · `travel-correct`

- **Lernziel und Kompetenz** – Fehlerhafte Reisegruppe korrigieren · `K-D01`.
- **Parameter** – a > 0, b ≤ a. Familienlimit 10. 65 Tupel bei Obergrenze 10, 275 Testfälle über alle Obergrenzen.
- **Anfang und sichtbare Numari** – Bei b=0 ein Lumi, sonst b−1 Lumis vorausgewählt. Die darstellungsabhängigen Originalassets sind unter „Gemeinsame Präsentation“ benannt.
- **Auftrag und Audio** – Für (7, 5) lautet der Anfangsauftrag „Korrigiere die Reisegruppe. Genau 5 Lumis möchten abreisen.“. Text und dynamische Vorlesestimme folgen der aktiven Phase.
- **Interaktion und Abschluss** – Überauswahl zurücknehmen oder ergänzen, danach Tor bzw. Nullbestätigung. Zahlantwort entfällt.
- **Raster** – Keine. Ein Feld bleibt bei strukturierten Aufgaben während Handlung, Antwort und Erfolg sichtbar.
- **H0–H4 und Erfolg** – Gemeinsamer Hilfe- und Erfolgspfad. H3 lenkt auf die passende Seite, H4 zeigt Rest.
- **Story und Freischaltung** – Farncomic vor I06. Bei Missionsabschluss F03, Freischaltmeldung beim erstmaligen Erwerb.
- **Prüfstatus** – Fachlich in Revision 3 beschrieben und in der Runtime vorhanden. Automatisierter Parameter- und Browsernachweis über die genannten Suites. Bildbelege `travel-correct.png` und `travel-correct-erfolg.png` je Projekt; konkrete Szenario-ID und Interaktionsergebnis in `familieninteraktionen.json`. Eine eigenständige visuelle Freigabe für sämtliche Varianten und pädagogische Erprobung sind offen.
- **Abweichung oder Klärungsbedarf** – 07 nennt nur Nullreise.

### I07-01 · `missing-friends`

- **Lernziel und Kompetenz** – Fehlende Lumis durch Zielergänzung finden · `K-D02`.
- **Parameter** – b ≤ a. Familienlimit 10. 66 Tupel bei Obergrenze 10, 285 Testfälle über alle Obergrenzen.
- **Anfang und sichtbare Numari** – Links b, Vorrat m−b. Die darstellungsabhängigen Originalassets sind unter „Gemeinsame Präsentation“ benannt.
- **Auftrag und Audio** – Für (7, 5) lautet der Anfangsauftrag „Ergänze die Gemeinschaft auf 7 Lumis.“. Text und dynamische Vorlesestimme folgen der aktiven Phase.
- **Interaktion und Abschluss** – Bis a links ergänzen und bestätigen, Rücknahme möglich. Zahlantwort entfällt.
- **Raster** – Keine. Ein Feld bleibt bei strukturierten Aufgaben während Handlung, Antwort und Erfolg sichtbar.
- **H0–H4 und Erfolg** – Gemeinsamer Hilfe- und Erfolgspfad. H4 füllt die Zielmenge.
- **Story und Freischaltung** – Begleiterdialog vor I07.
- **Prüfstatus** – Fachlich in Revision 3 beschrieben und in der Runtime vorhanden. Automatisierter Parameter- und Browsernachweis über die genannten Suites. Bildbelege `missing-friends.png` und `missing-friends-erfolg.png` je Projekt; konkrete Szenario-ID und Interaktionsergebnis in `familieninteraktionen.json`. Eine eigenständige visuelle Freigabe für sämtliche Varianten und pädagogische Erprobung sind offen.
- **Abweichung oder Klärungsbedarf** – 07 nennt Zielplätze, Revision 3 verbietet lösungsverratende Plätze.

### I07-02 · `missing-parts`

- **Lernziel und Kompetenz** – Fehlenden Summanden bestimmen · `K-C03`.
- **Parameter** – b ≤ a. Familienlimit 10. 66 Tupel bei Obergrenze 10, 285 Testfälle über alle Obergrenzen.
- **Anfang und sichtbare Numari** – Links b Lumis, Zielwert a im Auftrag. Die darstellungsabhängigen Originalassets sind unter „Gemeinsame Präsentation“ benannt.
- **Auftrag und Audio** – Für (7, 5) lautet der Anfangsauftrag „Wie viele Lumis fehlen bis 7?“. Text und dynamische Vorlesestimme folgen der aktiven Phase.
- **Interaktion und Abschluss** – Zahl a−b eingeben. Zahlantwort ja, direkt.
- **Raster** – Keine. Ein Feld bleibt bei strukturierten Aufgaben während Handlung, Antwort und Erfolg sichtbar.
- **H0–H4 und Erfolg** – Gemeinsamer Hilfe- und Erfolgspfad. H3 verweist auf sichtbaren Teil.
- **Story und Freischaltung** – Begleiterdialog vor I07.
- **Prüfstatus** – Fachlich in Revision 3 beschrieben und in der Runtime vorhanden. Automatisierter Parameter- und Browsernachweis über die genannten Suites. Bildbelege `missing-parts.png` und `missing-parts-erfolg.png` je Projekt; konkrete Szenario-ID und Interaktionsergebnis in `familieninteraktionen.json`. Eine eigenständige visuelle Freigabe für sämtliche Varianten und pädagogische Erprobung sind offen.

### I07-03 · `missing-inverse`

- **Lernziel und Kompetenz** – Ergänzung und Differenz verbinden · `K-D02`.
- **Parameter** – b ≤ a. Familienlimit 10. 66 Tupel bei Obergrenze 10, 285 Testfälle über alle Obergrenzen.
- **Anfang und sichtbare Numari** – Links b, Vorrat m−b. Die darstellungsabhängigen Originalassets sind unter „Gemeinsame Präsentation“ benannt.
- **Auftrag und Audio** – Für (7, 5) lautet der Anfangsauftrag „Ergänze die Gemeinschaft auf 7 Lumis.“. Text und dynamische Vorlesestimme folgen der aktiven Phase.
- **Interaktion und Abschluss** – Bis a ergänzen, bestätigen, dann Zahl a−b eingeben. Zahlantwort ja, nach der Handlung.
- **Raster** – Keine. Ein Feld bleibt bei strukturierten Aufgaben während Handlung, Antwort und Erfolg sichtbar.
- **H0–H4 und Erfolg** – Gemeinsamer Hilfe- und Erfolgspfad. H4 zeigt Ergänzung und beide Rechnungen.
- **Story und Freischaltung** – Begleiterdialog vor I07.
- **Prüfstatus** – Fachlich in Revision 3 beschrieben und in der Runtime vorhanden. Automatisierter Parameter- und Browsernachweis über die genannten Suites. Bildbelege `missing-inverse.png` und `missing-inverse-erfolg.png` je Projekt; konkrete Szenario-ID und Interaktionsergebnis in `familieninteraktionen.json`. Eine eigenständige visuelle Freigabe für sämtliche Varianten und pädagogische Erprobung sind offen.
- **Abweichung oder Klärungsbedarf** – Erfolg zeigt Addition und Subtraktion.

### I08-01 · `compare-groups`

- **Lernziel und Kompetenz** – Größere Gemeinschaft bestimmen · `K-A04`.
- **Parameter** – a und b unabhängig. Familienlimit 10. 121 Tupel bei Obergrenze 10, 505 Testfälle über alle Obergrenzen.
- **Anfang und sichtbare Numari** – Zwei antippbare Gruppen mit a und b. Die darstellungsabhängigen Originalassets sind unter „Gemeinsame Präsentation“ benannt.
- **Auftrag und Audio** – Für (5, 5) lautet der Anfangsauftrag „Welche Gemeinschaft hat mehr Lumis?“. Text und dynamische Vorlesestimme folgen der aktiven Phase.
- **Interaktion und Abschluss** – Größere Gruppe antippen oder „=“, wenn a=b. Zahlantwort entfällt.
- **Raster** – Keine. Ein Feld bleibt bei strukturierten Aufgaben während Handlung, Antwort und Erfolg sichtbar.
- **H0–H4 und Erfolg** – Gemeinsamer Hilfe- und Erfolgspfad. H3 regt gedankliches Paaren an.
- **Story und Freischaltung** – Begleiterdialog vor I08.
- **Prüfstatus** – Fachlich in Revision 3 beschrieben und in der Runtime vorhanden. Automatisierter Parameter- und Browsernachweis über die genannten Suites. Bildbelege `compare-groups.png` und `compare-groups-erfolg.png` je Projekt; konkrete Szenario-ID und Interaktionsergebnis in `familieninteraktionen.json`. Eine eigenständige visuelle Freigabe für sämtliche Varianten und pädagogische Erprobung sind offen.
- **Abweichung oder Klärungsbedarf** – 07 nennt Differenz und Paarbildung, Revision 4 verlangt direkte Auswahl.

### I08-02 · `difference-pairs`

- **Lernziel und Kompetenz** – Überschuss durch Paarbildung bestimmen · `K-D03`.
- **Parameter** – a und b unabhängig. Familienlimit 10. 121 Tupel bei Obergrenze 10, 505 Testfälle über alle Obergrenzen.
- **Anfang und sichtbare Numari** – Zwei Gruppen a und b mit Herkunftsrunen. Die darstellungsabhängigen Originalassets sind unter „Gemeinsame Präsentation“ benannt.
- **Auftrag und Audio** – Für (5, 5) lautet der Anfangsauftrag „Verbinde je einen Lumi aus beiden Gemeinschaften. Schau, welche Lumis übrig bleiben.“. Text und dynamische Vorlesestimme folgen der aktiven Phase.
- **Interaktion und Abschluss** – Cross-Paare verbinden oder lösen, min(a,b) Paare bestätigen, dann |a−b| eingeben. Zahlantwort ja, nach der Handlung.
- **Raster** – Keine. Ein Feld bleibt bei strukturierten Aufgaben während Handlung, Antwort und Erfolg sichtbar.
- **H0–H4 und Erfolg** – Gemeinsamer Hilfe- und Erfolgspfad. H4 zeigt alle möglichen Paare und den Überschuss.
- **Story und Freischaltung** – Begleiterdialog vor I08.
- **Prüfstatus** – Fachlich in Revision 3 beschrieben und in der Runtime vorhanden. Automatisierter Parameter- und Browsernachweis über die genannten Suites. Bildbelege `difference-pairs.png` und `difference-pairs-erfolg.png` je Projekt; konkrete Szenario-ID und Interaktionsergebnis in `familieninteraktionen.json`. Eine eigenständige visuelle Freigabe für sämtliche Varianten und pädagogische Erprobung sind offen.
- **Abweichung oder Klärungsbedarf** – 07 nennt Vergleich. Keine Verschiebung der ursprünglichen Gruppen.

### I08-03 · `compare-reorder`

- **Lernziel und Kompetenz** – Menge unabhängig von der Anordnung vergleichen · `K-A04`.
- **Parameter** – a und b unabhängig. Familienlimit 10. 121 Tupel bei Obergrenze 10, 505 Testfälle über alle Obergrenzen.
- **Anfang und sichtbare Numari** – Zwei unterschiedlich angeordnete Gruppen mit a und b. Die darstellungsabhängigen Originalassets sind unter „Gemeinsame Präsentation“ benannt.
- **Auftrag und Audio** – Für (5, 5) lautet der Anfangsauftrag „Welche Gemeinschaft hat mehr Lumis?“. Text und dynamische Vorlesestimme folgen der aktiven Phase.
- **Interaktion und Abschluss** – Größere Gruppe antippen oder „=“. Zahlantwort entfällt.
- **Raster** – Keine. Ein Feld bleibt bei strukturierten Aufgaben während Handlung, Antwort und Erfolg sichtbar.
- **H0–H4 und Erfolg** – Gemeinsamer Hilfe- und Erfolgspfad. H3 regt gedankliches Paaren an.
- **Story und Freischaltung** – Begleiterdialog vor I08.
- **Prüfstatus** – Fachlich in Revision 3 beschrieben und in der Runtime vorhanden. Automatisierter Parameter- und Browsernachweis über die genannten Suites. Bildbelege `compare-reorder.png` und `compare-reorder-erfolg.png` je Projekt; konkrete Szenario-ID und Interaktionsergebnis in `familieninteraktionen.json`. Eine eigenständige visuelle Freigabe für sämtliche Varianten und pädagogische Erprobung sind offen.
- **Abweichung oder Klärungsbedarf** – 07 nennt Gleichheit. Kein animierter Umordnungsschritt im Bestand.

### I09-01 · `inverse-groups`

- **Lernziel und Kompetenz** – Unbekannten Teil aus Gesamtmenge und sichtbarem Teil bestimmen · `K-D04`.
- **Parameter** – b ≤ a. Familienlimit 10. 66 Tupel bei Obergrenze 10, 285 Testfälle über alle Obergrenzen.
- **Anfang und sichtbare Numari** – b Lumis auf erster Fläche, zweite Fläche leer. Die darstellungsabhängigen Originalassets sind unter „Gemeinsame Präsentation“ benannt.
- **Auftrag und Audio** – Für (7, 5) lautet der Anfangsauftrag „Zusammen sind es 7 Lumis. Wie viele fehlen zum sichtbaren Teil?“. Text und dynamische Vorlesestimme folgen der aktiven Phase.
- **Interaktion und Abschluss** – Zahl a−b eingeben. Zahlantwort ja, direkt.
- **Raster** – Keine. Ein Feld bleibt bei strukturierten Aufgaben während Handlung, Antwort und Erfolg sichtbar.
- **H0–H4 und Erfolg** – Gemeinsamer Hilfe- und Erfolgspfad. H3 verweist auf sichtbaren Teil.
- **Story und Freischaltung** – Festcomic nach Abschluss der Mission. Anschließend Kapitelabschluss.
- **Prüfstatus** – Fachlich in Revision 3 beschrieben und in der Runtime vorhanden. Automatisierter Parameter- und Browsernachweis über die genannten Suites. Bildbelege `inverse-groups.png` und `inverse-groups-erfolg.png` je Projekt; konkrete Szenario-ID und Interaktionsergebnis in `familieninteraktionen.json`. Eine eigenständige visuelle Freigabe für sämtliche Varianten und pädagogische Erprobung sind offen.
- **Abweichung oder Klärungsbedarf** – 07 ordnet Nummern 01 und 02 in anderer Reihenfolge zu.

### I09-02 · `inverse`

- **Lernziel und Kompetenz** – Addition und Subtraktion als Umkehrhandlungen erkennen · `K-D04`.
- **Parameter** – b < a. Familienlimit 10. 55 Tupel bei Obergrenze 10, 220 Testfälle über alle Obergrenzen.
- **Anfang und sichtbare Numari** – Links b, Vorrat m−b. Die darstellungsabhängigen Originalassets sind unter „Gemeinsame Präsentation“ benannt.
- **Auftrag und Audio** – Für (7, 6) lautet der Anfangsauftrag „Ergänze die Gemeinschaft auf 7 Lumis.“. Text und dynamische Vorlesestimme folgen der aktiven Phase.
- **Interaktion und Abschluss** – Bis a auffüllen und bestätigen, bis b zurücklegen und bestätigen, Gleichungspaar wählen. Zahlantwort entfällt.
- **Raster** – Keine. Ein Feld bleibt bei strukturierten Aufgaben während Handlung, Antwort und Erfolg sichtbar.
- **H0–H4 und Erfolg** – Gemeinsamer Hilfe- und Erfolgspfad. H4 zeigt gegenwärtig eine Belegung, nicht beide Umkehrhandlungen.
- **Story und Freischaltung** – Festcomic nach Abschluss der Mission. Anschließend Kapitelabschluss.
- **Prüfstatus** – Fachlich in Revision 3 beschrieben und in der Runtime vorhanden. Automatisierter Parameter- und Browsernachweis über die genannten Suites. Bildbelege `inverse.png` und `inverse-erfolg.png` je Projekt; konkrete Szenario-ID und Interaktionsergebnis in `familieninteraktionen.json`. Eine eigenständige visuelle Freigabe für sämtliche Varianten und pädagogische Erprobung sind offen.
- **Abweichung oder Klärungsbedarf** – Ergebniswert a−b wird intern gewertet, keine separate Zahlantwort.

### I09-03 · `story-action`

- **Lernziel und Kompetenz** – Passende Operation zu einer situativen Aufgabe wählen · `K-D04`.
- **Parameter** – a > 0, b > 0, a+b ≤ m. Familienlimit 10. 45 Tupel bei Obergrenze 10, 165 Testfälle über alle Obergrenzen.
- **Anfang und sichtbare Numari** – Zwei sichtbare Gruppen mit a und b. Die darstellungsabhängigen Originalassets sind unter „Gemeinsame Präsentation“ benannt.
- **Auftrag und Audio** – Für (3, 6) lautet der Anfangsauftrag „Für das Fest versammeln sich 9 Lumis. 6 möchten auf eine andere Lichtung. Welche Handlung passt?“. Text und dynamische Vorlesestimme folgen der aktiven Phase.
- **Interaktion und Abschluss** – Bei a≥b „Dazuholen“, sonst „Verreisen“ wählen, Anzeige reagiert mit Zusammenführung oder Rest. Zahlantwort entfällt.
- **Raster** – Keine. Ein Feld bleibt bei strukturierten Aufgaben während Handlung, Antwort und Erfolg sichtbar.
- **H0–H4 und Erfolg** – Gemeinsamer Hilfe- und Erfolgspfad. H3 gibt einen allgemeinen Teilmengenhinweis.
- **Story und Freischaltung** – Festcomic nach Abschluss der Mission. Anschließend Kapitelabschluss.
- **Prüfstatus** – Fachlich in Revision 3 beschrieben und in der Runtime vorhanden. Automatisierter Parameter- und Browsernachweis über die genannten Suites. Bildbelege `story-action.png` und `story-action-erfolg.png` je Projekt; konkrete Szenario-ID und Interaktionsergebnis in `familieninteraktionen.json`. Eine eigenständige visuelle Freigabe für sämtliche Varianten und pädagogische Erprobung sind offen.
- **Abweichung oder Klärungsbedarf** – Schilderung bezieht sich auf Vorbereitung zum Fest. Festsequenz läuft nach I09.

## Konkrete Browserfälle beider Figuren

Alle unten genannten Instanzen endeten mit dem gespeicherten Ergebnis `correct`. Start und Erfolg wurden in beiden Browserprojekten aufgenommen. Nach dem zusätzlichen lokalen Durchlauf wurden alle 60 Bildpaare auf den Testansichten überprüft.

| Familie | Luna · Desktop | Amelia · emuliertes Touch |
| --- | --- | --- |
| I01-01 | `I:count-field:4-0` | `I:count-field:4-0` |
| I01-02 | `I:build-quantity:2-0` | `I:build-quantity:5-0` |
| I01-03 | `I:select-quantity:0-4` | `I:select-quantity:3-1` |
| I02-01 | `I:five-frame:2-0` | `I:five-frame:2-0` |
| I02-02 | `I:build-five:3-0` | `I:build-five:1-0` |
| I02-03 | `I:match-five:9-4` | `I:match-five:7-10` |
| I03-01 | `I:split-fixed:3-2` | `I:split-fixed:10-4` |
| I03-02 | `I:split-missing:3-3` | `I:split-missing:4-4` |
| I03-03 | `I:split-open:8-0` | `I:split-open:9-0` |
| I03-04 | `I:split-reorder:6-1` | `I:split-reorder:6-2` |
| I04-01 | `I:rescue-join:1-1` | `I:rescue-join:3-1` |
| I04-02 | `I:rescue-add:4-0` | `I:rescue-add:1-3` |
| I04-03 | `I:rescue-equation:1-2` | `I:rescue-equation:1-2` |
| I05-01 | `I:add-meadow:6-4` | `I:add-meadow:0-6` |
| I05-02 | `I:swap-groups:5-3` | `I:swap-groups:8-2` |
| I05-03 | `I:add-five:4-1` | `I:add-five:3-3` |
| I05-04 | `I:swap-equation:6-4` | `I:swap-equation:7-0` |
| I06-01 | `I:travel-portal:9-6` | `I:travel-portal:1-1` |
| I06-02 | `I:travel-remaining:10-5` | `I:travel-remaining:10-2` |
| I06-03 | `I:travel-equation:6-0` | `I:travel-equation:9-7` |
| I06-04 | `I:travel-correct:10-6` | `I:travel-correct:6-4` |
| I07-01 | `I:missing-friends:1-1` | `I:missing-friends:10-4` |
| I07-02 | `I:missing-parts:10-5` | `I:missing-parts:5-0` |
| I07-03 | `I:missing-inverse:4-1` | `I:missing-inverse:7-4` |
| I08-01 | `I:compare-groups:6-4` | `I:compare-groups:5-0` |
| I08-02 | `I:difference-pairs:0-5` | `I:difference-pairs:8-1` |
| I08-03 | `I:compare-reorder:10-5` | `I:compare-reorder:0-5` |
| I09-01 | `I:inverse-groups:7-6` | `I:inverse-groups:10-8` |
| I09-02 | `I:inverse:6-2` | `I:inverse:5-4` |
| I09-03 | `I:story-action:1-4` | `I:story-action:7-3` |
