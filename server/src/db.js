import { DatabaseSync } from 'node:sqlite';
import pg from 'pg';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const { Pool } = pg;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const databaseUrl = process.env.DATABASE_URL?.trim();

export const isPostgres = Boolean(databaseUrl);

let sqliteDb = null;
let pgPool = null;

if (isPostgres) {
  pgPool = new Pool({
    connectionString: databaseUrl,
    ssl: { rejectUnauthorized: false },
  });
} else {
  const defaultDbPath = path.resolve(__dirname, '../data/tenders.db');
  const dbPath = process.env.DB_PATH
    ? path.resolve(__dirname, '..', process.env.DB_PATH)
    : defaultDbPath;
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  sqliteDb = new DatabaseSync(dbPath);
}

function toPgSql(sql) {
  let index = 0;
  return sql.replace(/\?/g, () => `$${++index}`);
}

function toSqliteParams(params) {
  return params.map((v) => (typeof v === 'boolean' ? (v ? 1 : 0) : v));
}

export const db = {
  async all(sql, params = []) {
    if (isPostgres) {
      const res = await pgPool.query(toPgSql(sql), params);
      return res.rows;
    }
    return sqliteDb.prepare(sql).all(...toSqliteParams(params));
  },

  async get(sql, params = []) {
    if (isPostgres) {
      const res = await pgPool.query(toPgSql(sql), params);
      return res.rows[0] || undefined;
    }
    return sqliteDb.prepare(sql).get(...toSqliteParams(params));
  },

  async run(sql, params = []) {
    if (isPostgres) {
      const res = await pgPool.query(toPgSql(sql), params);
      return { changes: res.rowCount || 0 };
    }
    const info = sqliteDb.prepare(sql).run(...toSqliteParams(params));
    return { changes: info.changes || 0, lastInsertRowid: Number(info.lastInsertRowid || 0) };
  },

  async insert(sql, params = []) {
    if (isPostgres) {
      const hasReturning = /\bRETURNING\b/i.test(sql);
      const pgSql = hasReturning ? toPgSql(sql) : `${toPgSql(sql)} RETURNING id`;
      const res = await pgPool.query(pgSql, params);
      return Number(res.rows[0]?.id || 0);
    }
    const info = sqliteDb.prepare(sql).run(...toSqliteParams(params));
    return Number(info.lastInsertRowid || 0);
  },

  async transaction(fn) {
    if (isPostgres) {
      const client = await pgPool.connect();
      try {
        await client.query('BEGIN');
        const tx = {
          all: async (sql, params = []) => (await client.query(toPgSql(sql), params)).rows,
          get: async (sql, params = []) => (await client.query(toPgSql(sql), params)).rows[0],
          run: async (sql, params = []) => {
            const res = await client.query(toPgSql(sql), params);
            return { changes: res.rowCount || 0 };
          },
          insert: async (sql, params = []) => {
            const pgSql = /\bRETURNING\b/i.test(sql) ? toPgSql(sql) : `${toPgSql(sql)} RETURNING id`;
            const res = await client.query(pgSql, params);
            return Number(res.rows[0]?.id || 0);
          },
        };
        const result = await fn(tx);
        await client.query('COMMIT');
        return result;
      } catch (err) {
        await client.query('ROLLBACK');
        throw err;
      } finally {
        client.release();
      }
    }

    sqliteDb.exec('BEGIN');
    try {
      const result = await fn(db);
      sqliteDb.exec('COMMIT');
      return result;
    } catch (err) {
      sqliteDb.exec('ROLLBACK');
      throw err;
    }
  },
};

export async function initDb() {
  if (isPostgres) {
    await pgPool.query(`
      CREATE TABLE IF NOT EXISTS employees (
        id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        emp_code TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        role TEXT NOT NULL,
        department TEXT NOT NULL DEFAULT 'Tender & EXIM',
        state_region TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        phone TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS tenders (
        id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        enquiry_id TEXT NOT NULL UNIQUE,
        title TEXT NOT NULL,
        client_name TEXT NOT NULL,
        contact_person TEXT,
        contact_phone TEXT,
        service_mode TEXT NOT NULL,
        origin_location TEXT NOT NULL,
        destination_location TEXT NOT NULL,
        employee_id BIGINT NOT NULL REFERENCES employees(id) ON DELETE RESTRICT,
        status TEXT NOT NULL DEFAULT 'Pending' CHECK (
          status IN ('Pending', 'Responded', 'Follow-up Required', 'Awarded', 'Closed')
        ),
        priority TEXT NOT NULL DEFAULT 'Medium' CHECK (
          priority IN ('Low', 'Medium', 'High', 'Urgent')
        ),
        estimated_value NUMERIC(14, 2) NOT NULL DEFAULT 0,
        enquiry_date TEXT NOT NULL,
        closing_date TEXT,
        follow_up_date TEXT,
        remarks TEXT,
        notify_ram_sir BOOLEAN NOT NULL DEFAULT FALSE,
        cloud_synced_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS tender_states (
        tender_id BIGINT NOT NULL REFERENCES tenders(id) ON DELETE CASCADE,
        state_name TEXT NOT NULL,
        PRIMARY KEY (tender_id, state_name)
      );

      CREATE TABLE IF NOT EXISTS notifications (
        id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        tender_id BIGINT REFERENCES tenders(id) ON DELETE CASCADE,
        enquiry_id TEXT,
        recipient TEXT NOT NULL DEFAULT 'Ram Sir',
        title TEXT NOT NULL,
        message TEXT NOT NULL,
        severity TEXT NOT NULL DEFAULT 'info' CHECK (
          severity IN ('info', 'warning', 'urgent')
        ),
        is_read BOOLEAN NOT NULL DEFAULT FALSE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_tenders_status ON tenders(status);
      CREATE INDEX IF NOT EXISTS idx_tenders_employee ON tenders(employee_id);
      CREATE INDEX IF NOT EXISTS idx_tenders_closing ON tenders(closing_date);
      CREATE INDEX IF NOT EXISTS idx_tender_states_state ON tender_states(state_name);
      CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(is_read);

      GRANT USAGE ON SCHEMA public TO anon, authenticated;
      GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE employees, tenders, tender_states, notifications TO anon, authenticated;
      GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
    `);
    return;
  }

  sqliteDb.exec(`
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
      notify_ram_sir BOOLEAN NOT NULL DEFAULT FALSE,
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
      is_read BOOLEAN NOT NULL DEFAULT FALSE,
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
export async function generateNextEnquiryId(year = new Date().getFullYear(), runner = db) {
  const prefix = `EE-${year}-`;
  const row = await runner.get(
    'SELECT enquiry_id FROM tenders WHERE enquiry_id LIKE ? ORDER BY CAST(SUBSTR(enquiry_id, 9) AS INTEGER) DESC LIMIT 1',
    [`${prefix}%`]
  );

  if (!row) {
    return `${prefix}0001`;
  }

  const parts = row.enquiry_id.split('-');
  const lastSeq = Number.parseInt(parts[2], 10) || 0;
  const nextSeq = String(lastSeq + 1).padStart(4, '0');
  return `${prefix}${nextSeq}`;
}
