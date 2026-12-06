# CODE-K1-VERTRAG – Kapitel I, Revision 5

Die Zuordnung folgt Dokument 01 in Revision 5 und der globalen UI-Revision 4. Dokument 07 enthält 150 Entwürfe. Der [Zeilenabgleich](register-07-abgleich-rev5.tsv) verknüpft jeden Entwurf mit der tatsächlichen Familien-ID und den aktuellen Kompetenz-IDs. Alte Varianten wie „Verdoppeln“ in I05.3 und das symbolische Verständnis von I04.3 wurden als historische Zuordnungen erfasst. Der Generator nutzt die Runtime-Verträge.

Die dynamische Ansage liest den eingeblendeten Aufgabentext auf Deutsch und spricht die Zahlenwerte als Wörter. Die 94 Audioaufnahmen für Story- und Buchereignisse bleiben in ihrer bestehenden Zuordnung. Vorlesen und H1 zählen als Auftragshilfe. Ab H2 zählt ein Versuch als unterstützt. H4 zeigt das Modell und bietet eine analoge Aufgabe. Sehr enge Zahlenräume mit einem einzigen Tupel nutzen bei Bedarf eine andere passende Familie derselben Mission.

Die Bilder verwenden den gemeinsamen Wald- und Numari-Renderer. Für Verdeckung nutzt I03.2 die vorhandene Waldgrafik. Die verdeckten Wesen werden bis zur erfolgreichen Antwort oder Demonstration weder gezeichnet noch als anklickbare Numari ausgegeben. Tauschdarstellungen und Herkunft der Zugänge nutzen Farbrunen. Die bestehende Portal- und Erfolgsanimation bleibt in Verwendung.

Die technischen Leitfälle prüfen eine falsche Eingabe, Rückmeldung und H0–H4 im Browser. Anschließend wird die analoge Aufgabe real bis zum Ende gespielt. Der Kapiteltest durchläuft zusätzlich alle Familien mit beiden Profilen und zeichnet Anfang und Erfolg auf. Die Modellmatrix prüft alle endlichen Parameter. Die separate Browser-Parametermatrix prüft die angebotenen DOM-Bedienelemente ohne Medienladung. Physisches Touch, Auswertung mit Kindern und pädagogische Freigabe bleiben getrennt.

Die ältere Aufgabenprüfung in `kapitel-i-pruefbericht.md` dokumentiert Revision 3. Für aktuelle Mechanik, Parameter und Belege gilt dieses Protokoll.


## I01-01 · `count-field`

- **Kompetenz** · K-A01. **07-Entwurfsbezeichnung** · Menge zählen.
- **Leitfall** · `I:count-field:2-0`. „Wie viele Lumis siehst du?“ Anfangsphase `answer`, interner Bestand 2 in left. Bei Verdeckung geht nur der sichtbare Teil in die Spielansicht ein.
- **Lösungsweg** · Zahl der frei verteilten Lumis direkt eingeben.
- **Fehlerbehandlung** · Der Browser-Leitfall provoziert eine falsche Antwort oder eine verfrühte Bestätigung. Der Auftrag bleibt erreichbar und der Versuch wird nicht als gelöst verbucht.
- **Grenzfälle** · Bei leerer Lichtung ist 0 gültig. Parameterzahl bei Obergrenze 10 6, Modellfälle über Obergrenzen 1–10 50.
- **H0–H4** · H0 Auftrag, H1 Wiederholung. Markierung gezählter Lumis möglich, H3 markiert Zählbeginn, H4 zeigt Anzahl. Danach folgt eine andere analoge Aufgabe.
- **Bild und Interaktion** · `count-field-H0.png`, `count-field-H4.png`, `count-field.png`, `count-field-erfolg.png` sowie der maschinenlesbare Eintrag in `leitfaelle.json` und `familieninteraktionen.json`.

## I01-02 · `build-quantity`

- **Kompetenz** · K-A01. **07-Entwurfsbezeichnung** · Zahl zu Menge.
- **Leitfall** · `I:build-quantity:2-0`. „Hole 2 Lumis aus dem Vorratswagen und bestätige deine Menge.“ Anfangsphase `move`, interner Bestand 5 in wagon. Bei Verdeckung geht nur der sichtbare Teil in die Spielansicht ein.
- **Lösungsweg** · Aus dem Wagen bis zur Zielmenge verschieben und bestätigen. Rückweg in den Wagen verfügbar.
- **Fehlerbehandlung** · Der Browser-Leitfall provoziert eine falsche Antwort oder eine verfrühte Bestätigung. Der Auftrag bleibt erreichbar und der Versuch wird nicht als gelöst verbucht.
- **Grenzfälle** · Ziel 0 direkt bestätigen. Parameterzahl bei Obergrenze 10 6, Modellfälle über Obergrenzen 1–10 50.
- **H0–H4** · H0 Auftrag, H1 Wiederholung. H2 macht Ziel und Wagen sichtbar, H3 hebt ein verfügbares Wesen hervor, H4 zeigt Ergebnis. Danach folgt eine andere analoge Aufgabe.
- **Bild und Interaktion** · `build-quantity-H0.png`, `build-quantity-H4.png`, `build-quantity.png`, `build-quantity-erfolg.png` sowie der maschinenlesbare Eintrag in `leitfaelle.json` und `familieninteraktionen.json`.

## I01-03 · `select-quantity`

