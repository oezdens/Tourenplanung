# WasteRoute - Schnellstart-Anleitung

## 🚀 Erste Schritte

### 1. Supabase einrichten

1. Gehen Sie zu [supabase.com](https://supabase.com) und erstellen Sie ein kostenloses Konto
2. Erstellen Sie ein neues Projekt
3. Gehen Sie zu **Settings** → **API**
4. Kopieren Sie:
   - **Project URL** (VITE_SUPABASE_URL)
   - **anon public** Key (VITE_SUPABASE_ANON_KEY)

### 2. Umgebungsvariablen konfigurieren

Erstellen Sie eine `.env` Datei im Projektverzeichnis:

```env
VITE_SUPABASE_URL=https://xxxxxxxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 3. Datenbank-Schema erstellen

1. Gehen Sie in Supabase zu **SQL Editor**
2. Klicken Sie auf **New Query**
3. Kopieren Sie den Inhalt von `supabase-schema.sql`
4. Führen Sie das SQL aus

### 4. Anwendung starten

```bash
npm install
npm run dev
```

Die Anwendung läuft unter: `http://localhost:5173`

## 📚 Workflow

### Schritt 1: Abfuhrtermine importieren

1. Navigieren Sie zu **Import**
2. Wählen Sie **Stadt**: z.B. "Bad Friedrichshall"
3. Wählen Sie **Gemeinde**: z.B. "Duttenberg"
4. Laden Sie die CSV-Datei hoch (z.B. `allestrassenbadfriedrichshall.csv`)
5. Klicken Sie auf **Importieren**

### Schritt 2: Kunden anlegen

1. Navigieren Sie zu **Kunden**
2. Klicken Sie auf **Neuen Kunden hinzufügen**
3. Füllen Sie die Daten aus:
   - Name: z.B. "Max Mustermann"
   - Straße: z.B. "Hauptstraße 1"
   - PLZ: z.B. "74177"
   - Stadt: "Bad Friedrichshall"
   - Gemeinde: "Duttenberg"
   - Mülltonnen: Wählen Sie z.B. "Restmüll", "Papiertonne", "Bioabfall"
4. Klicken Sie auf **Erstellen**

### Schritt 3: Tour erstellen

1. Navigieren Sie zum **Kalender**
2. Wählen Sie ein Datum mit grünem Punkt (= Abfuhrtermine vorhanden)
3. Rechts werden automatisch die Kunden angezeigt, die an diesem Tag Abholung haben
4. Wählen Sie die Kunden aus, die Sie in die Tour aufnehmen möchten
5. Klicken Sie auf **Tour erstellen (X)**

### Schritt 4: Tour als PDF exportieren

1. Navigieren Sie zu **Touren**
2. Klicken Sie auf eine Tour in der Liste
3. Es öffnet sich ein Seitenpanel mit Tour-Details
4. Klicken Sie auf **Als PDF exportieren**
5. Die PDF-Datei wird heruntergeladen

## 📋 CSV-Format

Die CSV-Datei sollte folgendes Format haben:

```csv
Papiertonne;Bioabfall;Restabfall
03.01.2025;07.01.2025;13.01.2025
30.01.2025;18.01.2025;24.01.2025
27.02.2025;30.01.2025;06.02.2025
```

- **Trennzeichen**: Semikolon (;)
- **Datumsformat**: DD.MM.YYYY
- **Erste Zeile**: Tonnen-Typen als Spaltenüberschriften
- **Weitere Zeilen**: Abfuhrtermine

## 🎨 Features im Detail

### Dashboard
- Übersicht über Kunden, Touren und anstehende Termine
- Zentrale Statistiken

### Kundenverwaltung
- Kunden anlegen, bearbeiten und löschen
- Mülltonnen-Zuordnung pro Kunde
- Stadt und Gemeinde-Zuordnung
- Suchfunktion

### Import
- CSV-Upload mit Drag & Drop
- Automatische Validierung der Daten
- Fehleranzeige bei ungültigen Daten
- Stadt/Gemeinde-Filter

### Kalender
- Monatliche Übersicht
- Farbliche Markierung von Abholterminen
- Datum-Auswahl zeigt betroffene Kunden
- Direktes Erstellen von Touren

### Touren
- Übersicht aller geplanten, laufenden und abgeschlossenen Touren
- Status-Anzeige
- Kunden-Details pro Tour
- PDF-Export mit Tourenplan

## 🔧 Anpassungen

### Städte und Gemeinden erweitern

Bearbeiten Sie `src/lib/constants.ts`:

```typescript
export const CITIES = [
  'Bad Friedrichshall',
  'Heilbronn',
  'Ihre Stadt',
] as const

export const MUNICIPALITIES: Record<string, string[]> = {
  'Bad Friedrichshall': ['Duttenberg', 'Hagenbach', ...],
  'Ihre Stadt': ['Ortsteil 1', 'Ortsteil 2', ...],
}
```

### Mülltonnen-Typen anpassen

Bearbeiten Sie `src/lib/constants.ts`:

```typescript
export const BIN_TYPES = {
  RESTMUELL: 'Restmüll',
  PAPIERTONNE: 'Papiertonne',
  BIOABFALL: 'Bioabfall',
  GELBER_SACK: 'Gelber Sack',
  IHR_TYP: 'Ihr Tonnen-Typ',
} as const
```

## 🐛 Fehlerbehebung

### "Cannot connect to Supabase"
- Überprüfen Sie die `.env` Datei
- Stellen Sie sicher, dass VITE_SUPABASE_URL und VITE_SUPABASE_ANON_KEY korrekt sind
- Starten Sie den Entwicklungsserver neu: `npm run dev`

### "No customers shown in calendar"
- Stellen Sie sicher, dass Kunden angelegt sind
- Überprüfen Sie, ob Stadt und Gemeinde übereinstimmen
- Prüfen Sie, ob Abfuhrtermine importiert wurden

### CSV-Import funktioniert nicht
- Überprüfen Sie das CSV-Format (Semikolon als Trennzeichen)
- Stellen Sie sicher, dass das Datumsformat DD.MM.YYYY ist
- Wählen Sie Stadt und Gemeinde vor dem Import aus

## 📞 Support

Bei weiteren Fragen konsultieren Sie die `README.md` oder die Inline-Dokumentation im Code.
