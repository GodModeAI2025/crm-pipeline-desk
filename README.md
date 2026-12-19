# Local-First CRM & Vertriebs-Pipeline (crm-pipeline-desk)

Ein vollständig lokal im Browser lauffähiges B2B-CRM mit Drag-&-Drop-Deal-Pipeline, gewichteter Umsatzprognose, durchsuchbarem Kontakt- und Firmenverzeichnis, Aktivitäten-/Follow-up-Timeline, Vertriebs-Dashboard sowie vCard-/CSV-/JSON-Austausch und serverlosem Team-Sync.

## In einer Minute ausprobieren

1. Öffnen Sie `index.html` direkt per Doppelklick im Browser.
2. Ziehen Sie Deals in der **Deal-Pipeline** per Drag & Drop zwischen den Phasen (*Lead* → *Qualifiziert* → *Angebot* → *Verhandlung* → *Gewonnen* / *Verloren*) und beobachten Sie die Live-Neuberechnung der gewichteten Umsatzprognose.
3. Durchsuchen Sie **Kontakte & Unternehmen**, planen Sie **Aktivitäten & Follow-ups** oder prüfen Sie Funnel und Win-Rate im **Vertriebs-Dashboard**.

## Funktionsumfang

- **Deal-Pipeline (Drag & Drop):** 6 Vertriebsphasen mit phasenspezifischer Abschlusswahrscheinlichkeit, automatischer gewichteter Umsatzprognose, Deal-Dialogen und Schnell-Filter.
- **Kontakte & Unternehmen:** Durchsuchbares Verzeichnis mit Tags, Rollen, Kontaktdaten, Notizen und Verknüpfung zu Deals.
- **Aktivitäten & Follow-ups:** Timeline für Anrufe, E-Mails, Meetings und Aufgaben inkl. Fälligkeits-Erinnerung und Erledigt-Status.
- **Vertriebs-Dashboard:** KPI-Karten (Gewichtete Prognose, Win-Rate %, Ø Deal-Wert, offene Follow-ups) sowie dynamisches SVG-Funnel-Diagramm.
- **Import & Export:** CSV-Export (Deals & Kontakte), **vCard (.vcf) Import & Export**, JSON-Vollbackup und druckoptimierte Ansicht (`@media print`).
- **4-Schichten-Team-Sync:** `BroadcastChannel`, natives WebRTC DataChannel P2P (Copy/Paste-SDP + STUN/TURN), URL-Hash-Gzip-Snapshot und zerstörungsfreier JSON-Merge.

## Abgedeckte Top-100-Business-Kategorien

- **CRM & Vertrieb (#42, #43, #44, #45):** Local-First CRM, Kontakt- & Firmenverwaltung, visuelle Deal-Pipeline mit Phasen-Wahrscheinlichkeit, Umsatzprognose, Aktivitäts-Log und vCard/CSV-Austausch.

## Datenschutz & Lizenz

- **100 % Local-First:** Persistenz in `IndexedDB` (mit `localStorage`-Fallback), keine externen CDNs, kein Tracking.
- **Lizenz:** MIT-Lizenz (siehe `LICENSE`).