- **Kompetenz** · K-A01. **07-Entwurfsbezeichnung** · Menge zu Zahl.
- **Leitfall** · `I:select-quantity:2-0`. „Welche Gemeinschaft hat 2 Lumis?“ Anfangsphase `answer`, interner Bestand 2 in left. Bei Verdeckung geht nur der sichtbare Teil in die Spielansicht ein.
- **Lösungsweg** · Passende sichtbare Gruppe antippen. Die Zielseite wechselt mit der Instanzfolge.
- **Fehlerbehandlung** · Der Browser-Leitfall provoziert eine falsche Antwort oder eine verfrühte Bestätigung. Der Auftrag bleibt erreichbar und der Versuch wird nicht als gelöst verbucht.
- **Grenzfälle** · Leere Gruppe ist bei Ziel 0 antippbar. Parameterzahl bei Obergrenze 10 30, Modellfälle über Obergrenzen 1–10 220.
- **H0–H4** · H0 Auftrag, H1 Wiederholung. H2 markiert Gruppen, H3 verweist auf eine Teilmenge, H4 nennt die Anzahl. Danach folgt eine andere analoge Aufgabe.
- **Bild und Interaktion** · `select-quantity-H0.png`, `select-quantity-H4.png`, `select-quantity.png`, `select-quantity-erfolg.png` sowie der maschinenlesbare Eintrag in `leitfaelle.json` und `familieninteraktionen.json`.

## I02-01 · `five-frame`

- **Kompetenz** · K-A02. **07-Entwurfsbezeichnung** · Fünferfeld.
- **Leitfall** · `I:five-frame:5-0`. „Wie viele Lumis siehst du?“ Anfangsphase `answer`, interner Bestand 5 in left. Bei Verdeckung geht nur der sichtbare Teil in die Spielansicht ein.
- **Lösungsweg** · Anzahl aus dem strukturierten Feld ablesen und eingeben.
- **Fehlerbehandlung** · Der Browser-Leitfall provoziert eine falsche Antwort oder eine verfrühte Bestätigung. Der Auftrag bleibt erreichbar und der Versuch wird nicht als gelöst verbucht.
- **Grenzfälle** · Parameter 5–10. Null liegt außerhalb des Lernziels. Parameterzahl bei Obergrenze 10 6, Modellfälle über Obergrenzen 1–10 21.
- **H0–H4** · H0 Auftrag, H1 Wiederholung. H2 markiert erste Reihe, H3 benennt fünf, H4 zeigt Anzahl. Danach folgt eine andere analoge Aufgabe.
- **Bild und Interaktion** · `five-frame-H0.png`, `five-frame-H4.png`, `five-frame.png`, `five-frame-erfolg.png` sowie der maschinenlesbare Eintrag in `leitfaelle.json` und `familieninteraktionen.json`.

## I02-02 · `build-five`

- **Kompetenz** · K-A02. **07-Entwurfsbezeichnung** · Zehnerfeld.
- **Leitfall** · `I:build-five:2-0`. „Ordne die 2 Lumis in Fünferreihen.“ Anfangsphase `move`, interner Bestand 2 in right. Bei Verdeckung geht nur der sichtbare Teil in die Spielansicht ein.
- **Lösungsweg** · Von der zweiten Fläche ins Fünferfeld verschieben. Die Plätze werden linksbündig Reihe für Reihe belegt.
- **Fehlerbehandlung** · Der Browser-Leitfall provoziert eine falsche Antwort oder eine verfrühte Bestätigung. Der Auftrag bleibt erreichbar und der Versuch wird nicht als gelöst verbucht.
- **Grenzfälle** · 0 ist bestätigbar, 5 und 10 belegen vollständige Reihen. Parameterzahl bei Obergrenze 10 11, Modellfälle über Obergrenzen 1–10 65.
- **H0–H4** · H0 Auftrag, H1 Wiederholung. H2 Fünferreihe, H3 erster Lumi, H4 zeigt die Belegung. Danach folgt eine andere analoge Aufgabe.
- **Bild und Interaktion** · `build-five-H0.png`, `build-five-H4.png`, `build-five.png`, `build-five-erfolg.png` sowie der maschinenlesbare Eintrag in `leitfaelle.json` und `familieninteraktionen.json`.

## I02-03 · `match-five`

- **Kompetenz** · K-A02. **07-Entwurfsbezeichnung** · Teilgruppen.
- **Leitfall** · `I:match-five:2-0`. „Welche Gemeinschaft hat genauso viele Lumis wie das Fünferfeld?“ Anfangsphase `answer`, interner Bestand 2 in left. Bei Verdeckung geht nur der sichtbare Teil in die Spielansicht ein.
- **Lösungsweg** · Die freie Gruppe antippen, deren Menge dem Referenzfeld entspricht.
- **Fehlerbehandlung** · Der Browser-Leitfall provoziert eine falsche Antwort oder eine verfrühte Bestätigung. Der Auftrag bleibt erreichbar und der Versuch wird nicht als gelöst verbucht.
- **Grenzfälle** · Leere Referenz und leere Zielgruppe sind zulässig. Parameterzahl bei Obergrenze 10 110, Modellfälle über Obergrenzen 1–10 440.
- **H0–H4** · H0 Auftrag, H1 Wiederholung. H2 Referenzreihe, H3 Teilmengenhinweis, H4 Anzahl. Danach folgt eine andere analoge Aufgabe.
- **Bild und Interaktion** · `match-five-H0.png`, `match-five-H4.png`, `match-five.png`, `match-five-erfolg.png` sowie der maschinenlesbare Eintrag in `leitfaelle.json` und `familieninteraktionen.json`.

## I03-01 · `split-fixed`

