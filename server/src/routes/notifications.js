import { Router } from 'express';
import { db } from '../db.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const unreadOnly = req.query.unreadOnly === 'true';
    const whereSql = unreadOnly ? 'WHERE is_read = FALSE' : '';

    const rows = await db.all(`
      SELECT * FROM notifications
      ${whereSql}
      ORDER BY is_read ASC, id DESC
    `);

    const notifications = rows.map((n) => ({
      ...n,
      id: Number(n.id),
      tender_id: n.tender_id ? Number(n.tender_id) : null,
      is_read: Boolean(n.is_read),
    }));

    const unreadRow = await db.get('SELECT COUNT(*) AS count FROM notifications WHERE is_read = FALSE');
    res.json({ unreadCount: Number(unreadRow?.count || 0), notifications });
  } catch (err) {
    next(err);
  }
});

router.post('/ram-sir', async (req, res, next) => {
  try {
    const { tender_id, enquiry_id, title, message, severity } = req.body;
    if (!title?.trim() || !message?.trim()) {
      return res.status(400).json({ error: 'Alert title and message are required' });
    }

    const validSeverity = ['info', 'warning', 'urgent'].includes(severity) ? severity : 'warning';
    const id = await db.insert(
      `
      INSERT INTO notifications (tender_id, enquiry_id, recipient, title, message, severity)
      VALUES (?, ?, 'Ram Sir', ?, ?, ?)
      `,
      [
        tender_id ? Number(tender_id) : null,
        enquiry_id?.trim() || null,
        title.trim(),
        message.trim(),
        validSeverity,
      ]
    );

    const created = await db.get('SELECT * FROM notifications WHERE id = ?', [id]);
    res.status(201).json({
      ...created,
      id: Number(created.id),
      tender_id: created.tender_id ? Number(created.tender_id) : null,
      is_read: Boolean(created.is_read),
    });
  } catch (err) {
    next(err);
  }
});

router.patch('/read-all', async (req, res, next) => {
  try {
    await db.run('UPDATE notifications SET is_read = TRUE WHERE is_read = FALSE');
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/read', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existing = await db.get('SELECT id FROM notifications WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({ error: 'Notification not found' });
    }

    await db.run('UPDATE notifications SET is_read = TRUE WHERE id = ?', [id]);
    res.json({ ok: true, id });
  } catch (err) {
    next(err);
  }
});

export default router;
