# VertriebsDesk CRM

Die Chance pro Geschäft überschreibt bei Bedarf den Phasenwert. Gewonnene und verlorene Geschäfte zählen nicht zur offenen Prognose. Der Firmenfilter wirkt auf Pipeline und Dashboard. Kontakte mit Verknüpfungen bleiben erhalten.

## Bedienung

Beim gemeinsamen Bearbeiten desselben Deals führt die Anwendung unabhängige Änderungen je Feld zusammen. Bei abweichenden Werten desselben Felds den Deal öffnen, beide Fassungen prüfen und eine auswählen. Die Firmenübersicht gruppiert Kontakte nach identischem Firmennamen. Nur „Nachrichtenkanal offen“ bestätigt eine aufgebaute Direktverbindung. Für ein neues Angebot zuerst die alte Verbindung beenden. Im lokalen Chromium-Test werden die Daten manuell ohne externen STUN-Server ausgetauscht. Die Bedienung mit Tastatur und kleinen Bildschirmen wird durch angepasste Beschriftungen und Rückmeldungen unterstützt.

Kontaktänderungen werden feldweise abgeglichen. Der Änderungsverlauf erlaubt die bewusste Auswahl bei Konflikten. Firmenkarten öffnen die passende Pipeline. Die kompakte Kontaktansicht zeigt die Aktion neben den Daten im selben Ausschnitt. vCard-Adressen werden beim Einlesen und erneuten Export bewahrt.

Geschäfte sind als Aktionen mit Zielbezug ausgezeichnet. Eingabetaste und Leertaste öffnen die Auswahl.

Für Abschlussdaten und Wiedervorlagen zählen lokale Kalendertage. Auch kurz nach Mitternacht verwenden die Vorgaben denselben Tag wie die Anzeige.

Die Beschriftung jeder Phase und ihr Betrag stehen in eigenen Zeilen. Schriftfarbe und Diagrammgröße halten die Auswertung auch im Dunkelmodus und bei schmalen Ansichten lesbar.

## Browser testen

Wähle oben **Browser testen**. Der Test prüft die lokale Speicherung, die Grafikfunktion für den Vertriebstrichter und die Komprimierung für das Teilen von Daten per Link.

Der WebRTC-Test verbindet zwei Endpunkte im selben Browser. Prüfe die Verbindung mit anderen Geräten und Netzwerken vor der gemeinsamen Sitzung separat.

**Bestanden** bedeutet, dass ein kurzer Funktionstest gelungen ist. Bei Einschränkungen findest du neben dem Ergebnis einen Hinweis. Nach einer Änderung der Einstellungen kannst du **Erneut testen** wählen. Die Speicherprobe nutzt eine eigene temporäre Datenbank.

Mit Node.js und Playwright lässt sich der Dialog in Chromium und WebKit über `node tests/browser-check.cjs` prüfen.

## Lokal öffnen

Die Datei `index.html` herunterladen und direkt in einem aktuellen Browser öffnen. Für den Start wird kein Server benötigt. Die Browserdaten hängen vom Profil und vom Speicherort ab. Dateistart und Website können getrennte Bestände haben. Vor einem Browserwechsel wichtige Daten separat sichern.

## Zusammenarbeit

Lokale Tabs und WebRTC sind getrennte Übertragungswege. Für WebRTC werden Verbindungsdaten manuell mit der Gegenstelle ausgetauscht. Je nach Netz sind ICE-Dienste erforderlich. Inhalte von Freigabelinks und Verbindungsdaten nur an die vorgesehenen Personen weitergeben. Das gemeinsame Website-Hosting bietet keine Isolation nach Unterverzeichnis.

## WebMCP nutzen

Wähle oben **WebMCP**. Dort siehst du, ob dein Browser die Werkzeuge dieser App registriert hat. WebMCP ist eine experimentelle Schnittstelle für KI-Assistenten. Die App funktioniert auch ohne sie.

1. Öffne diese Seite in einem Browser mit WebMCP und nutze einen kompatiblen Assistenten für den aktuellen Tab.
2. Wähle **Beispiel kopieren**, schließe die Hilfe und füge den Text beim Assistenten ein. Je nach Anbieter können Anfragen und Ergebnisse verarbeitet werden.
3. Falls **Hier testen** angezeigt wird, kannst du die Leseabfrage direkt im Browser ohne KI-Assistenten ausführen. Die Schaltfläche ruft nur das registrierte Werkzeug dieser Seite auf.

- **Geschäfte und Kontakte zählen** (`get_pipeline_forecast`) – „Wie viele Geschäfte und Kontakte sind im CRM erfasst?“ Das Werkzeug zählt alle Geschäfte und Kontakte. Es gibt weder Namen noch Beträge zurück.

[WebMCP in Chrome testen](https://developer.chrome.com/docs/ai/webmcp?hl=de#local_webmcp) · [WebMCP-Spezifikation](https://webmachinelearning.github.io/webmcp/)

Mit Node.js und Playwright prüft `node tests/webmcp-help.cjs` die Hilfe in Chromium und WebKit. Der Test simuliert die WebMCP-Schnittstellen und die Zwischenablage.

## Prüfung und Lizenz

Siehe [lokale Tests](docs/TESTS.md) und [Lizenz](LICENSE).
