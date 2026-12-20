# Technische Architektur – Local-First CRM & Vertriebs-Pipeline

- **Persistenz:** `IndexedDB` (`crm-pipeline-desk-db`) + `localStorage`-Fallback.
- **Drag & Drop:** Natives HTML5 Drag-and-Drop-API (`draggable="true"`, `dragstart`, `dragover`, `drop`) ohne Drittbibliothek.
- **vCard-Unterstützung:** Eigener Parser/Serialisierer für `BEGIN:VCARD` (`FN`, `ORG`, `TITLE`, `EMAIL`, `TEL`, `NOTE`).
- **Kollaboration:** `BroadcastChannel('crm-pipeline-desk-sync')`, natives WebRTC DataChannel P2P, URL-Hash-Gzip-Snapshot (`CompressionStream`) und UUID-basierter JSON-Merge für Kontakte, Deals und Aktivitäten.

## Unterbrechung während des Speicherns

Noch vor der asynchronen Übergabe speichert `pendingEdit` die letzte angenommene Änderung samt Ausgangsstand in einem eigenen Eintrag von `localStorage`. Jeder Tab verwendet eine zufällige Kennung unter `crm-pipeline-desk:pending:v1:`. Eine neuere Änderung ersetzt in demselben Tab die vorherige. Nach erfolgreicher Übergabe wird nur die zugehörige Zwischenkopie entfernt. Eine gesperrte oder volle Ablage führt zu einem sichtbaren Hinweis. Die Kopie ist wie die regulären Anwendungsdaten im vertrauenswürdigen Browserprofil lesbar.

Beim Start berücksichtigt die App nur verwaiste Einträge. Sie prüft den Besitz per Web Lock oder verwendet ohne diese API einen Zeitabstand von 30 Sekunden. Bereits vorhandene identische Daten brauchen keine erneute Übernahme. Für die automatische Wiederherstellung müssen geladener Stand, Ausgangsstand und aktuelle Daten innerhalb der IndexedDB-Schreibtransaktion übereinstimmen. Sonst bleibt der gespeicherte Stand bestehen und die Zwischenkopie kann als JSON gesichert werden. Die App verspricht keine Wiederherstellung vor dem Auslösen der Speicherlogik, bei Speichermangel oder nach Löschen der Website-Daten.