- **Kompetenz** · K-A05. **07-Entwurfsbezeichnung** · Teil vorgegeben.
- **Leitfall** · `I:split-fixed:2-1`. „Bringe von 2 Lumis genau 1 auf die zweite Lichtung.“ Anfangsphase `move`, interner Bestand 2 in left. Bei Verdeckung geht nur der sichtbare Teil in die Spielansicht ein.
- **Lösungsweg** · Genau k auf die zweite Fläche verschieben und bestätigen. Die erste Seite enthält n−k.
- **Fehlerbehandlung** · Der Browser-Leitfall provoziert eine falsche Antwort oder eine verfrühte Bestätigung. Der Auftrag bleibt erreichbar und der Versuch wird nicht als gelöst verbucht.
- **Grenzfälle** · Bei k=0 bleibt die zweite frei. Bei k=n zieht die ganze Gruppe. Parameterzahl bei Obergrenze 10 66, Modellfälle über Obergrenzen 1–10 285.
- **H0–H4** · H0 Auftrag, H1 Wiederholung. H2 beide Flächen, H3 ein Lumi als Start, H4 zeigt beide Teile. Danach folgt eine andere analoge Aufgabe.
- **Bild und Interaktion** · `split-fixed-H0.png`, `split-fixed-H4.png`, `split-fixed.png`, `split-fixed-erfolg.png` sowie der maschinenlesbare Eintrag in `leitfaelle.json` und `familieninteraktionen.json`.

## I03-02 · `split-missing`

- **Kompetenz** · K-A05. **07-Entwurfsbezeichnung** · Anderer Teil.
- **Leitfall** · `I:split-missing:3-3`. „Insgesamt sind es 3 Lumis. Du siehst 3. Wie viele sind verborgen?“ Anfangsphase `answer`, interner Bestand 3 in left. Bei Verdeckung geht nur der sichtbare Teil in die Spielansicht ein.
- **Lösungsweg** · Verdeckten Teil als Differenz eingeben. Erst nach richtiger Eingabe öffnet sich die Waldverdeckung.
- **Fehlerbehandlung** · Der Browser-Leitfall provoziert eine falsche Antwort oder eine verfrühte Bestätigung. Der Auftrag bleibt erreichbar und der Versuch wird nicht als gelöst verbucht.
- **Grenzfälle** · 3 gesamt und 3 sichtbar ergibt 0. Die Verdeckung bleibt gleich groß. Parameterzahl bei Obergrenze 10 66, Modellfälle über Obergrenzen 1–10 285.
- **H0–H4** · H0 Auftrag, H1 Wiederholung. H2 Gesamt und sichtbarer Teil, H3 Teilmengenhinweis, H4 deckt die Modelllösung auf. Danach folgt eine andere analoge Aufgabe.
- **Bild und Interaktion** · `split-missing-H0.png`, `split-missing-H4.png`, `split-missing.png`, `split-missing-erfolg.png` sowie der maschinenlesbare Eintrag in `leitfaelle.json` und `familieninteraktionen.json`.

## I03-03 · `split-open`

- **Kompetenz** · K-A05. **07-Entwurfsbezeichnung** · Nullfall.
- **Leitfall** · `I:split-open:2-0`. „Finde eine Aufteilung der Lumis.“ Anfangsphase `move`, interner Bestand 2 in left. Bei Verdeckung geht nur der sichtbare Teil in die Spielansicht ein.
- **Lösungsweg** · Zwei unterschiedliche geordnete Verteilungen bestätigen. Nach der ersten Bestätigung erscheint deren Gleichung.
- **Fehlerbehandlung** · Der Browser-Leitfall provoziert eine falsche Antwort oder eine verfrühte Bestätigung. Der Auftrag bleibt erreichbar und der Versuch wird nicht als gelöst verbucht.
- **Grenzfälle** · Ein Teil darf leer sein. Wiederholung des gleichen Teilpaars wird abgelehnt. Parameterzahl bei Obergrenze 10 9, Modellfälle über Obergrenzen 1–10 45.
- **H0–H4** · H0 Auftrag, H1 Wiederholung. H2 zwei Flächen, H3 ein Transfer, H4 zeigt eine gültige Verteilung. Danach folgt eine andere analoge Aufgabe.
- **Bild und Interaktion** · `split-open-H0.png`, `split-open-H4.png`, `split-open.png`, `split-open-erfolg.png` sowie der maschinenlesbare Eintrag in `leitfaelle.json` und `familieninteraktionen.json`.

## I03-04 · `split-reorder`

- **Kompetenz** · K-A05. **07-Entwurfsbezeichnung** · Zerlegung prüfen.
- **Leitfall** · `I:split-reorder:6-1`. „Hier stehen 6 und 1 Lumis. Verteile sie anders und bestätige.“ Anfangsphase `move`, interner Bestand 6 in left, 1 in right. Bei Verdeckung geht nur der sichtbare Teil in die Spielansicht ein.
- **Lösungsweg** · 6 und 1 sehen, ein Wesen umverteilen, 5 und 2 bestätigen und erst dann 7 eingeben.
- **Fehlerbehandlung** · Der Browser-Leitfall provoziert eine falsche Antwort oder eine verfrühte Bestätigung. Der Auftrag bleibt erreichbar und der Versuch wird nicht als gelöst verbucht.
- **Grenzfälle** · Beide Teile zu Beginn besetzt. Eine Seite darf danach leer sein. Parameterzahl bei Obergrenze 10 44, Modellfälle über Obergrenzen 1–10 156.
- **H0–H4** · H0 Auftrag, H1 Wiederholung. H2 beide Flächen, H3 markierter Lumi, H4 zeigt den unveränderten Gesamtwert. Danach folgt eine andere analoge Aufgabe.
- **Bild und Interaktion** · `split-reorder-H0.png`, `split-reorder-H4.png`, `split-reorder.png`, `split-reorder-erfolg.png` sowie der maschinenlesbare Eintrag in `leitfaelle.json` und `familieninteraktionen.json`.

## I04-01 · `rescue-join`

