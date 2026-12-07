# Zahlenwald

Kapitel I „Die ersten Freunde des Waldes“ mit den getrennten Spielständen Luna/Lottel und Amelia/Yoto. Die Spielstände liegen im lokalen Browserspeicher. [Verbindliche Projektgrundlagen](https://drive.google.com/drive/folders/1_IgiwpCyy8hAPyNJVVlQ0HYbigTwWbSZ)

## Lokal starten

```sh
npm install
npm start
```

Die Anwendung läuft auf Port 3000 im gekennzeichneten PixelLab-Spieltest. Unter `/?spieltest=1` gibt es fünf direkt spielbare Szenen. `?skin=contrast` wechselt die Testpalette. `?release=1` prüft die Freigabe der Inselassets vor dem Einstieg in die Aufgaben.

## Tests

```sh
npm test
npx playwright install chromium
npm run test:browser
```

Die Browser-Suite durchläuft die 30 Familien und den Kapitelabschluss auf Desktop und mit emuliertem Touch. Sie prüft außerdem Ziehen, Tastaturbedienung, Rücknahme, Wiederaufnahme und die Portalzustände.

## Projektstruktur

`src/families.js` definiert die Aufgabenfamilien und ihre Zuordnung zu den Kompetenzen. Aufgabenzustand, Renderer, Story und adaptive Auswahl bleiben getrennt. Die Originalgrafiken und Metadaten stammen aus dem Projektordner und aus dem Referenzrepository. `assets/audio/p1-manifest.json` hält die bestätigten Dialog-IDs, Quelldateien und Größen fest. [Zahlenwesen](https://github.com/tdwoody-sudo/Zahlenwesen)

[Synchronisierung und PixelLab-Anschluss vom 07.12.2026](docs/synchronisierung-2026-12-07.md)

[PixelLab-Spieltest und Assetaufbereitung](docs/pixellab-spieltest.md)
