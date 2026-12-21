# Test- & Verifikationsplan – Local-First CRM & Vertriebs-Pipeline

| ID | Prüfbereich | Vorgehen | Erwartetes Ergebnis | Status |
|---|---|---|---|---|
| T1 | Deal-Pipeline Drag & Drop | Deal von *Angebot* nach *Verhandlung* ziehen | Phase, Wahrscheinlichkeit und gewichtete Prognose aktualisieren sich sofort | Manueller Prüffall |
| T2 | Kontakte & Suche | Neuen Kontakt anlegen, nach Tag oder Firma suchen | Liste filtert in Echtzeit; Daten bleiben nach Reload erhalten | Manueller Prüffall |
| T3 | Aktivitäten & Follow-ups | Neue Aktivität anlegen und als erledigt abhaken | Timeline und offene Follow-up-KPI aktualisieren sich | Manueller Prüffall |
| T4 | Vertriebs-Dashboard | Dashboard öffnen | Funnel-SVG und Win-Rate entsprechen dem aktuellen Deal-Bestand | Manueller Prüffall |
| T5 | vCard / CSV / JSON-Merge | Kontakte als `.vcf` exportieren und re-importieren; JSON-Merge testen | Kontakte werden sauber übernommen ohne Dublettenverlust | Manueller Prüffall |
| T6 | Syntax & Zero-CDN | Script-Syntax prüfen; HTML auf externe CDN-Links prüfen | 0 Syntaxfehler, 0 externe Ressourcen | Manueller Prüffall |

## Abschlusschancen und Firmenfilter vereinheitlichen

Die Chance pro Geschäft überschreibt bei Bedarf den Phasenwert. Gewonnene und verlorene Geschäfte zählen nicht zur offenen Prognose. Der Firmenfilter wirkt auf Pipeline und Dashboard. Kontakte mit Verknüpfungen bleiben erhalten.

Mit Node.js und Playwright, installierten Browsern Chromium und WebKit, node tests/verify.cjs im Projektordner ausführen. Die Prüfung verwendet eine temporäre Kopie mit lokalem Testzugriff, getrennte Browserkontexte und synthetische Daten. Die WebMCP-Profile werden durch Testdoubles bereitgestellt. Der Chromium-Test koppelt zwei isolierte Browserkontexte per WebRTC ohne externe ICE-Server. Die Prüfung ersetzt keine Abnahme auf physischen Geräten.

## Speicherfehler in VertriebsDesk sichtbar machen

Die Anwendung meldet fehlgeschlagene Schreibvorgänge und weist vor dem Verlassen auf ungesicherte Änderungen hin. Ein Testdouble simuliert die gleichzeitige Verweigerung von IndexedDB und localStorage.

Mit Node.js und Playwright, installierten Browsern Chromium und WebKit, node tests/verify.cjs im Projektordner ausführen. Die Prüfung verwendet eine temporäre Kopie mit lokalem Testzugriff, getrennte Browserkontexte und synthetische Daten. Die Prüfung ersetzt keine Abnahme auf physischen Geräten.

## Löschungen abgleichen und Kontakttabellen lesbar machen

Die WebMCP-Registrierung beschreibt Eingabe und Ausgabe. Testdoubles prüfen beide API-Profile, Vorrang bei gleichzeitiger Verfügbarkeit und Betrieb ohne Schnittstelle. Löschmarken verhindern das Wiederauftauchen beim Abgleich mit einem älteren Stand. Bei parallelem Bearbeiten und Löschen bleibt eine lokale Konfliktkopie abrufbar. Die Prüfung umfasst Tabs, WebRTC und Wiederverbindung. Tabellen lassen sich lokal horizontal bewegen und bekommen ausreichend breite Zellen.

Mit Node.js und Playwright, installierten Browsern Chromium und WebKit, node tests/verify.cjs im Projektordner ausführen. Die Prüfung verwendet eine temporäre Kopie mit lokalem Testzugriff, getrennte Browserkontexte und synthetische Daten. Die Prüfung ersetzt keine Abnahme auf physischen Geräten.

## Unabhängige Deal-Änderungen erhalten und Konflikte auflösen

Beim gemeinsamen Bearbeiten desselben Deals führt die Anwendung unabhängige Änderungen je Feld zusammen. Bei abweichenden Werten desselben Felds den Deal öffnen, beide Fassungen prüfen und eine auswählen. Die Firmenübersicht gruppiert Kontakte nach identischem Firmennamen. Die Bedienung mit Tastatur und kleinen Bildschirmen wird durch angepasste Beschriftungen und Rückmeldungen unterstützt.