- **Kompetenz** · K-C01. **07-Entwurfsbezeichnung** · Zusammenführen.
- **Leitfall** · `I:rescue-join:2-1`. „Bringe die beiden Gemeinschaften auf der mittleren Lichtung zusammen.“ Anfangsphase `move`, interner Bestand 2 in left, 1 in right. Bei Verdeckung geht nur der sichtbare Teil in die Spielansicht ein.
- **Lösungsweg** · Beide Gruppen vollständig auf die mittlere Lichtung verschieben und bestätigen.
- **Fehlerbehandlung** · Der Browser-Leitfall provoziert eine falsche Antwort oder eine verfrühte Bestätigung. Der Auftrag bleibt erreichbar und der Versuch wird nicht als gelöst verbucht.
- **Grenzfälle** · Eine Quelle darf leer sein. Mindestens eine reale Rettungsgruppe ist vorgeschrieben. Parameterzahl bei Obergrenze 10 55, Modellfälle über Obergrenzen 1–10 220.
- **H0–H4** · H0 Auftrag, H1 Wiederholung. H2 Zielzone, H3 erstes Wesen, H4 gemeinsame Gruppe. Danach folgt eine andere analoge Aufgabe.
- **Bild und Interaktion** · `rescue-join-H0.png`, `rescue-join-H4.png`, `rescue-join.png`, `rescue-join-erfolg.png` sowie der maschinenlesbare Eintrag in `leitfaelle.json` und `familieninteraktionen.json`.

## I04-02 · `rescue-add`

- **Kompetenz** · K-C02. **07-Entwurfsbezeichnung** · Hinzufügen.
- **Leitfall** · `I:rescue-add:2-1`. „Zu 2 Lumis kommen 1 dazu. Hole sie aus dem Wagen.“ Anfangsphase `move`, interner Bestand 2 in left, 8 in wagon. Bei Verdeckung geht nur der sichtbare Teil in die Spielansicht ein.
- **Lösungsweg** · Netto b aus dem Wagen zur sichtbaren Anfangsmenge hinzufügen und bestätigen.
- **Fehlerbehandlung** · Der Browser-Leitfall provoziert eine falsche Antwort oder eine verfrühte Bestätigung. Der Auftrag bleibt erreichbar und der Versuch wird nicht als gelöst verbucht.
- **Grenzfälle** · 0 Zugänge ohne Bewegung bestätigbar. Parameterzahl bei Obergrenze 10 66, Modellfälle über Obergrenzen 1–10 285.
- **H0–H4** · H0 Auftrag, H1 Wiederholung. H2 Wagen und Ziel, H3 verfügbares Wesen, H4 Gesamtgruppe. Danach folgt eine andere analoge Aufgabe.
- **Bild und Interaktion** · `rescue-add-H0.png`, `rescue-add-H4.png`, `rescue-add.png`, `rescue-add-erfolg.png` sowie der maschinenlesbare Eintrag in `leitfaelle.json` und `familieninteraktionen.json`.

## I04-03 · `rescue-equation`

- **Kompetenz** · K-C01. **07-Entwurfsbezeichnung** · Symbolisch.
- **Leitfall** · `I:rescue-equation:2-0`. „Bringe die beiden Gemeinschaften auf der mittleren Lichtung zusammen.“ Anfangsphase `move`, interner Bestand 2 in left. Bei Verdeckung geht nur der sichtbare Teil in die Spielansicht ein.
- **Lösungsweg** · Zuerst in der Mitte zusammenführen, danach die passende Gleichung wählen. Beide Summandenfolgen werden akzeptiert.
- **Fehlerbehandlung** · Der Browser-Leitfall provoziert eine falsche Antwort oder eine verfrühte Bestätigung. Der Auftrag bleibt erreichbar und der Versuch wird nicht als gelöst verbucht.
- **Grenzfälle** · Nullgruppen zulässig, Zielsummen bis 10. Parameterzahl bei Obergrenze 10 66, Modellfälle über Obergrenzen 1–10 285.
- **H0–H4** · H0 Auftrag, H1 Wiederholung. H2 getrennte Gruppen, H3 erstes Wesen, H4 gemeinsamer Endbestand. Danach folgt eine andere analoge Aufgabe.
- **Bild und Interaktion** · `rescue-equation-H0.png`, `rescue-equation-H4.png`, `rescue-equation.png`, `rescue-equation-erfolg.png` sowie der maschinenlesbare Eintrag in `leitfaelle.json` und `familieninteraktionen.json`.

## I05-01 · `add-meadow`

- **Kompetenz** · K-C02. **07-Entwurfsbezeichnung** · Tauschaufgabe.
- **Leitfall** · `I:add-meadow:2-1`. „Zu 2 Lumis kommen 1 dazu. Hole sie aus dem Wagen.“ Anfangsphase `move`, interner Bestand 2 in left, 1 in wagon. Bei Verdeckung geht nur der sichtbare Teil in die Spielansicht ein.
- **Lösungsweg** · b holen und bestätigen, dann die Summe eingeben.
- **Fehlerbehandlung** · Der Browser-Leitfall provoziert eine falsche Antwort oder eine verfrühte Bestätigung. Der Auftrag bleibt erreichbar und der Versuch wird nicht als gelöst verbucht.
- **Grenzfälle** · Bei b=0 bleibt die Anfangsgruppe. Parameterzahl bei Obergrenze 10 66, Modellfälle über Obergrenzen 1–10 285.
- **H0–H4** · H0 Auftrag, H1 Wiederholung. H2 vorhandene Gruppe, H3 verfügbarer Lumi, H4 Gesamtgruppe mit Wert. Danach folgt eine andere analoge Aufgabe.
- **Bild und Interaktion** · `add-meadow-H0.png`, `add-meadow-H4.png`, `add-meadow.png`, `add-meadow-erfolg.png` sowie der maschinenlesbare Eintrag in `leitfaelle.json` und `familieninteraktionen.json`.

## I05-02 · `swap-groups`

