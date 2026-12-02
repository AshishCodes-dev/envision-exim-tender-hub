import { Router } from 'express';
import { db, generateNextEnquiryId } from '../db.js';

const router = Router();

const VALID_STATUSES = ['Pending', 'Responded', 'Follow-up Required', 'Awarded', 'Closed'];
const VALID_PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];
const VALID_MODES = [
  'Sea Freight',
  'Air Freight',
  'Road / FTL',
  'Customs Clearance',
  'Warehousing & 3PL',
  'Multimodal',
];

const SORT_COLUMNS = {
  enquiry_date: 't.enquiry_date',
  closing_date: 't.closing_date',
  estimated_value: 't.estimated_value',
  updated_at: 't.updated_at',
  created_at: 't.created_at',
};

function attachStates(rows) {
  if (!rows.length) return [];
  const stateRows = db
    .prepare('SELECT tender_id, state_name FROM tender_states ORDER BY state_name ASC')
    .all();

  const statesByTender = new Map();
  for (const row of stateRows) {
    if (!statesByTender.has(row.tender_id)) {
      statesByTender.set(row.tender_id, []);
    }
    statesByTender.get(row.tender_id).push(row.state_name);
  }

  return rows.map((row) => ({
    ...row,
    notify_ram_sir: Boolean(row.notify_ram_sir),
    states: statesByTender.get(row.id) || [],
  }));
}

function getTenderByIdOrCode(idOrCode) {
  const isNumeric = /^\d+$/.test(String(idOrCode));
  const condition = isNumeric ? 't.id = ?' : 't.enquiry_id = ?';
  const row = db
    .prepare(
      `
      SELECT t.*, e.name AS employee_name, e.emp_code, e.role AS employee_role
      FROM tenders t
      JOIN employees e ON e.id = t.employee_id
      WHERE ${condition}
      `
    )
    .get(isNumeric ? Number(idOrCode) : String(idOrCode));

  if (!row) return null;
  return attachStates([row])[0];
}

function normalizeStates(statesInput) {
  if (!Array.isArray(statesInput)) return [];
  return [...new Set(statesInput.map((s) => String(s).trim()).filter(Boolean))];
}

function validateTenderBody(body) {
  const required = [
    'title',
    'client_name',
    'service_mode',
    'origin_location',
    'destination_location',
    'employee_id',
  ];
  for (const field of required) {
    if (!body[field] || String(body[field]).trim() === '') {
      return `Field '${field}' is required`;
    }
  }

  const states = normalizeStates(body.states);
  if (states.length === 0) {
    return 'At least one state must be selected';
  }
  if (body.status && !VALID_STATUSES.includes(body.status)) {
    return 'Invalid tender status';
  }
  if (body.priority && !VALID_PRIORITIES.includes(body.priority)) {
    return 'Invalid priority level';
  }
  if (!VALID_MODES.includes(body.service_mode)) {
    return 'Invalid service mode';
  }
  if (body.estimated_value !== undefined && Number(body.estimated_value) < 0) {
    return 'Estimated value cannot be negative';
  }

  const emp = db.prepare('SELECT id FROM employees WHERE id = ?').get(Number(body.employee_id));
  if (!emp) {
    return 'Assigned employee not found';
  }
  return null;
}

router.get('/meta', (req, res) => {
  const activeStates = db
    .prepare('SELECT DISTINCT state_name FROM tender_states ORDER BY state_name ASC')
    .all()
    .map((r) => r.state_name);

  res.json({
    nextEnquiryId: generateNextEnquiryId(),
    statuses: VALID_STATUSES,
    priorities: VALID_PRIORITIES,
    serviceModes: VALID_MODES,
    activeStates,
  });
});

