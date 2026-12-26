-- Der Anfang. Neue Felder und Tabellen kommen in eine neue Datei (002-..., 003-...).
-- Jede Datei läuft genau einmal, vorher legt die App eine Sicherung an.
CREATE TABLE customers (
  id TEXT PRIMARY KEY,              -- Kundennummer, z. B. K-1001
  name TEXT NOT NULL,
  city TEXT,
  kind TEXT,                        -- shop, workshop, online, club oder eigener Text
  contact TEXT,                     -- Ansprechperson beim Kunden
  email TEXT,
  phone TEXT,
  since TEXT,                       -- Tag der ersten Bestellung, JJJJ-MM-TT
  owner TEXT,                       -- wer den Kunden bei euch betreut
  note TEXT
);
CREATE TABLE campaigns (
  id TEXT PRIMARY KEY,
  platform TEXT NOT NULL,           -- google oder meta
  name TEXT NOT NULL
);
CREATE TABLE orders (
  id TEXT PRIMARY KEY,
  customer_id TEXT NOT NULL REFERENCES customers (id),
  date TEXT NOT NULL,               -- JJJJ-MM-TT
  net NUMERIC NOT NULL,             -- Euro netto
  product_group TEXT,
  channel TEXT,                     -- phone, mail, shop oder eigener Text
  campaign_id TEXT REFERENCES campaigns (id)  -- Anzeige, auf die der Kunde in den 30 Tagen davor geklickt hat
);
CREATE TABLE offers (
  id TEXT PRIMARY KEY,
  customer_id TEXT NOT NULL REFERENCES customers (id),
  title TEXT NOT NULL,
  net NUMERIC NOT NULL,             -- Euro netto
  stage TEXT NOT NULL DEFAULT 'draft' CHECK (stage IN ('draft', 'sent', 'followed', 'won', 'lost')),
  created TEXT NOT NULL,
  touched TEXT NOT NULL             -- letzte Mail oder letzter Anruf dazu
);
CREATE TABLE ad_months (
  campaign_id TEXT NOT NULL REFERENCES campaigns (id),
  month TEXT NOT NULL,              -- JJJJ-MM
  cost NUMERIC NOT NULL,
  claimed_orders INTEGER NOT NULL,  -- was Google Ads oder Meta melden
  claimed_net NUMERIC NOT NULL,
  PRIMARY KEY (campaign_id, month)
);
CREATE TABLE contacts (             -- Anrufe und Notizen, ohne Namen der Kollegen
  id INTEGER PRIMARY KEY,
  customer_id TEXT NOT NULL REFERENCES customers (id),
  date TEXT NOT NULL,
  text TEXT NOT NULL
);
CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT);
CREATE INDEX orders_customer ON orders (customer_id, date);
CREATE INDEX offers_customer ON offers (customer_id);
CREATE INDEX contacts_customer ON contacts (customer_id, date);
