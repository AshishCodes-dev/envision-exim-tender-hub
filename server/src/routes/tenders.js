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

async function attachStates(rows) {
  if (!rows.length) return [];
  const stateRows = await db.all(
    'SELECT tender_id, state_name FROM tender_states ORDER BY state_name ASC'
  );

  const statesByTender = new Map();
  for (const row of stateRows) {
    const key = Number(row.tender_id);
    if (!statesByTender.has(key)) {
      statesByTender.set(key, []);
    }
    statesByTender.get(key).push(row.state_name);
  }

  return rows.map((row) => ({
    ...row,
    id: Number(row.id),
    employee_id: Number(row.employee_id),
    estimated_value: Number(row.estimated_value) || 0,
    notify_ram_sir: Boolean(row.notify_ram_sir),
    states: statesByTender.get(Number(row.id)) || [],
  }));
}

async function getTenderByIdOrCode(idOrCode) {
  const isNumeric = /^\d+$/.test(String(idOrCode));
  const condition = isNumeric ? 't.id = ?' : 't.enquiry_id = ?';
  const row = await db.get(
    `
    SELECT t.*, e.name AS employee_name, e.emp_code, e.role AS employee_role
    FROM tenders t
    JOIN employees e ON e.id = t.employee_id
    WHERE ${condition}
    `,
    [isNumeric ? Number(idOrCode) : String(idOrCode)]
  );

  if (!row) return null;
  const enriched = await attachStates([row]);
  return enriched[0];
}

function normalizeStates(statesInput) {
  if (!Array.isArray(statesInput)) return [];
  return [...new Set(statesInput.map((s) => String(s).trim()).filter(Boolean))];
}

async function validateTenderBody(body) {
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

  const emp = await db.get('SELECT id FROM employees WHERE id = ?', [Number(body.employee_id)]);
  if (!emp) {
    return 'Assigned employee not found';
  }
  return null;
}