- **Kompetenz** · K-C04. **07-Entwurfsbezeichnung** · Summe.
- **Leitfall** · `I:swap-groups:2-0`. „Hier sind 2 und 0 Lumis. Dort 0 und 2. Sind es gleich viele?“ Anfangsphase `answer`, interner Bestand 2 in left. Bei Verdeckung geht nur der sichtbare Teil in die Spielansicht ein.
- **Lösungsweg** · Zwei farblich unterschiedene Summendarstellungen vergleichen und „Gleich viele“ wählen.
- **Fehlerbehandlung** · Der Browser-Leitfall provoziert eine falsche Antwort oder eine verfrühte Bestätigung. Der Auftrag bleibt erreichbar und der Versuch wird nicht als gelöst verbucht.
- **Grenzfälle** · Gleich große Summanden sind ausgeschlossen, Null als Summand zulässig. Parameterzahl bei Obergrenze 10 60, Modellfälle über Obergrenzen 1–10 250.
- **H0–H4** · H0 Auftrag, H1 Wiederholung. H2 beide Darstellungen, H3 markiert korrespondierende Teilgruppen, H4 zeigt beide Rechnungen. Danach folgt eine andere analoge Aufgabe.
- **Bild und Interaktion** · `swap-groups-H0.png`, `swap-groups-H4.png`, `swap-groups.png`, `swap-groups-erfolg.png` sowie der maschinenlesbare Eintrag in `leitfaelle.json` und `familieninteraktionen.json`.

## I05-03 · `add-five`

- **Kompetenz** · K-C02. **07-Entwurfsbezeichnung** · Verdoppeln.
- **Leitfall** · `I:add-five:2-3`. „Hole 3 Lumis aus dem Wagen. Fülle zuerst die Fünferreihe.“ Anfangsphase `move`, interner Bestand 2 in left, 8 in wagon. Bei Verdeckung geht nur der sichtbare Teil in die Spielansicht ein.
- **Lösungsweg** · b aus dem Wagen ins Fünferfeld holen und bestätigen.
- **Fehlerbehandlung** · Der Browser-Leitfall provoziert eine falsche Antwort oder eine verfrühte Bestätigung. Der Auftrag bleibt erreichbar und der Versuch wird nicht als gelöst verbucht.
- **Grenzfälle** · Zielsumme 5–10 in der vorgesehenen Fünferstrategie. Parameterzahl bei Obergrenze 10 30, Modellfälle über Obergrenzen 1–10 105.
- **H0–H4** · H0 Auftrag, H1 Wiederholung. H2 erste Reihe, H3 markiertes Vorratswesen, H4 zeigt die Belegung. Danach folgt eine andere analoge Aufgabe.
- **Bild und Interaktion** · `add-five-H0.png`, `add-five-H4.png`, `add-five.png`, `add-five-erfolg.png` sowie der maschinenlesbare Eintrag in `leitfaelle.json` und `familieninteraktionen.json`.

## I05-04 · `swap-equation`

- **Kompetenz** · K-C02. **07-Entwurfsbezeichnung** · Null.
- **Leitfall** · `I:swap-equation:2-1`. „Zu 2 Lumis kommen 1 dazu. Hole sie aus dem Wagen.“ Anfangsphase `move`, interner Bestand 2 in left, 8 in wagon. Bei Verdeckung geht nur der sichtbare Teil in die Spielansicht ein.
- **Lösungsweg** · b ankommen lassen und bestätigen, dann die Rechnung wählen. Zuwachs bleibt durch Herkunft unterscheidbar.
- **Fehlerbehandlung** · Der Browser-Leitfall provoziert eine falsche Antwort oder eine verfrühte Bestätigung. Der Auftrag bleibt erreichbar und der Versuch wird nicht als gelöst verbucht.
- **Grenzfälle** · Zugang 0 und Summe 10 sind zulässig. Parameterzahl bei Obergrenze 10 66, Modellfälle über Obergrenzen 1–10 285.
- **H0–H4** · H0 Auftrag, H1 Wiederholung. H2 Anfang/Zugang, H3 erstes Vorratswesen, H4 Gesamtmenge. Danach folgt eine andere analoge Aufgabe.
- **Bild und Interaktion** · `swap-equation-H0.png`, `swap-equation-H4.png`, `swap-equation.png`, `swap-equation-erfolg.png` sowie der maschinenlesbare Eintrag in `leitfaelle.json` und `familieninteraktionen.json`.

## I06-01 · `travel-portal`

- **Kompetenz** · K-D01. **07-Entwurfsbezeichnung** · Reisegruppe.
- **Leitfall** · `I:travel-portal:2-1`. „Versammle einen Lumi auf der Reiselichtung. Tippe dann auf das Lichttor.“ Anfangsphase `travel`, interner Bestand 2 in left. Bei Verdeckung geht nur der sichtbare Teil in die Spielansicht ein.
- **Lösungsweg** · b sammeln und das Tor aktivieren, danach verbleibt a−b.
- **Fehlerbehandlung** · Der Browser-Leitfall provoziert eine falsche Antwort oder eine verfrühte Bestätigung. Der Auftrag bleibt erreichbar und der Versuch wird nicht als gelöst verbucht.
- **Grenzfälle** · 5−0, 6−6 und 8−3. Bei Null ist Bestätigen ohne Toranimation möglich. Parameterzahl bei Obergrenze 10 66, Modellfälle über Obergrenzen 1–10 285.
- **H0–H4** · H0 Auftrag, H1 Wiederholung. H2 Reisezone, H3 Korrekturschritt, H4 zeigt Rest und Rechnung. Danach folgt eine andere analoge Aufgabe.
- **Bild und Interaktion** · `travel-portal-H0.png`, `travel-portal-H4.png`, `travel-portal.png`, `travel-portal-erfolg.png` sowie der maschinenlesbare Eintrag in `leitfaelle.json` und `familieninteraktionen.json`.

## I06-02 · `travel-remaining`

