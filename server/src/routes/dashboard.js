import { Router } from 'express';
import { db } from '../db.js';

const router = Router();

router.get('/', (req, res) => {
  const counts = db
    .prepare(
      `
      SELECT
        COUNT(*) AS totalEnquiries,
        SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) AS pendingEnquiries,
        SUM(CASE WHEN status = 'Responded' THEN 1 ELSE 0 END) AS respondedEnquiries,
        SUM(CASE WHEN status = 'Follow-up Required' THEN 1 ELSE 0 END) AS followUpRequired,
        SUM(CASE WHEN status = 'Awarded' THEN 1 ELSE 0 END) AS awardedEnquiries,
        SUM(CASE WHEN status = 'Closed' THEN 1 ELSE 0 END) AS closedEnquiries,
        COALESCE(SUM(estimated_value), 0) AS totalPipelineValue,
        COALESCE(SUM(CASE WHEN status = 'Awarded' THEN estimated_value ELSE 0 END), 0) AS awardedValue,
        SUM(CASE WHEN closing_date IS NOT NULL AND date(closing_date) <= date('now', '+3 days') AND status NOT IN ('Awarded', 'Closed') THEN 1 ELSE 0 END) AS closingSoonCount
      FROM tenders
      `
    )
    .get();

  const total = counts.totalEnquiries || 0;
  const winRate = total > 0 ? Math.round(((counts.awardedEnquiries || 0) / total) * 100) : 0;

  const stateBreakdown = db
    .prepare(
      `
      SELECT
        ts.state_name AS state,
        COUNT(*) AS total,
        SUM(CASE WHEN t.status = 'Pending' THEN 1 ELSE 0 END) AS pending,
        SUM(CASE WHEN t.status = 'Responded' THEN 1 ELSE 0 END) AS responded,
        SUM(CASE WHEN t.status = 'Follow-up Required' THEN 1 ELSE 0 END) AS followUp,
        SUM(CASE WHEN t.status = 'Awarded' THEN 1 ELSE 0 END) AS awarded,
        COALESCE(SUM(t.estimated_value), 0) AS pipelineValue
      FROM tender_states ts
      JOIN tenders t ON t.id = ts.tender_id
      GROUP BY ts.state_name
      ORDER BY total DESC, pipelineValue DESC
      `
    )
    .all();

  const employeeBreakdown = db
    .prepare(
      `
      SELECT
        e.id,
        e.emp_code,
        e.name,
        e.role,
        e.state_region,
        COUNT(t.id) AS total,
        COALESCE(SUM(CASE WHEN t.status = 'Pending' THEN 1 ELSE 0 END), 0) AS pending,
        COALESCE(SUM(CASE WHEN t.status = 'Responded' THEN 1 ELSE 0 END), 0) AS responded,
        COALESCE(SUM(CASE WHEN t.status = 'Follow-up Required' THEN 1 ELSE 0 END), 0) AS followUp,
        COALESCE(SUM(CASE WHEN t.status = 'Awarded' THEN 1 ELSE 0 END), 0) AS awarded,
        COALESCE(SUM(t.estimated_value), 0) AS pipelineValue
      FROM employees e
      LEFT JOIN tenders t ON t.employee_id = e.id
      GROUP BY e.id
      ORDER BY total DESC, pipelineValue DESC
      `
    )
    .all();

  const modeBreakdown = db
    .prepare(
      `
      SELECT
        service_mode AS mode,
        COUNT(*) AS total,
        COALESCE(SUM(estimated_value), 0) AS pipelineValue
      FROM tenders
      GROUP BY service_mode
      ORDER BY total DESC
      `
    )
    .all();

  const unreadAlerts = db
    .prepare('SELECT COUNT(*) AS count FROM notifications WHERE is_read = 0')
    .get().count;

  const largestDeal = db
    .prepare(
      'SELECT enquiry_id, client_name, estimated_value, status FROM tenders ORDER BY estimated_value DESC LIMIT 1'
    )
    .get();

  res.json({
    summary: {
      totalEnquiries: counts.totalEnquiries || 0,
      pendingEnquiries: counts.pendingEnquiries || 0,
      respondedEnquiries: counts.respondedEnquiries || 0,
      followUpRequired: counts.followUpRequired || 0,
      awardedEnquiries: counts.awardedEnquiries || 0,
      closedEnquiries: counts.closedEnquiries || 0,
      totalPipelineValue: counts.totalPipelineValue || 0,
      awardedValue: counts.awardedValue || 0,
      closingSoonCount: counts.closingSoonCount || 0,
      winRate,
      unreadAlerts,
      largestDeal: largestDeal || null,
    },
    stateBreakdown,
    employeeBreakdown,
    modeBreakdown,
  });
});

export default router;
