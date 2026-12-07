# PixelLab-Spieltest für Kapitel I

Die Testszene-Auswahl ist unter `/?spieltest=1` erreichbar. Jede Szene öffnet einen Aufgabenvertrag der gemeinsamen Engine mit einem vorübergehenden Profil. Die Kapitelkampagne und die vorhandenen Spielstände sind ebenfalls über die Figurenauswahl erreichbar.

| Szene | Aufgabenvertrag | Prüffall |
| --- | --- | --- |
| Einzelinsel | I01 · `count-field` | 5 goldene Lumis auf der gelieferten Einzelinsel. Die animierte Teichinsel steht abseits der Rechenfläche. |
| Zehnerstruktur | I02 · `five-frame` | Zwei Reihen zu fünf auf einer modular montierten Insel. |
| Gemeinschaftsvergleich | I08 · `difference-pairs` | 10 goldene und 10 blaue Lumis auf gleich großen Inseln, zehn Verbindungen und Rest 0. |
| Addition | I04 · `rescue-join` | 4 und 6 auf zwei Quellinseln, gemeinsames Ziel auf der mittleren Insel. |
| Portalreise | I06 · `travel-remaining` | 8 Lumis, 3 Reisende, 5 verbleiben. |

## Aufbereitung

- Der [Grafikbestand 03](https://docs.google.com/document/d/1mnLfaZ-8O3EesJWrNclyKGZ2i9XmGzr4_rQxEkv9S5U/edit) ist der Quellenstand. Die aktualisierten Original-Lumis liefern je Farbe sechs South-Sequenzen auf 76 × 76 Pixeln. Sichtbare Alpha-Bounds wurden gemessen. Der gemeinsame Fußanker liegt bei 38/76 horizontal und 60/76 vertikal. Die Kanäle laufen zwischen 45 und 140 ms pro Frame. Das Gold-Glow liegt im Export unter dem Ordnernamen `Remains_still_with_a_calm_happy_facial_expression`. Die Frames zeigen einen sichtbaren Glow.
- Die beiden Terrain-Master haben je 259 × 183 Pixel. Drei transparente Separatoren pro Achse ergeben 16 Zellen zu 64 × 45. Die extrahierten Atlanten enthalten nur die Zellpixel. Bei der Inselmontage wird ein Übergangsmotiv je Material mit gespiegelt anschließenden Kanten eingesetzt. Grasoberfläche und Felskörper haben getrennte Masken und dieselbe Pixelauflösung. Freie Kombinationen unpassender Kanten sind damit ausgeschlossen.
- Die Inselgrößen verwenden fünf Spalten und eine, zwei oder vier Reihen. Das Manifest enthält Nutzpolygone, Bodenanker und bestätigte Kapazitäten für diesen technischen Test. Die Spielfiguren erhalten eine gemeinsame Bildschirmgröße pro Viewport. Bei 820 × 1180 wurden zwei und drei Inseln nebeneinander geprüft. Die 20 Standplätze auf einer Insel wurden zusätzlich als reiner Geometrietest mit dem bestehenden Renderer belegt.
- Das Lichttor kombiniert den gelieferten Ring mit dem goldenen Wirbel. Die aktive Schleife verwendet vier deckende Wirbelframes. Die Schlussfolge verwendet die mitgelieferten auslaufenden Frames. Der vorhandene Abflug nutzt die Lumi-Kanäle Fly und Glow. Auswahlring, Verbindungsfaden und -band sowie der Erfolgsburst verwenden die gelieferten Sequenzen. Die Vegetationsobjekte sind am Rand der Inseln platziert.
- Die Holz-Gold-Pergament-UI verwendet aus dem RGBA-Master extrahierte Rahmen, Symbole und Knöpfe mit 9-Slice für unterschiedlich große Textflächen. Der sichtbare Fortschritt basiert auf den neun Missionen. Die bestehenden Bücher und Dialogtrigger sind die Laufzeitgrundlage.
- Der Medienabgleich mit 02/03 bestätigt dieselben 16 Inselaufnahmen und vier Comicmotive, die bereits in der Runtime aktiv waren. Die aktualisierten I06- und neutralen Varianten laufen weiter mit ihrer bestätigten Auslöselogik. Es gab in den aktuellen Quellen 02/03 keine neue Referenz für einen Austausch dieser Dateien.

## Grenzen des ersten Spieltests

Die Paket-01-Doppelinsel mit integriertem Teich bietet keine gleichwertige mathematische Nutzfläche. Sie liegt als Kandidat in der Bibliothek. Die neuere Teichinsel ist animierte Kulisse. Der 20er-Geometrietest erweitert den bestätigten Zahlenraum der Kampagne nicht. Die 4 × 4 Terrainblätter liefern kein freigegebenes universelles Autotile-Regelwerk für beliebige Nachbarschaften. Die hier verwendeten Anschlüsse sind aus den konkreten Pixelkanten abgeleitet. Das Produktionsmanifest bleibt bis zur gestalterischen Freigabe der Kandidaten getrennt. Physisches Tablet und Hörabnahme sind offen.

`scripts/prepare-pixellab.py` reproduziert Zuschnitte, Atlasbildung und Inselmontage aus den entpackten Drive-Lieferungen. Das Kandidatenmanifest führt pro Frame bzw. Master Quellpfad und SHA‑256.
