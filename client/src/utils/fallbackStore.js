const STORE_KEY = 'envision_exim_fallback_store_v1';

const SEED_EMPLOYEES = [
  { id: 1, emp_code: 'EMP-101', name: 'Ashish Pratap Singh', role: 'Tender Coordinator', department: 'EXIM Operations', state_region: 'Rajasthan', email: 'ashish@envisionexim.in', phone: '+91 8302405004' },
  { id: 2, emp_code: 'EMP-102', name: 'Priya Sharma', role: 'Senior Freight Executive', department: 'Sea & Port Cargo', state_region: 'Gujarat', email: 'priya@envisionexim.in', phone: '+91 9829011204' },
  { id: 3, emp_code: 'EMP-103', name: 'Rohit Verma', role: 'Key Accounts Manager', department: 'Domestic & FTL', state_region: 'Maharashtra', email: 'rohit@envisionexim.in', phone: '+91 9820144509' },
  { id: 4, emp_code: 'EMP-104', name: 'Neha Kulkarni', role: 'Customs & Compliance Lead', department: 'CHA & Clearance', state_region: 'Delhi', email: 'neha@envisionexim.in', phone: '+91 9811299031' },
  { id: 5, emp_code: 'EMP-105', name: 'Vikram Rathore', role: 'Regional Logistics Head', department: 'Air & Multimodal', state_region: 'Tamil Nadu', email: 'vikram@envisionexim.in', phone: '+91 9840033712' },
];

