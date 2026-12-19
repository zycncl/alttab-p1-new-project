// SQLite bağlantısını açar ve tabloları ilk bağlantıda oluşturur.
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import Database from "better-sqlite3";

const CREATE_TABLES = `
  CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY,
    title TEXT NOT NULL,
    date TEXT NOT NULL,
    location TEXT NOT NULL,
    capacity INTEGER NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS registrations (
    id INTEGER PRIMARY KEY,
    event_id INTEGER NOT NULL REFERENCES events (id),
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    checked_in_at TEXT,
    created_at TEXT NOT NULL
  );
`;

let connection: Database.Database | undefined;

// Açık bağlantıyı döndürür; yoksa yeni bağlantı açar.
export function getDb(): Database.Database {
  if (!connection) {
    const path = process.env.DATABASE_PATH ?? "data/app.db";
    mkdirSync(dirname(path), { recursive: true });
    connection = new Database(path);
    connection.exec(CREATE_TABLES);
    addMissingColumns(connection);
  }
  return connection;
}

// CREATE TABLE IF NOT EXISTS var olan tabloya yeni kolon eklemez; eski
// veritabanı dosyalarındaki eksik kolonlar burada eklenir.
function addMissingColumns(db: Database.Database): void {
  const columns = db.prepare("PRAGMA table_info(events)").all() as {
    name: string;
  }[];
  if (!columns.some((column) => column.name === "description")) {
    db.exec(
      "ALTER TABLE events ADD COLUMN description TEXT NOT NULL DEFAULT ''",
    );
  }
}

export function closeDb(): void {
  connection?.close();
  connection = undefined;
}
