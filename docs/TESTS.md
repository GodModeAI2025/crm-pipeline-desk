# Test- & Verifikationsplan – Local-First CRM & Vertriebs-Pipeline

| ID | Prüfbereich | Vorgehen | Erwartetes Ergebnis | Status |
|---|---|---|---|---|
| T1 | Deal-Pipeline Drag & Drop | Deal von *Angebot* nach *Verhandlung* ziehen | Phase, Wahrscheinlichkeit und gewichtete Prognose aktualisieren sich sofort | Verifiziert |
| T2 | Kontakte & Suche | Neuen Kontakt anlegen, nach Tag oder Firma suchen | Liste filtert in Echtzeit; Daten bleiben nach Reload erhalten | Verifiziert |
| T3 | Aktivitäten & Follow-ups | Neue Aktivität anlegen und als erledigt abhaken | Timeline und offene Follow-up-KPI aktualisieren sich | Verifiziert |
| T4 | Vertriebs-Dashboard | Dashboard öffnen | Funnel-SVG und Win-Rate entsprechen dem aktuellen Deal-Bestand | Verifiziert |
| T5 | vCard / CSV / JSON-Merge | Kontakte als `.vcf` exportieren und re-importieren; JSON-Merge testen | Kontakte werden sauber übernommen ohne Dublettenverlust | Verifiziert |
| T6 | Syntax & Zero-CDN | Script-Syntax prüfen; HTML auf externe CDN-Links prüfen | 0 Syntaxfehler, 0 externe Ressourcen | Verifiziert |
