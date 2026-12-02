import { Router } from 'express';
import { db } from '../db.js';

const router = Router();

router.get('/', (req, res) => {
  const employees = db
    .prepare(
      `
      SELECT
        e.*,
        COUNT(t.id) AS total_tenders,
        COALESCE(SUM(CASE WHEN t.status = 'Pending' THEN 1 ELSE 0 END), 0) AS pending_count,
        COALESCE(SUM(CASE WHEN t.status = 'Responded' THEN 1 ELSE 0 END), 0) AS responded_count,
        COALESCE(SUM(CASE WHEN t.status = 'Follow-up Required' THEN 1 ELSE 0 END), 0) AS follow_up_count,
        COALESCE(SUM(CASE WHEN t.status = 'Awarded' THEN 1 ELSE 0 END), 0) AS awarded_count,
        COALESCE(SUM(t.estimated_value), 0) AS pipeline_value
      FROM employees e
      LEFT JOIN tenders t ON t.employee_id = e.id
      GROUP BY e.id
      ORDER BY e.emp_code ASC
      `
    )
    .all();

  res.json({ employees });
});

router.post('/', (req, res) => {
  const { name, role, department, state_region, email, phone } = req.body;
  if (!name?.trim() || !role?.trim() || !state_region?.trim() || !email?.trim()) {
    return res.status(400).json({ error: 'Name, role, state_region, and email are required' });
  }

  const lastRow = db.prepare('SELECT emp_code FROM employees ORDER BY id DESC LIMIT 1').get();
  const nextNum = lastRow ? (Number.parseInt(lastRow.emp_code.split('-')[1], 10) || 100) + 1 : 101;
  const empCode = req.body.emp_code?.trim() || `EMP-${nextNum}`;

  try {
    const info = db
      .prepare(
        `
        INSERT INTO employees (emp_code, name, role, department, state_region, email, phone)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        `
      )
      .run(
        empCode,
        name.trim(),
        role.trim(),
        department?.trim() || 'Tender & EXIM',
        state_region.trim(),
        email.trim().toLowerCase(),
        phone?.trim() || ''
      );

    const created = db.prepare('SELECT * FROM employees WHERE id = ?').get(Number(info.lastInsertRowid));
    res.status(201).json(created);
  } catch (err) {
    if (String(err.message).includes('UNIQUE')) {
      return res.status(409).json({ error: 'Employee email or code already exists' });
    }
    throw err;
  }
});

router.delete('/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT id FROM employees WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Employee not found' });
  }

  const assigned = db.prepare('SELECT COUNT(*) AS count FROM tenders WHERE employee_id = ?').get(id);
  if (assigned.count > 0) {
    return res
      .status(409)
      .json({ error: `Cannot delete employee with ${assigned.count} assigned tender(s)` });
  }

  db.prepare('DELETE FROM employees WHERE id = ?').run(id);
  res.json({ deleted: true, id });
});

export default router;
