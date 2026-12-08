# Spieltest vom 08.12.2026

- Die bestehende Prüffolge 1 + 8 → 3 + 6 → 9 ließ sich auf Desktop und im Touch-Profil abschließen. Der gemeldete Hänger trat in dieser Nachstellung nicht auf. Der Übergang erhält eine Sperre gegen doppelte Weiter-Auslösung. Die Regression enthält jetzt einen doppelten Klick.
- Flug, Drop und Idle verwenden dieselben Originalatlanten. Dekodierte Pflichtbilder werden für die Laufzeit vorgehalten. Der Animationsframe bleibt bis zum Umschalten sichtbar. Der Browsertest zeichnet den Übergang per requestAnimationFrame auf.
- Die goldenen und blauen Inselkonturen entfallen. Nullfragen und Umverteilungstexte sind an die sichtbaren Mengen gebunden. Die Bildschirmansage liefert zugleich den Text für die Sprachausgabe.
- Importiert aus Dokument 03: Spielinsel 02 und 03, Ferninseln A/B, Schmetterlinge, Auswahlspirale und Twinkle. Spielinsel 02 steht im Quellinsel-Prototyp. Spielinsel 03 bringt die im Original verankerten Bäume ein. Vorhandene Büsche und Gras ergänzen die Randbereiche. Ein gesondertes Farnobjekt wurde in den gelieferten Dateien nicht identifiziert.
- Das Raster hat zehn separate Standfelder in zwei Fünferreihen. Die Verdeckung verwendet das vorhandene Blattwerk mit fester Größe und ohne Fragezeichen. Twinkle läuft einmal über 30 Frames à 125 ms und blockiert die Weiter-Aktion nicht.
