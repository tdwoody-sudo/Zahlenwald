# Zahlenwald

Technischer Neuaufbau. Referenz und Assetquelle: [Zahlenwesen](https://github.com/tdwoody-sudo/Zahlenwesen). Verbindliche Wissensbasis: [Projektordner](https://drive.google.com/drive/folders/1_IgiwpCyy8hAPyNJVVlQ0HYbigTwWbSZ).

## Architektur
Eine gemeinsame Spielengine, Waldprojektion, Numari-Darstellung, Interaktions- und Animationssteuerung. Aufgabenfamilien liefern Daten und Validatoren, keine eigenen Renderer. Lernengine, Story und dauerhafte Fähigkeiten bleiben getrennt. Zwei unabhängige versionierte Spielstände (Luna/Lottel, Amelia/Yoto). Gemeinsames Zauberbuch als Overlay.

## Entwicklungsphasen
- P0: Fundament, Einstiegsmenü, globale UI, Waldgrafiken, Buch.
- P1: gemeinsame Spielengine.
- P2: bestehende mathematische Grundmechaniken.
- P3: 30 adaptive Sollfamilien.
- P4: Story, Audio, narrative Freischaltungen.
- P5: Migration und Gesamtabnahme.

Keine neuen Lerninhalte vor Konsolidierung. Jede Phase erfordert automatisierte Tests und tatsächliche Browserabnahme (Desktop/Touch). Keine Freigabe aufgrund ungetesteter Commits. Alte Spielstände und Assets bleiben erhalten.

Status: P0 offen; Architekturgrundsätze dokumentiert, noch keine Spielimplementierung.