const SEED_TENDERS = [
  { id: 1, enquiry_id: 'EE-2026-0001', title: 'Marble & Granite Export Container Movement (40ft HQ)', client_name: 'Aravali Stone Exports Pvt. Ltd.', contact_person: 'Mahesh Agarwal', contact_phone: '+91 9829122334', service_mode: 'Sea Freight', origin_location: 'Kishangarh ICD, RJ', destination_location: 'Mundra Port / Jebel Ali', employee_id: 1, status: 'Pending', priority: 'Urgent', estimated_value: 2850000, enquiry_date: '2026-11-28', closing_date: '2026-12-03', follow_up_date: '2026-12-02', remarks: 'Client requires competitive ocean freight + ICD rail rake quote.', notify_ram_sir: true, states: ['Rajasthan', 'Gujarat'], updated_at: '2026-12-02T10:00:00Z' },
  { id: 2, enquiry_id: 'EE-2026-0002', title: 'Annual Pan-India Pharma Cold Chain Distribution', client_name: 'MedCore Formulations Ltd.', contact_person: 'Dr. Kavita Iyer', contact_phone: '+91 9820411890', service_mode: 'Air Freight', origin_location: 'Hyderabad / Mumbai', destination_location: 'Delhi NCR / Bengaluru', employee_id: 3, status: 'Follow-up Required', priority: 'High', estimated_value: 4200000, enquiry_date: '2026-11-25', closing_date: '2026-12-05', follow_up_date: '2026-12-02', remarks: 'Commercial proposal submitted; awaiting rate revision meeting.', notify_ram_sir: true, states: ['Maharashtra', 'Telangana', 'Delhi', 'Karnataka'], updated_at: '2026-12-02T09:45:00Z' },
  { id: 3, enquiry_id: 'EE-2026-0003', title: 'Heavy Engineering ODC Flatbed Haulage Contract', client_name: 'Bharat Heavy Infra Corp.', contact_person: 'Suresh Nair', contact_phone: '+91 9414055678', service_mode: 'Road / FTL', origin_location: 'Pune Chakan Plant', destination_location: 'Barmer Refinery Site', employee_id: 2, status: 'Responded', priority: 'High', estimated_value: 3100000, enquiry_date: '2026-11-20', closing_date: '2026-12-10', follow_up_date: '2026-12-06', remarks: 'Technical bid & route survey attached and acknowledged.', notify_ram_sir: false, states: ['Maharashtra', 'Gujarat', 'Rajasthan'], updated_at: '2026-12-02T09:30:00Z' },
  { id: 4, enquiry_id: 'EE-2026-0004', title: 'Textile Machinery Import Customs Clearance & Last Mile', client_name: 'Vardhman Looms & Fab', contact_person: 'Rakesh Bansal', contact_phone: '+91 9810377812', service_mode: 'Customs Clearance', origin_location: 'Nhava Sheva Port, MH', destination_location: 'Ludhiana / Panipat', employee_id: 4, status: 'Pending', priority: 'Medium', estimated_value: 1450000, enquiry_date: '2026-11-30', closing_date: '2026-12-07', follow_up_date: '2026-12-04', remarks: 'HSN classification verification pending with CHA desk.', notify_ram_sir: false, states: ['Maharashtra', 'Haryana', 'Punjab'], updated_at: '2026-12-02T09:15:00Z' },
  { id: 5, enquiry_id: 'EE-2026-0005', title: 'Auto Components Bonded Warehousing & 3PL Fulfillment', client_name: 'Kovai Precision Gears', contact_person: 'Arvind Subramanian', contact_phone: '+91 9840988123', service_mode: 'Warehousing & 3PL', origin_location: 'Chennai Ennore', destination_location: 'Sriperumbudur / Hosur', employee_id: 5, status: 'Awarded', priority: 'High', estimated_value: 5400000, enquiry_date: '2026-11-12', closing_date: '2026-11-28', follow_up_date: '2026-12-15', remarks: 'LOI received. Agreement handover scheduled with operations.', notify_ram_sir: true, states: ['Tamil Nadu', 'Karnataka'], updated_at: '2026-12-02T09:00:00Z' },
  { id: 6, enquiry_id: 'EE-2026-0006', title: 'FMCG Dry Cargo Multimodal Rail + Truck Corridor', client_name: 'Shreeji Agro Foods', contact_person: 'Deepak Patel', contact_phone: '+91 9825044910', service_mode: 'Multimodal', origin_location: 'Ahmedabad Sanand', destination_location: 'Kolkata / Guwahati', employee_id: 2, status: 'Follow-up Required', priority: 'Medium', estimated_value: 1980000, enquiry_date: '2026-11-27', closing_date: '2026-12-06', follow_up_date: '2026-12-03', remarks: 'Client comparing FTL vs container rail transit time.', notify_ram_sir: false, states: ['Gujarat', 'West Bengal', 'Assam'], updated_at: '2026-12-02T08:45:00Z' },
  { id: 7, enquiry_id: 'EE-2026-0007', title: 'Solar Panel Module Port Clearance & Site Delivery', client_name: 'SunGrid Renewables India', contact_person: 'Nikhil Mehta', contact_phone: '+91 9928177654', service_mode: 'Sea Freight', origin_location: 'Kandla Port, GJ', destination_location: 'Bikaner Solar Park', employee_id: 1, status: 'Responded', priority: 'Urgent', estimated_value: 3650000, enquiry_date: '2026-11-29', closing_date: '2026-12-04', follow_up_date: '2026-12-03', remarks: 'Submitted 25-trailer movement schedule and port free-time terms.', notify_ram_sir: true, states: ['Gujarat', 'Rajasthan'], updated_at: '2026-12-02T08:30:00Z' },
  { id: 8, enquiry_id: 'EE-2026-0008', title: 'Electronics Express Air Charter Support (Q4 Peak)', client_name: 'VoltEdge Systems Pvt. Ltd.', contact_person: 'Ananya Sen', contact_phone: '+91 9818566231', service_mode: 'Air Freight', origin_location: 'IGI Airport Delhi', destination_location: 'Noida / Lucknow', employee_id: 4, status: 'Pending', priority: 'Medium', estimated_value: 1120000, enquiry_date: '2026-12-01', closing_date: '2026-12-09', follow_up_date: '2026-12-04', remarks: 'Awaiting final volumetric weight confirmation from shipper.', notify_ram_sir: false, states: ['Delhi', 'Uttar Pradesh'], updated_at: '2026-12-02T08:15:00Z' },
];

