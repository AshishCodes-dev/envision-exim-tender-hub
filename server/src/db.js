import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const defaultDbPath = path.resolve(__dirname, '../data/tenders.db');
const dbPath = process.env.DB_PATH ? path.resolve(__dirname, '..', process.env.DB_PATH) : defaultDbPath;

fs.mkdirSync(path.dirname(dbPath), { recursive: true });

export const db = new DatabaseSync(dbPath);

export function initDb() {
  db.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS employees (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      emp_code TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      role TEXT NOT NULL,
      department TEXT NOT NULL DEFAULT 'Tender & EXIM',
      state_region TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS tenders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      enquiry_id TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      client_name TEXT NOT NULL,
      contact_person TEXT,
      contact_phone TEXT,
      service_mode TEXT NOT NULL,
      origin_location TEXT NOT NULL,
      destination_location TEXT NOT NULL,
      employee_id INTEGER NOT NULL REFERENCES employees(id) ON DELETE RESTRICT,
      status TEXT NOT NULL DEFAULT 'Pending' CHECK (
        status IN ('Pending', 'Responded', 'Follow-up Required', 'Awarded', 'Closed')
      ),
      priority TEXT NOT NULL DEFAULT 'Medium' CHECK (
        priority IN ('Low', 'Medium', 'High', 'Urgent')
      ),
      estimated_value REAL NOT NULL DEFAULT 0,
      enquiry_date TEXT NOT NULL,
      closing_date TEXT,
      follow_up_date TEXT,
      remarks TEXT,
      notify_ram_sir INTEGER NOT NULL DEFAULT 0,
      cloud_synced_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS tender_states (
      tender_id INTEGER NOT NULL REFERENCES tenders(id) ON DELETE CASCADE,
      state_name TEXT NOT NULL,
      PRIMARY KEY (tender_id, state_name)
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tender_id INTEGER REFERENCES tenders(id) ON DELETE CASCADE,
      enquiry_id TEXT,
      recipient TEXT NOT NULL DEFAULT 'Ram Sir',
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      severity TEXT NOT NULL DEFAULT 'info' CHECK (
        severity IN ('info', 'warning', 'urgent')
      ),
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE INDEX IF NOT EXISTS idx_tenders_status ON tenders(status);
    CREATE INDEX IF NOT EXISTS idx_tenders_employee ON tenders(employee_id);
    CREATE INDEX IF NOT EXISTS idx_tenders_closing ON tenders(closing_date);
    CREATE INDEX IF NOT EXISTS idx_tender_states_state ON tender_states(state_name);
    CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(is_read);
  `);
}

// Generates sequential unique IDs formatted as EE-YYYY-0001 for the active year.
export function generateNextEnquiryId(year = new Date().getFullYear()) {
  const prefix = `EE-${year}-`;
  const row = db
    .prepare(
      'SELECT enquiry_id FROM tenders WHERE enquiry_id LIKE ? ORDER BY CAST(SUBSTR(enquiry_id, 9) AS INTEGER) DESC LIMIT 1'
    )
    .get(`${prefix}%`);

  if (!row) {
    return `${prefix}0001`;
  }

  const parts = row.enquiry_id.split('-');
  const lastSeq = Number.parseInt(parts[2], 10) || 0;
  const nextSeq = String(lastSeq + 1).padStart(4, '0');
  return `${prefix}${nextSeq}`;
}