Mit Node.js und Playwright, installierten Browsern Chromium und WebKit, node tests/verify.cjs im Projektordner ausführen. Die Prüfung verwendet eine temporäre Kopie mit lokalem Testzugriff, getrennte Browserkontexte und synthetische Daten. Die WebMCP-Profile werden durch Testdoubles bereitgestellt. Der Chromium-Test koppelt zwei isolierte Browserkontexte per WebRTC ohne externe ICE-Server. Die Prüfung ersetzt keine Abnahme auf physischen Geräten.

## Rollen und Verbindungszustände im WebRTC-Dialog erklären

Beim gemeinsamen Bearbeiten desselben Deals führt die Anwendung unabhängige Änderungen je Feld zusammen. Bei abweichenden Werten desselben Felds den Deal öffnen, beide Fassungen prüfen und eine auswählen. Die Firmenübersicht gruppiert Kontakte nach identischem Firmennamen. Nur „Nachrichtenkanal offen“ bestätigt eine aufgebaute Direktverbindung. Für ein neues Angebot zuerst die alte Verbindung beenden. Im lokalen Chromium-Test werden die Daten manuell ohne externen STUN-Server ausgetauscht. Die Bedienung mit Tastatur und kleinen Bildschirmen wird durch angepasste Beschriftungen und Rückmeldungen unterstützt.

Mit Node.js und Playwright, installierten Browsern Chromium und WebKit, node tests/verify.cjs im Projektordner ausführen. Die Prüfung verwendet eine temporäre Kopie mit lokalem Testzugriff, getrennte Browserkontexte und synthetische Daten. Die WebMCP-Profile werden durch Testdoubles bereitgestellt. Der Chromium-Test koppelt zwei isolierte Browserkontexte per WebRTC ohne externe ICE-Server. Die Prüfung ersetzt keine Abnahme auf physischen Geräten.

## Parallele Kontaktänderungen erhalten und Adressen berücksichtigen

Kontaktänderungen werden feldweise abgeglichen. Der Änderungsverlauf erlaubt die bewusste Auswahl bei Konflikten. Firmenkarten öffnen die passende Pipeline. Die kompakte Kontaktansicht zeigt die Aktion neben den Daten im selben Ausschnitt. vCard-Adressen werden beim Einlesen und erneuten Export bewahrt.

Mit Node.js und Playwright, installierten Browsern Chromium und WebKit, node tests/verify.cjs im Projektordner ausführen. Die Prüfung verwendet eine temporäre Kopie mit lokalem Testzugriff, getrennte Browserkontexte und synthetische Daten. Die WebMCP-Profile werden durch Testdoubles bereitgestellt. Der Chromium-Test koppelt zwei isolierte Browserkontexte per WebRTC ohne externe ICE-Server. Die Prüfung ersetzt keine Abnahme auf physischen Geräten.

## Geschäfte per Tastatur öffnen

Geschäfte sind als Aktionen mit Zielbezug ausgezeichnet. Eingabetaste und Leertaste öffnen die Auswahl.

Mit Node.js und Playwright, installierten Browsern Chromium und WebKit, node tests/verify.cjs im Projektordner ausführen. Die Prüfung verwendet eine temporäre Kopie mit lokalem Testzugriff, getrennte Browserkontexte und synthetische Daten. Die WebMCP-Profile werden durch Testdoubles bereitgestellt. Der Chromium-Test koppelt zwei isolierte Browserkontexte per WebRTC ohne externe ICE-Server. Die Prüfung ersetzt keine Abnahme auf physischen Geräten.

## Fälligkeiten im lokalen Kalender berechnen

Für Abschlussdaten und Wiedervorlagen zählen lokale Kalendertage. Auch kurz nach Mitternacht verwenden die Vorgaben denselben Tag wie die Anzeige.

Mit Node.js und Playwright, installierten Browsern Chromium und WebKit, node tests/verify.cjs im Projektordner ausführen. Die Prüfung verwendet eine temporäre Kopie mit lokalem Testzugriff, getrennte Browserkontexte und synthetische Daten. Die WebMCP-Profile werden durch Testdoubles bereitgestellt. Der Chromium-Test koppelt zwei isolierte Browserkontexte per WebRTC ohne externe ICE-Server. Die Prüfung ersetzt keine Abnahme auf physischen Geräten.

## Phasen und Beträge im Trichter klar auszeichnen

Die Beschriftung jeder Phase und ihr Betrag stehen in eigenen Zeilen. Schriftfarbe und Diagrammgröße halten die Auswertung auch im Dunkelmodus und bei schmalen Ansichten lesbar.

