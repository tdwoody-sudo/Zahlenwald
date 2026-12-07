# Zweiter visueller Spieltest

Die individuell gestaltete Originalinsel aus PixelLab bleibt die Spielfläche. Die Korrekturen laufen in der gemeinsamen Kapitel-I-Engine. Für den Quellinsel-Prototyp `/?spieltest=1&quellinsel=1` öffnen und **Quellinsel-Prototyp** wählen. Die Probe nutzt dieselbe Aufgabe und legt keinen Kampagnenspeicherstand an.

| Bereich | Umsetzung |
| --- | --- |
| Lumi-Bewegung | Der voll sichtbare Flug-Lumi übernimmt Größe und Zeigerabstand der Spielfigur. Zeigerfreigabe übergibt die tatsächliche Flugposition an dieselbe Bewegungssteuerung wie Tippen und Tastatur. Drop läuft einmal und kehrt danach zu Idle zurück. Die vorhandenen Fly-Frames sind South-Fassungen. Die seitliche Ausrichtung erfolgt durch dezentes Spiegeln und Neigen. |
| Effekte | Auswahl und Paarung leuchten um die vorhandene Sprite-Silhouette. Der Erfolgsburst sitzt an der betroffenen Insel und wird nach dem Durchlauf entfernt. Paarband und Verbindungsband verwenden die wiederholte Originaltextur auf gekrümmten SVG-Pfaden. Ein Paar erzeugt genau eine Verbindung. |
| Lichttor | Vorhandener Rahmen aus `assets/sources/lichttor_steinkreis/lichttor_atlas.png`, Originalfuß bei 256/365 px im 512 × 384-Rahmen. Öffnung und Schließung durchlaufen den Rahmenatlas. Die vorhandene Wirbel- und Partikelgrafik liegt im Durchgang. Portalanimation und mathematische Abreise sind getrennt. |
| Dialog und UI | Begleiterdialoge behalten die Szene mit voller Deckkraft. Die Eingaben sind durch `inert` gesperrt. Der vollständige Dialogtext ist zusätzlich während der Wiedergabe abrufbar. Weiter ist die primäre Storyaktion. Neustart bleibt als Menüfunktion. Für Textschaltflächen wird der vorhandene Pergament-Zuschnitt als Nine-Slice gerendert. |
| Zahlenflächen | Gleich große Felder mit abgerundeter Kontur und leichten Linien liegen im Plateau. Die Verdeckung verwendet `assets/pixellab/world/vegetation/bushes/bush-01.png`. Für alle verdeckten Werte gilt dieselbe sichtbare Größe. Bei Erfolg ersetzt der Renderer das Versteck durch die tatsächlich vorhandene Teilmenge. |
| Mengen und Sprache | Zielinseln für das Zusammenführen starten leer. Additionsquellen zeigen genau die vorhandene hinzukommende Menge. Die Nullformulierung erlaubt Bestätigung ohne Bewegung. Einzahl und Mehrzahl werden aus den tatsächlichen Mengen abgeleitet. |
| Quellinsel-Prototyp | Eine vergrößerte, unten angeschnittene Darstellung des vorhandenen Originalexports dient als Quelle. Die Zielinsel bleibt vollständig sichtbar. Die beiden Lumi-Gruppen verwenden dieselbe Spriteskalierung. Vergleich und Drei-Insel-Zusammenführung behalten ihre jeweilige Szenenanordnung. |

## Zur Sichtabnahme offen

Die abgeschnittene Quellinsel ist eine schaltbare Kamerastudie mit vorhandenem Material. Für ein eigenständiges, passgenaues Quellinsel-Original ist im aktuellen Register keine gesonderte freigegebene Datei ausgewiesen. Für seitliche Fly-Ansichten liegen keine separaten Frames vor. Die verwendeten South-Frames sind technisch integriert. Physisches Tablet und gestalterische Freigabe bleiben getrennte Prüfschritte.