const SEED_NOTIFICATIONS = [
  { id: 1, tender_id: 1, enquiry_id: 'EE-2026-0001', recipient: 'Ram Sir', title: 'Pending: Aravali Stone Exports Pvt. Ltd.', message: 'EE-2026-0001 (Rajasthan, Gujarat) - Marble & Granite Export Container Movement. Est. INR 28.5L', severity: 'urgent', is_read: false, created_at: '2026-12-02' },
  { id: 2, tender_id: 2, enquiry_id: 'EE-2026-0002', recipient: 'Ram Sir', title: 'Follow-up Required: MedCore Formulations Ltd.', message: 'EE-2026-0002 (Maharashtra, Telangana, Delhi, Karnataka) - Annual Pan-India Pharma Cold Chain. Est. INR 42.0L', severity: 'warning', is_read: false, created_at: '2026-12-02' },
  { id: 3, tender_id: 5, enquiry_id: 'EE-2026-0005', recipient: 'Ram Sir', title: 'Awarded: Kovai Precision Gears', message: 'EE-2026-0005 (Tamil Nadu, Karnataka) - Auto Components Bonded Warehousing. Est. INR 54.0L', severity: 'info', is_read: false, created_at: '2026-12-02' },
  { id: 4, tender_id: 7, enquiry_id: 'EE-2026-0007', recipient: 'Ram Sir', title: 'Responded: SunGrid Renewables India', message: 'EE-2026-0007 (Gujarat, Rajasthan) - Solar Panel Module Port Clearance. Est. INR 36.5L', severity: 'urgent', is_read: false, created_at: '2026-12-02' },
];

function loadStore() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // Ignore storage error
  }
  const initial = {
    employees: SEED_EMPLOYEES,
    tenders: SEED_TENDERS,
    notifications: SEED_NOTIFICATIONS,
  };
  saveStore(initial);
  return initial;
}

function saveStore(store) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota error
  }
}

function enrichTender(t, employees) {
  const emp = employees.find((e) => e.id === Number(t.employee_id)) || {};
  return {
    ...t,
    employee_name: emp.name || 'Unassigned',
    emp_code: emp.emp_code || '',
    employee_role: emp.role || '',
    cloud_synced_at: t.updated_at,
  };
}

function nextEnquiryId(tenders) {
  const year = new Date().getFullYear();
  const maxSeq = tenders.reduce((max, t) => {
    const seq = Number.parseInt(String(t.enquiry_id || '').split('-')[2], 10) || 0;
    return Math.max(max, seq);
  }, 0);
  return `EE-${year}-${String(maxSeq + 1).padStart(4, '0')}`;
}

