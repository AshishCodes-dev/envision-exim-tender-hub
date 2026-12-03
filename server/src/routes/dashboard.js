import { Router } from 'express';
import { db } from '../db.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const plusThreeDays = new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10);

    const counts = await db.get(
      `
      SELECT
        COUNT(*) AS total_enquiries,
        COALESCE(SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END), 0) AS pending_enquiries,
        COALESCE(SUM(CASE WHEN status = 'Responded' THEN 1 ELSE 0 END), 0) AS responded_enquiries,
        COALESCE(SUM(CASE WHEN status = 'Follow-up Required' THEN 1 ELSE 0 END), 0) AS follow_up_required,
        COALESCE(SUM(CASE WHEN status = 'Awarded' THEN 1 ELSE 0 END), 0) AS awarded_enquiries,
        COALESCE(SUM(CASE WHEN status = 'Closed' THEN 1 ELSE 0 END), 0) AS closed_enquiries,
        COALESCE(SUM(estimated_value), 0) AS total_pipeline_value,
        COALESCE(SUM(CASE WHEN status = 'Awarded' THEN estimated_value ELSE 0 END), 0) AS awarded_value,
        COALESCE(SUM(CASE WHEN closing_date IS NOT NULL AND closing_date <= ? AND status NOT IN ('Awarded', 'Closed') THEN 1 ELSE 0 END), 0) AS closing_soon_count
      FROM tenders
      `,
      [plusThreeDays]
    );

    const total = Number(counts?.total_enquiries || 0);
    const awarded = Number(counts?.awarded_enquiries || 0);
    const winRate = total > 0 ? Math.round((awarded / total) * 100) : 0;

    const rawStates = await db.all(`
      SELECT
        ts.state_name AS state,
        COUNT(*) AS total,
        COALESCE(SUM(CASE WHEN t.status = 'Pending' THEN 1 ELSE 0 END), 0) AS pending,
        COALESCE(SUM(CASE WHEN t.status = 'Responded' THEN 1 ELSE 0 END), 0) AS responded,
        COALESCE(SUM(CASE WHEN t.status = 'Follow-up Required' THEN 1 ELSE 0 END), 0) AS follow_up,
        COALESCE(SUM(CASE WHEN t.status = 'Awarded' THEN 1 ELSE 0 END), 0) AS awarded,
        COALESCE(SUM(t.estimated_value), 0) AS pipeline_value
      FROM tender_states ts
      JOIN tenders t ON t.id = ts.tender_id
      GROUP BY ts.state_name
      ORDER BY total DESC, pipeline_value DESC
    `);

    const stateBreakdown = rawStates.map((r) => ({
      state: r.state,
      total: Number(r.total),
      pending: Number(r.pending),
      responded: Number(r.responded),
      followUp: Number(r.follow_up),
      awarded: Number(r.awarded),
      pipelineValue: Number(r.pipeline_value),
    }));

    const rawEmployees = await db.all(`
      SELECT
        e.id,
        e.emp_code,
        e.name,
        e.role,
        e.state_region,
        COUNT(t.id) AS total,
        COALESCE(SUM(CASE WHEN t.status = 'Pending' THEN 1 ELSE 0 END), 0) AS pending,
        COALESCE(SUM(CASE WHEN t.status = 'Responded' THEN 1 ELSE 0 END), 0) AS responded,
        COALESCE(SUM(CASE WHEN t.status = 'Follow-up Required' THEN 1 ELSE 0 END), 0) AS follow_up,
        COALESCE(SUM(CASE WHEN t.status = 'Awarded' THEN 1 ELSE 0 END), 0) AS awarded,
        COALESCE(SUM(t.estimated_value), 0) AS pipeline_value
      FROM employees e
      LEFT JOIN tenders t ON t.employee_id = e.id
      GROUP BY e.id, e.emp_code, e.name, e.role, e.state_region
      ORDER BY total DESC, pipeline_value DESC
    `);

    const employeeBreakdown = rawEmployees.map((r) => ({
      id: Number(r.id),
      emp_code: r.emp_code,
      name: r.name,
      role: r.role,
      state_region: r.state_region,
      total: Number(r.total),
      pending: Number(r.pending),
      responded: Number(r.responded),
      followUp: Number(r.follow_up),
      awarded: Number(r.awarded),
      pipelineValue: Number(r.pipeline_value),
    }));

    const rawModes = await db.all(`
      SELECT
        service_mode AS mode,
        COUNT(*) AS total,
        COALESCE(SUM(estimated_value), 0) AS pipeline_value
      FROM tenders
      GROUP BY service_mode
      ORDER BY total DESC
    `);

    const modeBreakdown = rawModes.map((r) => ({
      mode: r.mode,
      total: Number(r.total),
      pipelineValue: Number(r.pipeline_value),
    }));

    const unreadRow = await db.get('SELECT COUNT(*) AS count FROM notifications WHERE is_read = FALSE');
    const largestRow = await db.get(
      'SELECT enquiry_id, client_name, estimated_value, status FROM tenders ORDER BY estimated_value DESC LIMIT 1'
    );

    res.json({
      summary: {
        totalEnquiries: total,
        pendingEnquiries: Number(counts?.pending_enquiries || 0),
        respondedEnquiries: Number(counts?.responded_enquiries || 0),
        followUpRequired: Number(counts?.follow_up_required || 0),
        awardedEnquiries: awarded,
        closedEnquiries: Number(counts?.closed_enquiries || 0),
        totalPipelineValue: Number(counts?.total_pipeline_value || 0),
        awardedValue: Number(counts?.awarded_value || 0),
        closingSoonCount: Number(counts?.closing_soon_count || 0),
        winRate,
        unreadAlerts: Number(unreadRow?.count || 0),
        largestDeal: largestRow
          ? { ...largestRow, estimated_value: Number(largestRow.estimated_value) || 0 }
          : null,
      },
      stateBreakdown,
      employeeBreakdown,
      modeBreakdown,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
