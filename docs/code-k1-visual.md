# CODE-K1-VISUAL · 09.12.2026

Der Teststand verwendet `/?grafik=09`. Der bestehende Einstieg und die beiden Spielstände bleiben verfügbar. Die neue Darstellung nutzt denselben Aufgaben-, Story- und Audiopfad. `&portal=v4` wählt bei Bedarf die gelieferte Rückfallgrafik.

## Übernahme

- Maßgeblich sind der Übergabeindex in Dokument 08 und die ergänzenden Festlegungen in 03 und 04. `scripts/prepare-k1-visual.py` übernimmt die ausgewählten Laufzeitdateien aus den entpackten Paketen und prüft die verfügbaren SHA-256-Angaben für Inseln, Vegetation, Portalwirbel, Story, Himmel und UI.
- Spielinsel01, Teichinsel02 und Insel03 stellen kalibrierte Bodenpunkte und Nutzflächen bereit. Der Szenenmaßstab gilt für alle Inseln, Lumis, Standfelder und Vegetationsanker einer Ansicht. In engen Hochformaten können zwei Inseln übereinander stehen.
- I03.2 nutzt die feste Spielinsel01 mit Busch02 und den getrennten Ankerlisten aus dem Nachtrag. Vor der Antwort sind verdeckte Lumis ausgeblendet und deaktiviert. Der Busch bleibt bei Null und bei vollständig sichtbaren Mengen gleich positioniert. Nach Auflösung wird die Teilmenge sichtbar. Die mathematische Beschreibung bleibt identisch.
- Der Süd-Spritesatz war bereits in der Runtime vorhanden. Er bleibt auf dem gemeinsamen Bodenanker. Kreis- und Rautenzeichen zeigen die Herkunft unabhängig von der Farbe. Ein bekannter Farbwechsel des blauen Glow-Clips ist bei Portalreisen unterdrückt.
- Gelieferte Portalframes mit Halo A und Öffnung 8→0, aktive Folge 0,1,2,3,2,1 und Schließung 0→8. Die vier neuen Rahmen nutzen die nachgereichten Slice-Ränder und gespiegelte Texturkacheln. SKY-01 F01 und C-N01/C-S01–04 sind für den Teststand aktiv. Bücher, Audio und die Intro-Bilder stammen aus der bestehenden Runtime.
- Bei einem Inselwechsel plant der Renderer von einem freien Landepunkt anhand der Ankermaske und der belegten Standpunkte. Wenn am Boden keine der sechs Alternativen erreichbar ist, bleibt der Lumi auf dem sichtbaren Flug bis zur Zielposition. Diese Rückfallbewegung ändert keine Spielzustände.

## Reproduzieren

```sh
npm test
K1_VISUAL=1 npm run test:browser -- browser/chapter.spec.js browser/december-08.spec.js
```

Der Kapiteltest legt je Browserprofil Start-, Erfolgs- und Storyscreenshots und eine JSON-Datei mit den erreichten Runtime-IDs ab. Die Entwicklungsroute ist ein Teststand. Die visuelle Freigabe und die pädagogische Erprobung stehen aus.

## Technische Prüfergebnisse

- 53 automatisierte Tests bestanden. Darin geprüft sind alle 66 Zahlenpaare für I03.2 und 360 Verbindungen zwischen Lande- und Standpunkten auf freien Inseln.
- Kapitel I wurde in Chromium auf Desktop, Touch-Telefon und Tablet-Emulation mit allen 30 Aufgabenfamilien durchgespielt. Der Desktopdurchlauf nutzte Luna/Lottel, beide Touch-Durchläufe Amelia/Yoto. Die Tests prüften den Kapitelabschluss und die Wiederaufnahme je Profil.
- Portal- und Drag-and-drop-Tests protokollieren die tatsächlich durchlaufenen Zustände. Die zeitweiligen Fehler früherer Durchläufe bei Screenshots und beim Erfassen kurzer Animationszustände wurden durch Browserbeobachtung der Zustandswechsel und explizite Screenshot-Zeitgrenzen behoben. Beide Portalvarianten wurden zusätzlich manuell per Browserautomation ausgelöst.
- Die I03.2-Browserfälle prüfen null sichtbare und null verdeckte Lumis, vollständig sichtbare oder vollständig verdeckte Mengen sowie eine gemischte Menge mit falscher und richtiger Antwort. Die separate Geometrieprobe mit 5, 10 und 20 Lumis ergab auf dem emulierten Tablet jeweils 22,015625 CSS-Pixel Spritebreite und unterschiedliche Standanker für alle Figuren.
- Bildschirmgrößen, Storyränder und Farben sind stichprobenartig anhand der tatsächlichen Screenshots geprüft. Die 20-Lumi-Probe prüft die Geometrie außerhalb des regulären Kapitelumfangs.
