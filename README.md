# WasteRoute - Mülltonnenverwaltung

Eine moderne React-Webanwendung zur Verwaltung von Mülltonnen-Abfuhrterminen für Gebäudeservice-Unternehmen.

## Features

- 📋 **Kundenverwaltung**: Verwalten Sie Ihre Kunden mit Zuordnung von Mülltonnen (Restmüll, Papiertonne, Bioabfall, etc.)
- 📅 **Kalender**: Übersichtliche Kalenderansicht aller Abfuhrtermine
- 📂 **CSV-Import**: Importieren Sie Abfuhrtermine per CSV-Datei mit Stadt- und Gemeindeauswahl
- 🗺️ **Tourenplanung**: Erstellen Sie intelligente Touren basierend auf Abfuhrterminen
- 🎯 **Routenoptimierung**: Automatische Berechnung der optimalen Route mit Entfernungen
  - Startpunkt: Dieselstraße 12, Heilbronn
  - Nearest-Neighbor-Algorithmus für kürzeste Route
  - Anzeige von Gesamtstrecke und geschätzter Fahrzeit
- 📄 **PDF-Export**: Exportieren Sie Tourenpläne als PDF mit allen Details

- Node.js (v18 oder höher)
- npm oder yarn
- Supabase-Account

## Installation

1. **Repository klonen**
   ```bash
   cd Tourenplan_Endversion
   ```

2. **Abhängigkeiten installieren**
   ```bash
   npm install
   ```

3. **Umgebungsvariablen konfigurieren**
   
   Erstellen Sie eine `.env` Datei im Projektverzeichnis:
   ```env
   VITE_SUPABASE_URL=ihre_supabase_url
   VITE_SUPABASE_ANON_KEY=ihr_supabase_anon_key
   ```

4. **Datenbank einrichten**
   
   Führen Sie das SQL-Schema in Ihrer Supabase-Datenbank aus (siehe `supabase-schema.sql`)

5. **Entwicklungsserver starten**
   ```bash
   npm run dev
   ```

   Die Anwendung ist jetzt unter `http://localhost:5173` verfügbar.

## Projekt-Struktur

```
src/
├── components/         # Wiederverwendbare Komponenten
│   ├── Layout.tsx
│   ├── Sidebar.tsx
│   └── CustomerModal.tsx
├── pages/             # Seiten-Komponenten
│   ├── Dashboard.tsx
│   ├── Customers.tsx
│   ├── Calendar.tsx
│   ├── Routes.tsx
│   └── ImportCSV.tsx
├── lib/               # Utilities und Konfiguration
│   ├── supabase.ts
│   └── constants.ts
├── App.tsx            # Hauptkomponente mit Routing
└── main.tsx           # Einstiegspunkt
```

## Verwendung

### Kunden verwalten

1. Navigieren Sie zu **Kunden**
2. Klicken Sie auf **Neuen Kunden hinzufügen**
3. Füllen Sie die Kundendetails aus
4. Wählen Sie die Mülltonnen-Typen aus
5. Speichern Sie den Kunden

### CSV-Termine importieren

1. Navigieren Sie zu **Import**
2. Wählen Sie **Stadt** und **Gemeinde** aus
3. Laden Sie eine CSV-Datei hoch (Format: siehe Vorlage)
4. Überprüfen Sie die Vorschau
5. Klicken Sie auf **Importieren**

**CSV-Format:**
```csv
Papiertonne;Bioabfall;Restabfall
03.01.2025;07.01.2025;13.01.2025
30.01.2025;18.01.2025;24.01.2025
```

### Tour erstellen

1. Navigieren Sie zum **Kalender**
2. Wählen Sie ein Datum mit Abfuhrterminen
3. Wählen Sie die Kunden für die Tour aus
4. Klicken Sie auf **Route optimieren** für optimale Reihenfolge
   - Zeigt Gesamtstrecke und Fahrzeit an
   - Berechnet optimale Reihenfolge ab Dieselstraße 12, Heilbronn
5. Klicken Sie auf **Tour erstellen**

### Tour als PDF exportieren

1. Navigieren Sie zu **Touren**
2. Klicken Sie auf eine Tour oder auf **PDF**
3. Die PDF-Datei wird automatisch heruntergeladen

## Technologie-Stack

- **Frontend**: React 18 + TypeScript
- **Styling**: Tailwind CSS
- **Routing**: React Router v6
- **Datenbank**: Supabase (PostgreSQL)
- **Icons**: Lucide React
- **PDF-Export**: jsPDF + jsPDF-AutoTable
- **CSV-Parsing**: PapaParse
- **Datum**: date-fns
- **Build-Tool**: Vite

## Entwicklung

### Build für Produktion

```bash
npm run build
```

Die Build-Dateien befinden sich im `dist/` Ordner.

### Vorschau der Production-Build

```bash
npm run preview
```

## Datenbank-Schema

Die Anwendung verwendet drei Haupttabellen:

- **customers**: Kundendaten mit Adressen und zugeordneten Mülltonnen
- **schedules**: Abfuhrtermine nach Stadt, Gemeinde und Tonnen-Typ
- **routes**: Geplante Touren mit Kunden-Zuordnungen

Siehe `supabase-schema.sql` für das vollständige Schema.

## Lizenz

Dieses Projekt ist für den internen Gebrauch bestimmt.

## Support

Bei Fragen oder Problemen wenden Sie sich bitte an den Entwickler.
