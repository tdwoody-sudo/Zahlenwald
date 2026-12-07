# Wiederherstellung von Kapitel I

Stand 07.12.2026. Kapitel I und fünf Prüfszenen laufen in der gemeinsamen Engine. Aufruf der Prüfszenen über `/?spieltest=1`. Profile, Aufgabenpool und Lernstände stammen aus der bestehenden Anwendung.

## Technische Bestandsaufnahme und Änderungen

| Befund | Änderung und Prüfung |
| --- | --- |
| Der frühere mathematische Browserlauf blockierte PNG- und WebP-Anfragen. Eine korrekte Lösung prüfte dabei die Grafikdateien nicht. | Pflichtbilder und Animationsatlanten werden vor Start der Aufgabe dekodiert. Bei einem Ladefehler zeigt die Anwendung Aufgaben-ID, Asset-ID und Pfad an und bietet einen erneuten Versuch an. Der Parametertest lässt Bildanfragen durch. |
| Der frühere Testszenenstand zeigte bei den meisten Aufgaben zusammengesetzte Tileset-Inseln. Die Einzelinsel war eine Sonderdarstellung mit zusätzlicher Kulisse. | Die vorhandene handgestaltete PixelLab-Insel trägt alle aktiven Aufgaben. Verwendet wird ein transparenter Zuschnitt des Originalexports. Das Original und die Gras-/Felsatlanten bleiben in der Assetbibliothek. Die Teichinsel bleibt für passende Szenen registriert, Hintergrundinseln entfallen in den aktiven Rechenaufgaben. |
| Räumliche Anordnung, Raster und Spritegröße waren separat positioniert. | Die Kamera bestimmt die Breite der benötigten Originalinseln und daraus die Spriteeinheit. Spielfiguren, Raster, Paare, Kontakt- und Auswahlschatten und Portal hängen an derselben Szenengeometrie. Vergleichsinseln verwenden denselben Maßstab und dieselbe Grafik. |
| Das Vorlesen hatte eine Stummschaltung. Lautstärke und Wiederholung der aktuellen Ansage waren nicht separat erreichbar. | Profilbezogene Sprachlautstärke im Menü, direkter Wiederholknopf, Stummschaltung. Sprachwechsel stoppen die vorige Wiedergabe. Bei Fehlern gibt der Browser die Aufnahme-ID und URL aus und versucht die vorhandene Text-zu-Sprache-Wiedergabe. Kurze Begleiterdialoge werden über der letzten Spielszene angezeigt, soweit eine vorhanden ist. |

Pro Aufgabe wählt der gemeinsame Szenenplan aus dem vorhandenen Aufgabenvertrag, der Spielphase und den sichtbaren Gruppen die Originalinsel, Lumi-Zuordnung und Portalpflicht. Genehmigte Story-IDs und Hilfen bleiben in ihren bestehenden Katalogen. Das Lichttor steht auf der Reiseinsel. Aktiver Wirbel, Partikel, Lichtscheine, Abflug und Schließen laufen über den bestehenden Portalablauf. Die gepaarten und ausgewählten Lumis erhalten die animierte Auswahlgrafik. Beim Zusammenführen zweier Mengen zeigt ein Band den Weg zur Zielinsel.

## Status und Medienbedarf

- **Technisch geprüft.** Zwei Profile, Vertragskatalog I01–I09, drei Kameraanordnungen, Vorlesen und Fehlersicherung. Die Browserläufe speichern pro Familie einen Anfangsscreenshot, den Erfolgsscreenshot und die gemessenen Insel-/Lumi-Layer. Der mathematische Vertrag und der adaptive Zuteiler bleiben in den bestehenden Modulen.
- **Originalinsel.** Fünf und zehn Lumis passen auf die gelieferte Insel. Zwanzig werden im Vergleich als zwei gleiche Gemeinschaften zu je zehn gezeigt. Für 20 gleichzeitig auf einer einzigen Fläche ist eine größere Originalinsel mit einer freien Nutzfläche für vier Reihen zu fünf und derselben Perspektive nötig.
- **Story und Ton.** P1.3 enthält 94 MP3-Zuordnungen, die Introregister weitere 33, und das Inselregister 16. Vier alte I06-Fassungen sind bei vorhandener freigegebener Ersatzfassung Archiv. Die geprüfte Laufzeit umfasst 139 konkrete Sprach-IDs über beide Figurenpfade und Rettungsvarianten.
- **Auftrag an die Grafikwerkstatt.** Größere Originalinsel für die 20er-Einzelfläche, Freigabe des Lichttorrahmens am Boden und gestalterische Prüfung der Originalinsel-Crops auf Tablet und Desktop. Für C-N01, Intro und die vier Farnmotive sind keine neuen freigegebenen Fassungen im aktuellen Register dokumentiert. Die freigegebenen Bestandsbilder bleiben im jeweiligen Storypfad.
- **Auftrag an die Audiowerkstatt.** Für konkrete dynamische Aufgabenansagen, didaktische H2–H4 und dynamische Erfolgs-/Fehleransagen fehlen im Register produzierte Sprecherdateien und Sollpfade. Die Browser-Sprachausgabe nutzt den jeweiligen Aufgabentext. Freigabe der vorgesehenen Erzählerstimme, Hörabnahme aller Sequenzen und physische Tabletprüfung stehen aus.

Die zusammenhängende Testversion ist ein Entwicklungsstand zur technischen und visuellen Durchsicht. Die gestalterische, didaktische und Nutzerabnahme wird gesondert dokumentiert.
