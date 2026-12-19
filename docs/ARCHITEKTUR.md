# Technische Architektur – Local-First CRM & Vertriebs-Pipeline

- **Persistenz:** `IndexedDB` (`crm-pipeline-desk-db`) + `localStorage`-Fallback.
- **Drag & Drop:** Natives HTML5 Drag-and-Drop-API (`draggable="true"`, `dragstart`, `dragover`, `drop`) ohne Drittbibliothek.
- **vCard-Unterstützung:** Eigener Parser/Serialisierer für `BEGIN:VCARD` (`FN`, `ORG`, `TITLE`, `EMAIL`, `TEL`, `NOTE`).
- **Kollaboration:** `BroadcastChannel('crm-pipeline-desk-sync')`, natives WebRTC DataChannel P2P, URL-Hash-Gzip-Snapshot (`CompressionStream`) und UUID-basierter JSON-Merge für Kontakte, Deals und Aktivitäten.