- **Kompetenz** · K-D01. **07-Entwurfsbezeichnung** · Rest.
- **Leitfall** · `I:travel-remaining:2-1`. „Versammle einen Lumi auf der Reiselichtung. Tippe dann auf das Lichttor.“ Anfangsphase `travel`, interner Bestand 2 in left. Bei Verdeckung geht nur der sichtbare Teil in die Spielansicht ein.
- **Lösungsweg** · b sammeln und abreisen lassen, danach den sichtbaren Rest eingeben.
- **Fehlerbehandlung** · Der Browser-Leitfall provoziert eine falsche Antwort oder eine verfrühte Bestätigung. Der Auftrag bleibt erreichbar und der Versuch wird nicht als gelöst verbucht.
- **Grenzfälle** · Keine Abreise bei Null, Rest 0 bei vollständiger Abreise. Parameterzahl bei Obergrenze 10 66, Modellfälle über Obergrenzen 1–10 285.
- **H0–H4** · H0 Auftrag, H1 Wiederholung. H2 Restbereich, H3 zählen, H4 Restmodell. Danach folgt eine andere analoge Aufgabe.
- **Bild und Interaktion** · `travel-remaining-H0.png`, `travel-remaining-H4.png`, `travel-remaining.png`, `travel-remaining-erfolg.png` sowie der maschinenlesbare Eintrag in `leitfaelle.json` und `familieninteraktionen.json`.

## I06-03 · `travel-equation`

- **Kompetenz** · K-D01. **07-Entwurfsbezeichnung** · Alles reist.
- **Leitfall** · `I:travel-equation:2-1`. „Versammle einen Lumi auf der Reiselichtung. Tippe dann auf das Lichttor.“ Anfangsphase `travel`, interner Bestand 2 in left. Bei Verdeckung geht nur der sichtbare Teil in die Spielansicht ein.
- **Lösungsweg** · b sammeln und sichtbar abreisen lassen, dann passende Subtraktion wählen.
- **Fehlerbehandlung** · Der Browser-Leitfall provoziert eine falsche Antwort oder eine verfrühte Bestätigung. Der Auftrag bleibt erreichbar und der Versuch wird nicht als gelöst verbucht.
- **Grenzfälle** · Randwerte 0 und a sind möglich. Parameterzahl bei Obergrenze 10 66, Modellfälle über Obergrenzen 1–10 285.
- **H0–H4** · H0 Auftrag, H1 Wiederholung. H2 Reisezone, H3 Transfer, H4 Rest mit Rechnung. Danach folgt eine andere analoge Aufgabe.
- **Bild und Interaktion** · `travel-equation-H0.png`, `travel-equation-H4.png`, `travel-equation.png`, `travel-equation-erfolg.png` sowie der maschinenlesbare Eintrag in `leitfaelle.json` und `familieninteraktionen.json`.

## I06-04 · `travel-correct`

- **Kompetenz** · K-D01. **07-Entwurfsbezeichnung** · Niemand reist.
- **Leitfall** · `I:travel-correct:2-0`. „Korrigiere die Reisegruppe. Genau 0 Lumis möchten abreisen.“ Anfangsphase `travel`, interner Bestand 1 in travel, 1 in left. Bei Verdeckung geht nur der sichtbare Teil in die Spielansicht ein.
- **Lösungsweg** · Vorausgewählte Gruppe korrigieren, dann richtig bestätigen bzw. abreisen lassen.
- **Fehlerbehandlung** · Der Browser-Leitfall provoziert eine falsche Antwort oder eine verfrühte Bestätigung. Der Auftrag bleibt erreichbar und der Versuch wird nicht als gelöst verbucht.
- **Grenzfälle** · Für Ziel 0 ist ein Lumi vorausgewählt, der zurückgeschoben werden muss. Parameterzahl bei Obergrenze 10 65, Modellfälle über Obergrenzen 1–10 275.
- **H0–H4** · H0 Auftrag, H1 Wiederholung. H2 Reisezone, H3 markierter Korrekturschritt, H4 Rest. Danach folgt eine andere analoge Aufgabe.
- **Bild und Interaktion** · `travel-correct-H0.png`, `travel-correct-H4.png`, `travel-correct.png`, `travel-correct-erfolg.png` sowie der maschinenlesbare Eintrag in `leitfaelle.json` und `familieninteraktionen.json`.

## I07-01 · `missing-friends`

- **Kompetenz** · K-D02. **07-Entwurfsbezeichnung** · Ergänzen.
- **Leitfall** · `I:missing-friends:2-0`. „Ergänze die Gemeinschaft auf 2 Lumis.“ Anfangsphase `move`, interner Bestand 10 in wagon. Bei Verdeckung geht nur der sichtbare Teil in die Spielansicht ein.
- **Lösungsweg** · Fehlende bis zur Zielzahl aus dem Vorrat holen und bestätigen.
- **Fehlerbehandlung** · Der Browser-Leitfall provoziert eine falsche Antwort oder eine verfrühte Bestätigung. Der Auftrag bleibt erreichbar und der Versuch wird nicht als gelöst verbucht.
- **Grenzfälle** · Wenn n=a, genügt Bestätigen ohne Bewegung. Parameterzahl bei Obergrenze 10 66, Modellfälle über Obergrenzen 1–10 285.
- **H0–H4** · H0 Auftrag, H1 Wiederholung. H2 Zielgruppe, H3 verfügbarer Lumi, H4 Zielmenge. Danach folgt eine andere analoge Aufgabe.
- **Bild und Interaktion** · `missing-friends-H0.png`, `missing-friends-H4.png`, `missing-friends.png`, `missing-friends-erfolg.png` sowie der maschinenlesbare Eintrag in `leitfaelle.json` und `familieninteraktionen.json`.

## I07-02 · `missing-parts`