export const fallbackApi = {
  getDashboard() {
    const store = loadStore();
    const t = store.tenders;
    const totalEnquiries = t.length;
    const pendingEnquiries = t.filter((x) => x.status === 'Pending').length;
    const respondedEnquiries = t.filter((x) => x.status === 'Responded').length;
    const followUpRequired = t.filter((x) => x.status === 'Follow-up Required').length;
    const awardedEnquiries = t.filter((x) => x.status === 'Awarded').length;
    const closedEnquiries = t.filter((x) => x.status === 'Closed').length;
    const totalPipelineValue = t.reduce((s, x) => s + (Number(x.estimated_value) || 0), 0);
    const awardedValue = t
      .filter((x) => x.status === 'Awarded')
      .reduce((s, x) => s + (Number(x.estimated_value) || 0), 0);
    const sortedByVal = [...t].sort((a, b) => (b.estimated_value || 0) - (a.estimated_value || 0));

    const stateMap = new Map();
    for (const row of t) {
      for (const st of row.states || []) {
        if (!stateMap.has(st)) {
          stateMap.set(st, { state: st, total: 0, pending: 0, responded: 0, followUp: 0, awarded: 0, pipelineValue: 0 });
        }
        const entry = stateMap.get(st);
        entry.total += 1;
        if (row.status === 'Pending') entry.pending += 1;
        if (row.status === 'Responded') entry.responded += 1;
        if (row.status === 'Follow-up Required') entry.followUp += 1;
        if (row.status === 'Awarded') entry.awarded += 1;
        entry.pipelineValue += Number(row.estimated_value) || 0;
      }
    }

    const modeMap = new Map();
    for (const row of t) {
      if (!modeMap.has(row.service_mode)) {
        modeMap.set(row.service_mode, { mode: row.service_mode, total: 0, pipelineValue: 0 });
      }
      const m = modeMap.get(row.service_mode);
      m.total += 1;
      m.pipelineValue += Number(row.estimated_value) || 0;
    }

    const employeeBreakdown = store.employees.map((e) => {
      const mine = t.filter((row) => row.employee_id === e.id);
      return {
        ...e,
        total: mine.length,
        pending: mine.filter((x) => x.status === 'Pending').length,
        responded: mine.filter((x) => x.status === 'Responded').length,
        followUp: mine.filter((x) => x.status === 'Follow-up Required').length,
        awarded: mine.filter((x) => x.status === 'Awarded').length,
        pipelineValue: mine.reduce((s, x) => s + (Number(x.estimated_value) || 0), 0),
      };
    });

    return {
      summary: {
        totalEnquiries,
        pendingEnquiries,
        respondedEnquiries,
        followUpRequired,
        awardedEnquiries,
        closedEnquiries,
        totalPipelineValue,
        awardedValue,
        closingSoonCount: pendingEnquiries,
        winRate: totalEnquiries > 0 ? Math.round((awardedEnquiries / totalEnquiries) * 100) : 0,
        unreadAlerts: store.notifications.filter((n) => !n.is_read).length,
        largestDeal: sortedByVal[0] || null,
      },
      stateBreakdown: [...stateMap.values()].sort((a, b) => b.total - a.total),
      employeeBreakdown,
      modeBreakdown: [...modeMap.values()].sort((a, b) => b.total - a.total),
    };
  },

  getMeta() {
    const store = loadStore();
    const activeStates = [...new Set(store.tenders.flatMap((t) => t.states || []))].sort();
    return {
      nextEnquiryId: nextEnquiryId(store.tenders),
      statuses: ['Pending', 'Responded', 'Follow-up Required', 'Awarded', 'Closed'],
      priorities: ['Low', 'Medium', 'High', 'Urgent'],
      serviceModes: ['Sea Freight', 'Air Freight', 'Road / FTL', 'Customs Clearance', 'Warehousing & 3PL', 'Multimodal'],
      activeStates,
    };
  },

  getTenders(params = {}) {
    const store = loadStore();
    let list = store.tenders.map((t) => enrichTender(t, store.employees));
    if (params.q) {
      const term = String(params.q).toLowerCase();
      list = list.filter(
        (t) =>
          t.enquiry_id.toLowerCase().includes(term) ||
          t.title.toLowerCase().includes(term) ||
          t.client_name.toLowerCase().includes(term) ||
          t.employee_name.toLowerCase().includes(term) ||
          (t.states || []).some((s) => s.toLowerCase().includes(term))
      );
    }
    if (params.status && params.status !== 'All') list = list.filter((t) => t.status === params.status);
    if (params.serviceMode && params.serviceMode !== 'All') list = list.filter((t) => t.service_mode === params.serviceMode);
    if (params.employeeId && params.employeeId !== 'All') list = list.filter((t) => t.employee_id === Number(params.employeeId));
    if (Array.isArray(params.states) && params.states.length > 0) {
      list = list.filter((t) => (t.states || []).some((s) => params.states.includes(s)));
    }
    return { total: list.length, tenders: list };
  },

  getTender(idOrCode) {
    const store = loadStore();
    const row = store.tenders.find((t) => String(t.id) === String(idOrCode) || t.enquiry_id === String(idOrCode));
    if (!row) throw new Error('Tender enquiry not found');
    return enrichTender(row, store.employees);
  },

  createTender(payload) {
    const store = loadStore();
    const newId = store.tenders.reduce((m, t) => Math.max(m, t.id), 0) + 1;
    const enquiry_id = nextEnquiryId(store.tenders);
    const record = { ...payload, id: newId, enquiry_id, updated_at: new Date().toISOString() };
    store.tenders.unshift(record);
    if (payload.notify_ram_sir || payload.priority === 'Urgent') {
      store.notifications.unshift({
        id: Date.now(),
        tender_id: newId,
        enquiry_id,
        recipient: 'Ram Sir',
        title: `New ${payload.priority} Enquiry: ${payload.client_name}`,
        message: `${enquiry_id} - ${payload.title}`,
        severity: payload.priority === 'Urgent' ? 'urgent' : 'warning',
        is_read: false,
        created_at: new Date().toISOString().slice(0, 10),
      });
    }
    saveStore(store);
    return enrichTender(record, store.employees);
  },

  updateTender(id, payload) {
    const store = loadStore();
    const idx = store.tenders.findIndex((t) => t.id === Number(id));
    if (idx === -1) throw new Error('Tender enquiry not found');
    store.tenders[idx] = { ...store.tenders[idx], ...payload, updated_at: new Date().toISOString() };
    saveStore(store);
    return enrichTender(store.tenders[idx], store.employees);
  },

  patchTenderStatus(id, payload) {
    return this.updateTender(id, payload);
  },

  deleteTender(id) {
    const store = loadStore();
    store.tenders = store.tenders.filter((t) => t.id !== Number(id));
    saveStore(store);
    return { deleted: true };
  },

  getEmployees() {
    const store = loadStore();
    const employees = store.employees.map((e) => {
      const mine = store.tenders.filter((t) => t.employee_id === e.id);
      return {
        ...e,
        total_tenders: mine.length,
        pending_count: mine.filter((x) => x.status === 'Pending').length,
        responded_count: mine.filter((x) => x.status === 'Responded').length,
        follow_up_count: mine.filter((x) => x.status === 'Follow-up Required').length,
        awarded_count: mine.filter((x) => x.status === 'Awarded').length,
        pipeline_value: mine.reduce((s, x) => s + (Number(x.estimated_value) || 0), 0),
      };
    });
    return { employees };
  },

  createEmployee(payload) {
    const store = loadStore();
    const id = store.employees.reduce((m, e) => Math.max(m, e.id), 0) + 1;
    const emp_code = `EMP-${100 + id}`;
    const created = { ...payload, id, emp_code };
    store.employees.push(created);
    saveStore(store);
    return created;
  },

  deleteEmployee(id) {
    const store = loadStore();
    if (store.tenders.some((t) => t.employee_id === Number(id))) {
      throw new Error('Cannot delete employee with assigned tender(s)');
    }
    store.employees = store.employees.filter((e) => e.id !== Number(id));
    saveStore(store);
    return { deleted: true };
  },

  getNotifications() {
    const store = loadStore();
    return {
      unreadCount: store.notifications.filter((n) => !n.is_read).length,
      notifications: store.notifications,
    };
  },

  notifyRamSir(payload) {
    const store = loadStore();
    const item = {
      id: Date.now(),
      ...payload,
      recipient: 'Ram Sir',
      is_read: false,
      created_at: new Date().toISOString().slice(0, 10),
    };
    store.notifications.unshift(item);
    saveStore(store);
    return item;
  },

  markNotificationRead(id) {
    const store = loadStore();
    store.notifications = store.notifications.map((n) =>
      n.id === Number(id) ? { ...n, is_read: true } : n
    );
    saveStore(store);
    return { ok: true };
  },

  markAllNotificationsRead() {
    const store = loadStore();
    store.notifications = store.notifications.map((n) => ({ ...n, is_read: true }));
    saveStore(store);
    return { ok: true };
  },
};
