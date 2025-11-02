-- WasteRoute Database Schema
-- Führen Sie dieses SQL in Ihrer Supabase-Datenbank aus

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Customers Table
CREATE TABLE IF NOT EXISTS customers (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    customer_number TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    street TEXT NOT NULL,
    city TEXT NOT NULL,
    municipality TEXT NOT NULL,
    postal_code TEXT NOT NULL,
    bins TEXT[] DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Schedules Table (Abfuhrtermine)
CREATE TABLE IF NOT EXISTS schedules (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    city TEXT NOT NULL,
    municipality TEXT NOT NULL,
    bin_type TEXT NOT NULL,
    collection_date DATE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Routes Table
CREATE TABLE IF NOT EXISTS routes (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name TEXT NOT NULL,
    date DATE NOT NULL,
    status TEXT DEFAULT 'Geplant',
    customers TEXT[] DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_customers_city ON customers(city);
CREATE INDEX IF NOT EXISTS idx_customers_municipality ON customers(municipality);
CREATE INDEX IF NOT EXISTS idx_schedules_date ON schedules(collection_date);
CREATE INDEX IF NOT EXISTS idx_schedules_city_municipality ON schedules(city, municipality);
CREATE INDEX IF NOT EXISTS idx_routes_date ON routes(date);

-- Enable Row Level Security (RLS)
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE routes ENABLE ROW LEVEL SECURITY;

-- Create policies (diese erlauben allen Zugriff - in Produktion anpassen!)
CREATE POLICY "Enable all access for customers" ON customers FOR ALL USING (true);
CREATE POLICY "Enable all access for schedules" ON schedules FOR ALL USING (true);
CREATE POLICY "Enable all access for routes" ON routes FOR ALL USING (true);

-- Optional: Beispieldaten einfügen
/*
INSERT INTO customers (customer_number, name, street, city, municipality, postal_code, bins) VALUES
('#0001', 'Max Mustermann', 'Musterstraße 1', 'Bad Friedrichshall', 'Duttenberg', '74177', ARRAY['Restmüll', 'Papiertonne', 'Bioabfall']),
('#0002', 'Erika Musterfrau', 'Beispielweg 22', 'Bad Friedrichshall', 'Hagenbach', '74177', ARRAY['Restmüll', 'Papiertonne']);
*/