- **Kompetenz** · K-C03. **07-Entwurfsbezeichnung** · Fehlender Summand.
- **Leitfall** · `I:missing-parts:2-0`. „0 Lumis sind da. Stelle getrennt die Menge her, die bis 2 fehlt.“ Anfangsphase `move`, interner Bestand 10 in wagon. Bei Verdeckung geht nur der sichtbare Teil in die Spielansicht ein.
- **Lösungsweg** · Fehlende Lumis getrennt in der zweiten Zone aus dem Wagen legen und bestätigen.
- **Fehlerbehandlung** · Der Browser-Leitfall provoziert eine falsche Antwort oder eine verfrühte Bestätigung. Der Auftrag bleibt erreichbar und der Versuch wird nicht als gelöst verbucht.
- **Grenzfälle** · Der vorhandene Teil bleibt im ersten Bereich, Nullteil ist darstellbar. Parameterzahl bei Obergrenze 10 66, Modellfälle über Obergrenzen 1–10 285.
- **H0–H4** · H0 Auftrag, H1 Wiederholung. H2 getrennte Flächen, H3 verfügbarer Lumi, H4 fehlende Teilmenge. Danach folgt eine andere analoge Aufgabe.
- **Bild und Interaktion** · `missing-parts-H0.png`, `missing-parts-H4.png`, `missing-parts.png`, `missing-parts-erfolg.png` sowie der maschinenlesbare Eintrag in `leitfaelle.json` und `familieninteraktionen.json`.

## I07-03 · `missing-inverse`

- **Kompetenz** · K-D04. **07-Entwurfsbezeichnung** · Umkehrung.
- **Leitfall** · `I:missing-inverse:2-0`. „Ergänze von 0 auf 2 Lumis.“ Anfangsphase `move`, interner Bestand 10 in wagon. Bei Verdeckung geht nur der sichtbare Teil in die Spielansicht ein.
- **Lösungsweg** · Von a auf n ergänzen, dann nur die neu angekommenen Lumis in die Reisezone stellen und abreisen lassen.
- **Fehlerbehandlung** · Der Browser-Leitfall provoziert eine falsche Antwort oder eine verfrühte Bestätigung. Der Auftrag bleibt erreichbar und der Versuch wird nicht als gelöst verbucht.
- **Grenzfälle** · Bei n=a keine Bewegung und keine Portalreise. Parameterzahl bei Obergrenze 10 66, Modellfälle über Obergrenzen 1–10 285.
- **H0–H4** · H0 Auftrag, H1 Wiederholung. H2 jeweilige Zielzone, H3 markierter Transfer, H4 zeigt Endgruppe und Umkehrrechnung. Danach folgt eine andere analoge Aufgabe.
- **Bild und Interaktion** · `missing-inverse-H0.png`, `missing-inverse-H4.png`, `missing-inverse.png`, `missing-inverse-erfolg.png` sowie der maschinenlesbare Eintrag in `leitfaelle.json` und `familieninteraktionen.json`.

## I08-01 · `compare-groups`

- **Kompetenz** · K-A04. **07-Entwurfsbezeichnung** · Differenz.
- **Leitfall** · `I:compare-groups:2-0`. „Welche Gemeinschaft hat mehr Lumis?“ Anfangsphase `answer`, interner Bestand 2 in left. Bei Verdeckung geht nur der sichtbare Teil in die Spielansicht ein.
- **Lösungsweg** · Größere sichtbare Gemeinschaft oder Gleichheitszeichen antippen.
- **Fehlerbehandlung** · Der Browser-Leitfall provoziert eine falsche Antwort oder eine verfrühte Bestätigung. Der Auftrag bleibt erreichbar und der Versuch wird nicht als gelöst verbucht.
- **Grenzfälle** · 0/0, leere Gruppe links oder rechts und gleiche positive Mengen. Parameterzahl bei Obergrenze 10 121, Modellfälle über Obergrenzen 1–10 505.
- **H0–H4** · H0 Auftrag, H1 Wiederholung. H2 Herkunftsgruppen, H3 Paarprinzip, H4 Vergleichsergebnis. Danach folgt eine andere analoge Aufgabe.
- **Bild und Interaktion** · `compare-groups-H0.png`, `compare-groups-H4.png`, `compare-groups.png`, `compare-groups-erfolg.png` sowie der maschinenlesbare Eintrag in `leitfaelle.json` und `familieninteraktionen.json`.

## I08-02 · `difference-pairs`

- **Kompetenz** · K-D03. **07-Entwurfsbezeichnung** · Vergleich.
- **Leitfall** · `I:difference-pairs:2-1`. „Verbinde je einen Lumi aus beiden Gemeinschaften. Schau, welche Lumis übrig bleiben.“ Anfangsphase `pair`, interner Bestand 2 in left, 1 in right. Bei Verdeckung geht nur der sichtbare Teil in die Spielansicht ein.
- **Lösungsweg** · Jeden möglichen Partner aus der anderen Gruppe zuordnen, bestätigen, dann Überschuss nennen. Rücknahme möglich.
- **Fehlerbehandlung** · Der Browser-Leitfall provoziert eine falsche Antwort oder eine verfrühte Bestätigung. Der Auftrag bleibt erreichbar und der Versuch wird nicht als gelöst verbucht.
- **Grenzfälle** · Bei leerem Partnerbestand sind null Paare ausreichend. Parameterzahl bei Obergrenze 10 121, Modellfälle über Obergrenzen 1–10 505.
- **H0–H4** · H0 Auftrag, H1 Wiederholung. H2 sichtbare Gruppen, H3 erster Paarhinweis, H4 zeigt Paarung und Überschuss. Danach folgt eine andere analoge Aufgabe.
- **Bild und Interaktion** · `difference-pairs-H0.png`, `difference-pairs-H4.png`, `difference-pairs.png`, `difference-pairs-erfolg.png` sowie der maschinenlesbare Eintrag in `leitfaelle.json` und `familieninteraktionen.json`.

## I08-03 · `compare-reorder`