router.get('/meta', async (req, res, next) => {
  try {
    const activeStates = (
      await db.all('SELECT DISTINCT state_name FROM tender_states ORDER BY state_name ASC')
    ).map((r) => r.state_name);

    res.json({
      nextEnquiryId: await generateNextEnquiryId(),
      statuses: VALID_STATUSES,
      priorities: VALID_PRIORITIES,
      serviceModes: VALID_MODES,
      activeStates,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const { q, states, employeeId, status, priority, serviceMode, dateFrom, dateTo, sortBy, sortDir } =
      req.query;

    const where = [];
    const params = [];

    if (q && String(q).trim()) {
      const term = `%${String(q).trim()}%`;
      where.push(
        `(LOWER(t.enquiry_id) LIKE LOWER(?) OR LOWER(t.title) LIKE LOWER(?) OR LOWER(t.client_name) LIKE LOWER(?) OR LOWER(t.origin_location) LIKE LOWER(?) OR LOWER(t.destination_location) LIKE LOWER(?) OR LOWER(COALESCE(t.remarks, '')) LIKE LOWER(?) OR LOWER(e.name) LIKE LOWER(?) OR EXISTS (SELECT 1 FROM tender_states ts_q WHERE ts_q.tender_id = t.id AND LOWER(ts_q.state_name) LIKE LOWER(?)))`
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

    const rows = await db.all(
      `
      SELECT t.*, e.name AS employee_name, e.emp_code, e.role AS employee_role
      FROM tenders t
      JOIN employees e ON e.id = t.employee_id
      ${whereSql}
      ORDER BY ${orderCol} ${orderDir}, t.id DESC
      `,
      params
    );

    res.json({
      total: rows.length,
      tenders: await attachStates(rows),
    });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const tender = await getTenderByIdOrCode(req.params.id);
    if (!tender) {
      return res.status(404).json({ error: 'Tender enquiry not found' });
    }
    res.json(tender);
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const validationError = await validateTenderBody(req.body);
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    const states = normalizeStates(req.body.states);
    const status = req.body.status || 'Pending';
    const priority = req.body.priority || 'Medium';
    const notifyRamSir = Boolean(req.body.notify_ram_sir);
    const enquiryDate = req.body.enquiry_date || new Date().toISOString().slice(0, 10);
    const estimatedValue = Number(req.body.estimated_value) || 0;

    const createdId = await db.transaction(async (tx) => {
      const enquiryId = await generateNextEnquiryId(new Date().getFullYear(), tx);
      const id = await tx.insert(
        `
        INSERT INTO tenders (
          enquiry_id, title, client_name, contact_person, contact_phone,
          service_mode, origin_location, destination_location, employee_id,
          status, priority, estimated_value, enquiry_date, closing_date,
          follow_up_date, remarks, notify_ram_sir
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `,
        [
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
          notifyRamSir,
        ]
      );

      for (const st of states) {
        await tx.run('INSERT INTO tender_states (tender_id, state_name) VALUES (?, ?)', [id, st]);
      }

      if (notifyRamSir || priority === 'Urgent' || status === 'Follow-up Required') {
        const severity = priority === 'Urgent' ? 'urgent' : 'warning';
        await tx.run(
          `INSERT INTO notifications (tender_id, enquiry_id, recipient, title, message, severity)
           VALUES (?, ?, 'Ram Sir', ?, ?, ?)`,
          [
            id,
            enquiryId,
            `New ${priority} Enquiry: ${req.body.client_name.trim()}`,
            `${enquiryId} (${states.join(', ')}) - ${req.body.title.trim()}`,
            severity,
          ]
        );
      }

      return id;
    });

    res.status(201).json(await getTenderByIdOrCode(createdId));
  } catch (err) {
    next(err);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const existing = await getTenderByIdOrCode(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: 'Tender enquiry not found' });
    }

    const validationError = await validateTenderBody(req.body);
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    const states = normalizeStates(req.body.states);
    const status = req.body.status || existing.status;
    const priority = req.body.priority || existing.priority;
    const notifyRamSir = Boolean(req.body.notify_ram_sir);
    const nowIso = new Date().toISOString();

    await db.transaction(async (tx) => {
      await tx.run(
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
        `,
        [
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
          existing.id,
        ]
      );

      await tx.run('DELETE FROM tender_states WHERE tender_id = ?', [existing.id]);
      for (const st of states) {
        await tx.run('INSERT INTO tender_states (tender_id, state_name) VALUES (?, ?)', [
          existing.id,
          st,
        ]);
      }

      if (status !== existing.status && (status === 'Follow-up Required' || status === 'Awarded')) {
        await tx.run(
          `INSERT INTO notifications (tender_id, enquiry_id, recipient, title, message, severity)
           VALUES (?, ?, 'Ram Sir', ?, ?, ?)`,
          [
            existing.id,
            existing.enquiry_id,
            `${status}: ${req.body.client_name.trim()}`,
            `${existing.enquiry_id} moved from ${existing.status} to ${status}`,
            status === 'Awarded' ? 'info' : 'warning',
          ]
        );
      }
    });

    res.json(await getTenderByIdOrCode(existing.id));
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/status', async (req, res, next) => {
  try {
    const existing = await getTenderByIdOrCode(req.params.id);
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

    await db.run(
      `
      UPDATE tenders
      SET status = ?, follow_up_date = ?, remarks = ?, cloud_synced_at = ?, updated_at = ?
      WHERE id = ?
      `,
      [nextStatus, nextFollowUp, nextRemarks, nowIso, nowIso, existing.id]
    );

    if (nextStatus !== existing.status && (nextStatus === 'Follow-up Required' || nextStatus === 'Awarded')) {
      await db.run(
        `INSERT INTO notifications (tender_id, enquiry_id, recipient, title, message, severity)
         VALUES (?, ?, 'Ram Sir', ?, ?, ?)`,
        [
          existing.id,
          existing.enquiry_id,
          `${nextStatus}: ${existing.client_name}`,
          `${existing.enquiry_id} updated to ${nextStatus}`,
          nextStatus === 'Awarded' ? 'info' : 'warning',
        ]
      );
    }

    res.json(await getTenderByIdOrCode(existing.id));
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const existing = await getTenderByIdOrCode(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: 'Tender enquiry not found' });
    }

    await db.run('DELETE FROM tenders WHERE id = ?', [existing.id]);
    res.json({ deleted: true, id: existing.id, enquiry_id: existing.enquiry_id });
  } catch (err) {
    next(err);
  }
});

export default router;
