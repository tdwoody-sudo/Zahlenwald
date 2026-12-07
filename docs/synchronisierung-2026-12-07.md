# Projektsynchronisierung Kapitel I · 07.12.2026

Abgeglichen wurden die aktuellen Dokumente 00–06 und die zentrale Taskliste 08. Das Aufgabenregister 07 wurde bereits im Revisionsabgleich gegen den Runtime-Katalog geprüft. Der Startpunkt war `codex/k1-vertrag` bei `4d68ca0`. Der damalige Stand von `main` war `e67bd63`. Zahlenwesen dient als Referenz.

| Bereich | Ergebnis des Abgleichs |
| --- | --- |
| Aufgabenverträge | 30 Familien I01–I09 in der bestehenden Engine. Der Revisionsabgleich und die 150 Registereinträge bleiben nachvollziehbar. Die Aufgabenansagen für räumliche Aktionen benennen Inseln und das Lichttor. |
| Inselwelt | Einzelinsel und mehrere Gemeinschaftsinseln ersetzen Lichtungsvarianten, Wagen, Steinkreis und Reisebereich. Der historische Entwurfsschlüssel `wagon` bezeichnet weiter den mathematischen Vorrat. `travel` bezeichnet die reversible Auswahl. Beide Schlüssel bleiben für gespeicherte Entwürfe gültig. |
| Darstellung | Eine Einheit pro Ansichtsgröße über die gesamte Spielfläche. Die Inselgröße wird anhand der maximal sichtbaren Belegung und der manifestierten Kapazität gewählt. Gold und Blau sind Darstellungsvarianten desselben Einers. Bei Paarbildung und Vergleich markieren zusätzlich Symbole die Herkunft. |
| Raster | Prozedurale Linienabdunklung in der Fünferstruktur oder bei der zugehörigen Hilfe. Die sieben früheren Saison-Hintergründe sind für die Inselwelt abgelöst. |
| Lichttor | Ruhezustand, bereit, Öffnung, durchgehender aktiver Zustand mit Partikeln, Schließen. Die Lumis starten nach bestätigter Auswahl, leuchten am Ziel auf und verschwinden. Null bestätigt ohne Reiseanimation. |
| Geschichte | C-SKY01 startet nach dem Intro und vor I01. Vier I06-Altaufnahmen werden zur Laufzeit durch v2 ersetzt. Fehlende Rettungsevidenz wählt die bestätigten neutralen Fassungen in I06 und I09. Alle 16 neuen Aufnahmen sind lokal; vier freigegebene Inselmotive werden im vorhandenen Geschichtenbuch verwendet. Die Altfassungen bleiben archiviert. |
| Profile | Luna/Lottel und Amelia/Yoto behalten getrennte Spielstände, Kompetenzen und Zauber. P01/P06 sowie die Fallbacks P03–P05 werden synthetisch geprüft. P02 prüft unabhängige Evidenz und verkürzte Wiederholung im verfügbaren Bereich. Die I01-Familien sind vertraglich auf fünf begrenzt; eine entsprechende I01-Evidenzprobe bis zehn steht im Kapitelkatalog nicht zur Verfügung. |

## Anschluss für PixelLab

`assets/manifests/island-dev.json` und `island-production.json` verwenden dieselbe Version und Weltmaß-Einheit. Der Renderer liest semantische IDs aus `src/assets.js`. Die Aufgabenfamilien und der mathematische Zustand kennen keine dieser Grafik-IDs.

- `world.sky` und `world.island.{small,medium,large}` beschreiben statischen Himmel und die drei Inselklassen. `foot` und `polygon` sind normierte Koordinaten in der jeweiligen Grafik. `capacity` gibt die für die Spielfläche bestätigte Anzahl Lumi-Standplätze an. Die aktuell verwendeten Testkapazitäten dienen der Entwicklung.
- `character.lumi.{gold,blue}` führt South und die Kanäle `idle`, `fly`, `drop`, `joy`, `wave` und `glow`. Produktionsclips können `file`, `loop` und ein `atlas`-Objekt mit `frames`, `columns`, `rows`, `duration` in Millisekunden und optional `start` angeben. Wave ist als Kanal vorbereitet. Seine endgültige Darstellung wird mit dem gelieferten Atlas geprüft.
- `world.portal` führt `opening` als normierten Zielpunkt und die gleichnamigen Animationskanäle für Öffnung, aktiven Loop und Schließen. Die Wegsteuerung und die Zeitpunkte für die mathematische Zustandsänderung liegen weiterhin in der Engine.
- Die Produktionsdatei überschreibt IDs mit freigegebenen Einträgen. Im Freigabemodus `?release=1` sperrt die Runtime den Lernpfad bei fehlenden Produktionsassets vor der Aufgabenauswahl. Der gekennzeichnete Entwicklungsmodus verwendet die einfachen Testobjekte. Mit `?skin=contrast` kann die Bibliothek während eines gespeicherten Entwurfs gewechselt werden.
- SKY-01 F01 ist der bestätigte statische Hintergrund. F02/F03 bleiben mit Herkunftsmanifest abgelegt. Das Audio-Zuordnungsregister `assets/audio/island-manifest.json` enthält die neuen freigegebenen IDs und Dateigrößen. Bildquellen liegen in `assets/comics/islands/`.

## Abnahmegrenzen

Offen bleiben die PixelLab-Abmessungen, tatsächlich nutzbare Standplätze auf finalen Polygonen, sichtbare Animationsgrenzen, Abstände und Tiefenperspektive mit finalen Sprites sowie Portal-V5-Grafiken. Der technische Buchablauf ist testbar. Das neue Geschichtenbuch-Produktionslayout wartet auf GRAFIK-STORYBOOK-PROD. Die akustische Einzelprüfung, physisches Touch und pädagogische Erprobung stehen aus. Die Projektvorschau zeigt den Entwicklungsstand.

## Prüfnachweise

- [30 Browser-Beispielaufgaben je Figurenpfad](inselwelt-browserfamilien.tsv) mit tatsächlichen Runtime-IDs, Kompetenz-IDs und Bilddateien des Browser-Artefakts.
- [Aktuelles Dialogregister](inselwelt-dialogregister.tsv) mit 139 Laufzeitzuordnungen, Spieltrigger, Seiten- und Zeilenposition sowie neutralen Varianten. Das frühere Story-Register dokumentiert den Stand vor der Inselintegration.
- 48 Node-Tests bestanden. Die numerische Matrix enthält 9.617 Fälle über die Obergrenzen eins bis zehn. Die Browser-Matrix umfasst 2.236 zulässige Kombinationen bei der Obergrenze zehn und bedient die tatsächlichen Steuerelemente. Die Kampagnen prüfen zusätzlich Darstellung, Maus und emuliertes Touch bei den Leitfällen.
- Die 16 neuen Sprachdateien wurden vollständig dekodiert. Bei den gelieferten Bildern entsprechen die SHA-256-Prüfsummen und Dimensionen der PNG-Dateien den Quellmanifesten.