Mit Node.js und Playwright, installierten Browsern Chromium und WebKit, node tests/verify.cjs im Projektordner ausführen. Die Prüfung verwendet eine temporäre Kopie mit lokalem Testzugriff, getrennte Browserkontexte und synthetische Daten. Die WebMCP-Profile werden durch Testdoubles bereitgestellt. Der Chromium-Test koppelt zwei isolierte Browserkontexte per WebRTC ohne externe ICE-Server. Die Prüfung ersetzt keine Abnahme auf physischen Geräten.

## Aktivitäten nach dem Umsortieren zuverlässig wieder öffnen

Jedes Kontrollkästchen bleibt beim Umsortieren bei seiner Aktivität. Der zugängliche Name nennt die Folgerichtung. Die Tests decken alle vier Beispiele mit schnellen und zeitversetzten Wechseln, zwei Tabs, Reload und JSON ab. Der Trichter passt bei 320 Pixeln in die verfügbare Breite.

## Gespeicherte Änderungen zwischen lokalen Dateitabs übernehmen

Lokal geöffnete Dateien gleichen den gemeinsam gespeicherten Stand beim Aktivieren und vor Ausgaben ab. Ein Änderungszeichen ermöglicht die Aktualisierung auch bei getrennten Browserkanälen. Geprüft sind Änderungen in beide Richtungen, parallele Aktivitäten, Export vor dem Neuladen und offene Entwürfe mit unabhängigen und widersprüchlichen Feldern.

### Kennzahlen

Die Browserprobe prüft die Kennzahlen für null, einen und mehrere Abschlüsse sowie die Einzahl bei offenen Deals und Follow-ups. Der native Firmenfilter wird mit 320 Pixel Breite verwendet, inklusive Rückkehr zu allen Firmen.

Die zusätzliche Bedienprobe setzt das Beispielgeschäft von Demokunde 05 · Gesundheit auf „Gewonnen“. Der Firmenfilter muss in Pipeline und Dashboard genau einen Abschluss über 31.000 Euro und „1 Deal gesamt“ ergeben. Anschließend wird ein synthetischer Kontakt ohne Geschäft angelegt. Die Prüfung kontrolliert die Nullanzeige und wechselt zurück zur Gesamtansicht mit mehreren Geschäften. Beide Browser verwenden 320 und 390 Pixel Breite.

## Wiederherstellung prüfen

Mit Node.js, Playwright und Chromium in einem frischen, isolierten Browserprofil ausführen. `CHROMIUM_PATH` kann auf eine lokale Chrome-Anwendung zeigen. Der Test lädt die echte HTML-Datei über einen abgefangenen Testursprung, betätigt die Bedienelemente, beendet den Renderer über `Page.crash` und öffnet die App in demselben Profil erneut.

```sh
node tests/session-crash.cjs
node tests/session-crash.cjs --webkit
node tests/session-crash.cjs --fallback
node tests/session-crash.cjs --conflict
node tests/session-crash.cjs --conflict --webkit
```

Geprüft wird die Wiederherstellung für den neuen Kontakt. In WebKit wird der Tab geschlossen. Mit der Option `--pages` wird die veröffentlichte Seite abgerufen und mit der lokalen Datei verglichen. `--fallback` simuliert vollen Zwischenspeicher und kontrolliert den Warnhinweis sowie die normale Speicherung. Anschließend wird die Web-Locks-API im Test deaktiviert. Die Prüfung kontrolliert die Wartefrist und versetzt die Zeit ausschließlich für den Wiederanlauf um 31 Sekunden. Im Konflikttest ist der schnelle Nachrichtenaustausch über BroadcastChannel testweise abgeschaltet. Tab A bricht während der Speicherung ab. Tab B speichert einen abweichenden Stand. Beim nächsten Start prüft der Test die aktive Fassung, den separaten JSON-Download der anderen Fassung, Abbruch und Bestätigung beim Verwerfen der Zwischenkopie. Ein zweiter Lauf hält die Datenbank bis zum Absturz in einem neutralen Tab besetzt. So prüft er auch das Zeitfenster vor Abschluss der normalen Speicherung.

## Quellen und Lizenztexte prüfen

Die beiden folgenden Läufe öffnen die Offline-Ansicht mit Touch beziehungsweise Tastatur, vergleichen die aufgeklappten Texte mit den Projektdateien und prüfen Escape, Fokusrückkehr und Linkziel. Das externe Ziel wird lokal abgefangen. Mit `--pages` als letztem Argument prüft der Test die öffentliche Seite und vergleicht die HTML-Datei byteweise.

```sh
node tests/licenses.cjs chromium
node tests/licenses.cjs webkit
```
