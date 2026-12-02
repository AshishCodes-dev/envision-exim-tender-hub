import { Router } from 'express';
import { db } from '../db.js';

const router = Router();

router.get('/', (req, res) => {
  const unreadOnly = req.query.unreadOnly === 'true';
  const whereSql = unreadOnly ? 'WHERE is_read = 0' : '';

  const notifications = db
    .prepare(
      `
      SELECT * FROM notifications
      ${whereSql}
      ORDER BY is_read ASC, id DESC
      `
    )
    .all()
    .map((n) => ({ ...n, is_read: Boolean(n.is_read) }));

  const unreadCount = db
    .prepare('SELECT COUNT(*) AS count FROM notifications WHERE is_read = 0')
    .get().count;

  res.json({ unreadCount, notifications });
});

router.post('/ram-sir', (req, res) => {
  const { tender_id, enquiry_id, title, message, severity } = req.body;
  if (!title?.trim() || !message?.trim()) {
    return res.status(400).json({ error: 'Alert title and message are required' });
  }

  const validSeverity = ['info', 'warning', 'urgent'].includes(severity) ? severity : 'warning';
  const info = db
    .prepare(
      `
      INSERT INTO notifications (tender_id, enquiry_id, recipient, title, message, severity)
      VALUES (?, ?, 'Ram Sir', ?, ?, ?)
      `
    )
    .run(
      tender_id ? Number(tender_id) : null,
      enquiry_id?.trim() || null,
      title.trim(),
      message.trim(),
      validSeverity
    );

  const created = db
    .prepare('SELECT * FROM notifications WHERE id = ?')
    .get(Number(info.lastInsertRowid));

  res.status(201).json({ ...created, is_read: Boolean(created.is_read) });
});

router.patch('/read-all', (req, res) => {
  db.prepare('UPDATE notifications SET is_read = 1 WHERE is_read = 0').run();
  res.json({ ok: true });
});

router.patch('/:id/read', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT id FROM notifications WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Notification not found' });
  }

  db.prepare('UPDATE notifications SET is_read = 1 WHERE id = ?').run(id);
  res.json({ ok: true, id });
});

export default router;
