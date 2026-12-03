import { Router } from 'express';
import { db } from '../db.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const rows = await db.all(`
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
    `);

    const employees = rows.map((e) => ({
      ...e,
      id: Number(e.id),
      total_tenders: Number(e.total_tenders),
      pending_count: Number(e.pending_count),
      responded_count: Number(e.responded_count),
      follow_up_count: Number(e.follow_up_count),
      awarded_count: Number(e.awarded_count),
      pipeline_value: Number(e.pipeline_value),
    }));

    res.json({ employees });
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { name, role, department, state_region, email, phone } = req.body;
    if (!name?.trim() || !role?.trim() || !state_region?.trim() || !email?.trim()) {
      return res.status(400).json({ error: 'Name, role, state_region, and email are required' });
    }

    const lastRow = await db.get('SELECT emp_code FROM employees ORDER BY id DESC LIMIT 1');
    const nextNum = lastRow ? (Number.parseInt(lastRow.emp_code.split('-')[1], 10) || 100) + 1 : 101;
    const empCode = req.body.emp_code?.trim() || `EMP-${nextNum}`;

    const id = await db.insert(
      `
      INSERT INTO employees (emp_code, name, role, department, state_region, email, phone)
      VALUES (?, ?, ?, ?, ?, ?, ?)
      `,
      [
        empCode,
        name.trim(),
        role.trim(),
        department?.trim() || 'Tender & EXIM',
        state_region.trim(),
        email.trim().toLowerCase(),
        phone?.trim() || '',
      ]
    );

    const created = await db.get('SELECT * FROM employees WHERE id = ?', [id]);
    res.status(201).json({ ...created, id: Number(created.id) });
  } catch (err) {
    if (String(err.message).toLowerCase().includes('unique')) {
      return res.status(409).json({ error: 'Employee email or code already exists' });
    }
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existing = await db.get('SELECT id FROM employees WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    const assigned = await db.get('SELECT COUNT(*) AS count FROM tenders WHERE employee_id = ?', [id]);
    const assignedCount = Number(assigned?.count || 0);
    if (assignedCount > 0) {
      return res
        .status(409)
        .json({ error: `Cannot delete employee with ${assignedCount} assigned tender(s)` });
    }

    await db.run('DELETE FROM employees WHERE id = ?', [id]);
    res.json({ deleted: true, id });
  } catch (err) {
    next(err);
  }
});

export default router;