- **Kompetenz** · K-A04. **07-Entwurfsbezeichnung** · Gleichheit.
- **Leitfall** · `I:compare-reorder:2-0`. „Welche Gemeinschaft hat mehr Lumis?“ Anfangsphase `answer`, interner Bestand 2 in left. Bei Verdeckung geht nur der sichtbare Teil in die Spielansicht ein.
- **Lösungsweg** · Ersten Vergleich abgeben, dieselben Lumis in veränderter Anordnung erneut vergleichen.
- **Fehlerbehandlung** · Der Browser-Leitfall provoziert eine falsche Antwort oder eine verfrühte Bestätigung. Der Auftrag bleibt erreichbar und der Versuch wird nicht als gelöst verbucht.
- **Grenzfälle** · Erhält Mengen bei Gleichheit und leeren Gruppen, bei 0/0 gibt es keine visuell bewegbaren Wesen. Parameterzahl bei Obergrenze 10 121, Modellfälle über Obergrenzen 1–10 505.
- **H0–H4** · H0 Auftrag, H1 Wiederholung. H2 Herkunftsgruppen, H3 Paarprinzip, H4 Vergleichsergebnis. Danach folgt eine andere analoge Aufgabe.
- **Bild und Interaktion** · `compare-reorder-H0.png`, `compare-reorder-H4.png`, `compare-reorder.png`, `compare-reorder-erfolg.png` sowie der maschinenlesbare Eintrag in `leitfaelle.json` und `familieninteraktionen.json`.

## I09-01 · `inverse-groups`

- **Kompetenz** · K-A05 / K-C03 / K-D01. **07-Entwurfsbezeichnung** · Umkehrung.
- **Leitfall** · `I:inverse-groups:2-0-0`. „2 Lumis sind abgereist und 0 sind geblieben. Wie viele waren zuerst da?“ Anfangsphase `answer`, interner Bestand 2 in right. Bei Verdeckung geht nur der sichtbare Teil in die Spielansicht ein.
- **Lösungsweg** · Drei getrennte Zahlvorlagen für unbekannten Anfang, verdeckten Summanden oder verdeckten Abgang lösen.
- **Fehlerbehandlung** · Der Browser-Leitfall provoziert eine falsche Antwort oder eine verfrühte Bestätigung. Der Auftrag bleibt erreichbar und der Versuch wird nicht als gelöst verbucht.
- **Grenzfälle** · 6+1 oder 2+5 als bekannter Gesamtaufbau. 3−3 ergibt bei verdecktem Teil null. Parameterzahl bei Obergrenze 10 198, Modellfälle über Obergrenzen 1–10 855.
- **H0–H4** · H0 Auftrag, H1 Wiederholung. H2 bekannte Teile, H3 Teilhinweis, H4 zeigt die Lösung. Danach folgt eine andere analoge Aufgabe.
- **Bild und Interaktion** · `inverse-groups-H0.png`, `inverse-groups-H4.png`, `inverse-groups.png`, `inverse-groups-erfolg.png` sowie der maschinenlesbare Eintrag in `leitfaelle.json` und `familieninteraktionen.json`.

## I09-02 · `inverse`

- **Kompetenz** · K-D04. **07-Entwurfsbezeichnung** · Fehlender Teil.
- **Leitfall** · `I:inverse:2-1`. „Hole 1 zu 2 Lumis.“ Anfangsphase `move`, interner Bestand 2 in left, 8 in wagon. Bei Verdeckung geht nur der sichtbare Teil in die Spielansicht ein.
- **Lösungsweg** · b aus dem Wagen holen, Summe bestätigen, anschließend nur neu angekommene b durchs Tor schicken.
- **Fehlerbehandlung** · Der Browser-Leitfall provoziert eine falsche Antwort oder eine verfrühte Bestätigung. Der Auftrag bleibt erreichbar und der Versuch wird nicht als gelöst verbucht.
- **Grenzfälle** · b=0 ohne Bewegung, ursprüngliche Gruppe bleibt erhalten. Parameterzahl bei Obergrenze 10 66, Modellfälle über Obergrenzen 1–10 285.
- **H0–H4** · H0 Auftrag, H1 Wiederholung. H2 Phasenstruktur, H3 erster Transfer, H4 zeigt Endbestand mit beiden Rechnungen. Danach folgt eine andere analoge Aufgabe.
- **Bild und Interaktion** · `inverse-H0.png`, `inverse-H4.png`, `inverse.png`, `inverse-erfolg.png` sowie der maschinenlesbare Eintrag in `leitfaelle.json` und `familieninteraktionen.json`.

## I09-03 · `story-action`

- **Kompetenz** · K-C01 / K-C02 / K-D01 / K-D02 / K-D03. **07-Entwurfsbezeichnung** · Gemischt.
- **Leitfall** · `I:story-action:2-0-0`. „Zwei Gemeinschaften kommen zum Fest. Bringe sie auf der mittleren Lichtung zusammen.“ Anfangsphase `move`, interner Bestand 2 in left. Bei Verdeckung geht nur der sichtbare Teil in die Spielansicht ein.
- **Lösungsweg** · Fünf Teilvorlagen nutzen Zusammenführen, Hinzufügen, Reisen, Ergänzen oder Paaren im Festkontext. Jede bewertet nur die zugehörige Kompetenz.
- **Fehlerbehandlung** · Der Browser-Leitfall provoziert eine falsche Antwort oder eine verfrühte Bestätigung. Der Auftrag bleibt erreichbar und der Versuch wird nicht als gelöst verbucht.
- **Grenzfälle** · Nullfälle werden mit der jeweiligen Fachmechanik behandelt. Parameterzahl bei Obergrenze 10 385, Modellfälle über Obergrenzen 1–10 1645.
- **H0–H4** · H0 Auftrag, H1 Wiederholung. H2 relevante Objekte, H3 erster Teilhinweis, H4 jeweiliges Modell. Danach folgt eine andere analoge Aufgabe.
- **Bild und Interaktion** · `story-action-H0.png`, `story-action-H4.png`, `story-action.png`, `story-action-erfolg.png` sowie der maschinenlesbare Eintrag in `leitfaelle.json` und `familieninteraktionen.json`.