router.get('/', (req, res) => {
  const { q, states, employeeId, status, priority, serviceMode, dateFrom, dateTo, sortBy, sortDir } =
    req.query;

  const where = [];
  const params = [];

  if (q && String(q).trim()) {
    const term = `%${String(q).trim()}%`;
    where.push(
      `(t.enquiry_id LIKE ? OR t.title LIKE ? OR t.client_name LIKE ? OR t.origin_location LIKE ? OR t.destination_location LIKE ? OR COALESCE(t.remarks, '') LIKE ? OR e.name LIKE ? OR EXISTS (SELECT 1 FROM tender_states ts_q WHERE ts_q.tender_id = t.id AND ts_q.state_name LIKE ?))`
    );
    params.push(term, term, term, term, term, term, term, term);
  }

  if (status && status !== 'All') {
    where.push('t.status = ?');
    params.push(status);
  }

  if (priority && priority !== 'All') {
    where.push('t.priority = ?');
    params.push(priority);
  }

  if (serviceMode && serviceMode !== 'All') {
    where.push('t.service_mode = ?');
    params.push(serviceMode);
  }

  if (employeeId && employeeId !== 'All') {
    where.push('t.employee_id = ?');
    params.push(Number(employeeId));
  }

  if (dateFrom) {
    where.push('t.enquiry_date >= ?');
    params.push(dateFrom);
  }

  if (dateTo) {
    where.push('t.enquiry_date <= ?');
    params.push(dateTo);
  }

  if (states && String(states).trim()) {
    const stateList = String(states)
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (stateList.length > 0) {
      const placeholders = stateList.map(() => '?').join(', ');
      where.push(
        `EXISTS (SELECT 1 FROM tender_states ts WHERE ts.tender_id = t.id AND ts.state_name IN (${placeholders}))`
      );
      params.push(...stateList);
    }
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const orderCol = SORT_COLUMNS[sortBy] || 't.updated_at';
  const orderDir = String(sortDir).toLowerCase() === 'asc' ? 'ASC' : 'DESC';

  const rows = db
    .prepare(
      `
      SELECT t.*, e.name AS employee_name, e.emp_code, e.role AS employee_role
      FROM tenders t
      JOIN employees e ON e.id = t.employee_id
      ${whereSql}
      ORDER BY ${orderCol} ${orderDir}, t.id DESC
      `
    )
    .all(...params);

  res.json({
    total: rows.length,
    tenders: attachStates(rows),
  });
});

router.get('/:id', (req, res) => {
  const tender = getTenderByIdOrCode(req.params.id);
  if (!tender) {
    return res.status(404).json({ error: 'Tender enquiry not found' });
  }
  res.json(tender);
});

router.post('/', (req, res) => {
  const validationError = validateTenderBody(req.body);
  if (validationError) {
    return res.status(400).json({ error: validationError });
  }

  const states = normalizeStates(req.body.states);
  const status = req.body.status || 'Pending';
  const priority = req.body.priority || 'Medium';
  const notifyRamSir = req.body.notify_ram_sir ? 1 : 0;
  const enquiryDate = req.body.enquiry_date || new Date().toISOString().slice(0, 10);
  const estimatedValue = Number(req.body.estimated_value) || 0;

  let createdId;
  let enquiryId;

  db.exec('BEGIN');
  try {
    enquiryId = generateNextEnquiryId();
    const result = db
      .prepare(
        `
        INSERT INTO tenders (
          enquiry_id, title, client_name, contact_person, contact_phone,
          service_mode, origin_location, destination_location, employee_id,
          status, priority, estimated_value, enquiry_date, closing_date,
          follow_up_date, remarks, notify_ram_sir
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `
      )
      .run(
        enquiryId,
        req.body.title.trim(),
        req.body.client_name.trim(),
        req.body.contact_person?.trim() || '',
        req.body.contact_phone?.trim() || '',
        req.body.service_mode,
        req.body.origin_location.trim(),
        req.body.destination_location.trim(),
        Number(req.body.employee_id),
        status,
        priority,
        estimatedValue,
        enquiryDate,
        req.body.closing_date || null,
        req.body.follow_up_date || null,
        req.body.remarks?.trim() || '',
        notifyRamSir
      );

    createdId = Number(result.lastInsertRowid);
    const insertState = db.prepare('INSERT INTO tender_states (tender_id, state_name) VALUES (?, ?)');
    for (const st of states) {
      insertState.run(createdId, st);
    }

    if (notifyRamSir || priority === 'Urgent' || status === 'Follow-up Required') {
      const severity = priority === 'Urgent' ? 'urgent' : 'warning';
      db.prepare(
        `INSERT INTO notifications (tender_id, enquiry_id, recipient, title, message, severity)
         VALUES (?, ?, 'Ram Sir', ?, ?, ?)`
      ).run(
        createdId,
        enquiryId,
        `New ${priority} Enquiry: ${req.body.client_name.trim()}`,
        `${enquiryId} (${states.join(', ')}) - ${req.body.title.trim()}`,
        severity
      );
    }

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  res.status(201).json(getTenderByIdOrCode(createdId));
});

router.put('/:id', (req, res) => {
  const existing = getTenderByIdOrCode(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: 'Tender enquiry not found' });
  }

  const validationError = validateTenderBody(req.body);
  if (validationError) {
    return res.status(400).json({ error: validationError });
  }

  const states = normalizeStates(req.body.states);
  const status = req.body.status || existing.status;
  const priority = req.body.priority || existing.priority;
  const notifyRamSir = req.body.notify_ram_sir ? 1 : 0;
  const nowIso = new Date().toISOString();

  db.exec('BEGIN');
  try {
    db.prepare(
      `
      UPDATE tenders SET
        title = ?,
        client_name = ?,
        contact_person = ?,
        contact_phone = ?,
        service_mode = ?,
        origin_location = ?,
        destination_location = ?,
        employee_id = ?,
        status = ?,
        priority = ?,
        estimated_value = ?,
        enquiry_date = ?,
        closing_date = ?,
        follow_up_date = ?,
        remarks = ?,
        notify_ram_sir = ?,
        cloud_synced_at = ?,
        updated_at = ?
      WHERE id = ?
      `
    ).run(
      req.body.title.trim(),
      req.body.client_name.trim(),
      req.body.contact_person?.trim() || '',
      req.body.contact_phone?.trim() || '',
      req.body.service_mode,
      req.body.origin_location.trim(),
      req.body.destination_location.trim(),
      Number(req.body.employee_id),
      status,
      priority,
      Number(req.body.estimated_value) || 0,
      req.body.enquiry_date || existing.enquiry_date,
      req.body.closing_date || null,
      req.body.follow_up_date || null,
      req.body.remarks?.trim() || '',
      notifyRamSir,
      nowIso,
      nowIso,
      existing.id
    );

    db.prepare('DELETE FROM tender_states WHERE tender_id = ?').run(existing.id);
    const insertState = db.prepare('INSERT INTO tender_states (tender_id, state_name) VALUES (?, ?)');
    for (const st of states) {
      insertState.run(existing.id, st);
    }

    if (status !== existing.status && (status === 'Follow-up Required' || status === 'Awarded')) {
      db.prepare(
        `INSERT INTO notifications (tender_id, enquiry_id, recipient, title, message, severity)
         VALUES (?, ?, 'Ram Sir', ?, ?, ?)`
      ).run(
        existing.id,
        existing.enquiry_id,
        `${status}: ${req.body.client_name.trim()}`,
        `${existing.enquiry_id} moved from ${existing.status} to ${status}`,
        status === 'Awarded' ? 'info' : 'warning'
      );
    }

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  res.json(getTenderByIdOrCode(existing.id));
});

router.patch('/:id/status', (req, res) => {
  const existing = getTenderByIdOrCode(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: 'Tender enquiry not found' });
  }

  const nextStatus = req.body.status || existing.status;
  if (!VALID_STATUSES.includes(nextStatus)) {
    return res.status(400).json({ error: 'Invalid status value' });
  }

  const nextFollowUp =
    req.body.follow_up_date !== undefined ? req.body.follow_up_date : existing.follow_up_date;
  const nextRemarks = req.body.remarks !== undefined ? req.body.remarks : existing.remarks;
  const nowIso = new Date().toISOString();

  db.prepare(
    `
    UPDATE tenders
    SET status = ?, follow_up_date = ?, remarks = ?, cloud_synced_at = ?, updated_at = ?
    WHERE id = ?
    `
  ).run(nextStatus, nextFollowUp, nextRemarks, nowIso, nowIso, existing.id);

  if (nextStatus !== existing.status && (nextStatus === 'Follow-up Required' || nextStatus === 'Awarded')) {
    db.prepare(
      `INSERT INTO notifications (tender_id, enquiry_id, recipient, title, message, severity)
       VALUES (?, ?, 'Ram Sir', ?, ?, ?)`
    ).run(
      existing.id,
      existing.enquiry_id,
      `${nextStatus}: ${existing.client_name}`,
      `${existing.enquiry_id} updated to ${nextStatus}`,
      nextStatus === 'Awarded' ? 'info' : 'warning'
    );
  }

  res.json(getTenderByIdOrCode(existing.id));
});

router.delete('/:id', (req, res) => {
  const existing = getTenderByIdOrCode(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: 'Tender enquiry not found' });
  }

  db.prepare('DELETE FROM tenders WHERE id = ?').run(existing.id);
  res.json({ deleted: true, id: existing.id, enquiry_id: existing.enquiry_id });
});

export default router;
