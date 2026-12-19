# Produkt-Spezifikation (Spec) – Local-First CRM & Vertriebs-Pipeline

## 1. Ansichten
1. **Deal-Pipeline (`pipeline`):** Drag-&-Drop-Spalten (*Lead*, *Qualifiziert*, *Angebot*, *Verhandlung*, *Gewonnen*, *Verloren*), gewichtete Prognose, Deal-Anlage/-Bearbeitung.
2. **Kontakte & Unternehmen (`contacts`):** Volltextsuche, Tag-Filter, Kontakt-Formular, vCard-Import/-Export.
3. **Aktivitäten & Follow-ups (`activities`):** Chronologische Aufgaben- und Kontakt-Timeline mit Überfälligkeits-Kennzeichnung.
4. **Vertriebs-Dashboard (`dashboard`):** Win-Rate, Pipeline-Kennzahlen und interaktives SVG-Funnel-Diagramm.

## 2. Datenmodell (schemaVersion: 1)
Enthält `contacts[]`, `deals[]` und `activities[]` mit stabilen UUIDs und `updatedAt`-Zeitstempeln für zerstörungsfreies Team-Merging.
