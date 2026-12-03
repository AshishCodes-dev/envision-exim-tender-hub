import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();

export const hasSupabaseClient = Boolean(supabaseUrl && supabaseKey);

const supabase = hasSupabaseClient ? createClient(supabaseUrl, supabaseKey) : null;

function mapTender(row) {
  const emp = row.employees || {};
  const states = Array.isArray(row.tender_states)
    ? row.tender_states.map((s) => s.state_name).sort()
    : [];
  return {
    ...row,
    id: Number(row.id),
    employee_id: Number(row.employee_id),
    estimated_value: Number(row.estimated_value) || 0,
    notify_ram_sir: Boolean(row.notify_ram_sir),
    employee_name: emp.name || 'Unassigned',
    emp_code: emp.emp_code || '',
    employee_role: emp.role || '',
    states,
  };
}

async function fetchAllEnrichedTenders() {
  const { data, error } = await supabase
    .from('tenders')
    .select('*, employees(id, emp_code, name, role), tender_states(state_name)')
    .order('updated_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data || []).map(mapTender);
}

async function fetchEmployeesRaw() {
  const { data, error } = await supabase
    .from('employees')
    .select('*')
    .order('emp_code', { ascending: true });
  if (error) throw new Error(error.message);
  return data || [];
}

async function nextEnquiryIdFromSupabase() {
  const year = new Date().getFullYear();
  const prefix = `EE-${year}-`;
  const { data, error } = await supabase
    .from('tenders')
    .select('enquiry_id')
    .like('enquiry_id', `${prefix}%`);
  if (error) throw new Error(error.message);

  const maxSeq = (data || []).reduce((max, r) => {
    const seq = Number.parseInt(String(r.enquiry_id || '').split('-')[2], 10) || 0;
    return Math.max(max, seq);
  }, 0);
  return `${prefix}${String(maxSeq + 1).padStart(4, '0')}`;
}

export const supabaseApi = {
  async getDashboard() {
    const [tenders, employees, notifRes] = await Promise.all([
      fetchAllEnrichedTenders(),
      fetchEmployeesRaw(),
      supabase.from('notifications').select('id').eq('is_read', false),
    ]);
    if (notifRes.error) throw new Error(notifRes.error.message);

    const plus3 = new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10);
    const totalEnquiries = tenders.length;
    const pendingEnquiries = tenders.filter((x) => x.status === 'Pending').length;
    const respondedEnquiries = tenders.filter((x) => x.status === 'Responded').length;
    const followUpRequired = tenders.filter((x) => x.status === 'Follow-up Required').length;
    const awardedEnquiries = tenders.filter((x) => x.status === 'Awarded').length;
    const closedEnquiries = tenders.filter((x) => x.status === 'Closed').length;
    const totalPipelineValue = tenders.reduce((s, x) => s + x.estimated_value, 0);
    const awardedValue = tenders
      .filter((x) => x.status === 'Awarded')
      .reduce((s, x) => s + x.estimated_value, 0);
    const closingSoonCount = tenders.filter(
      (x) => x.closing_date && x.closing_date <= plus3 && !['Awarded', 'Closed'].includes(x.status)
    ).length;

    const sortedVal = [...tenders].sort((a, b) => b.estimated_value - a.estimated_value);

    const stateMap = new Map();
    for (const row of tenders) {
      for (const st of row.states) {
        if (!stateMap.has(st)) {
          stateMap.set(st, {
            state: st,
            total: 0,
            pending: 0,
            responded: 0,
            followUp: 0,
            awarded: 0,
            pipelineValue: 0,
          });
        }
        const entry = stateMap.get(st);
        entry.total += 1;
        if (row.status === 'Pending') entry.pending += 1;
        if (row.status === 'Responded') entry.responded += 1;
        if (row.status === 'Follow-up Required') entry.followUp += 1;
        if (row.status === 'Awarded') entry.awarded += 1;
        entry.pipelineValue += row.estimated_value;
      }
    }

    const modeMap = new Map();
    for (const row of tenders) {
      if (!modeMap.has(row.service_mode)) {
        modeMap.set(row.service_mode, { mode: row.service_mode, total: 0, pipelineValue: 0 });
      }
      const m = modeMap.get(row.service_mode);
      m.total += 1;
      m.pipelineValue += row.estimated_value;
    }

    const employeeBreakdown = employees.map((e) => {
      const mine = tenders.filter((x) => x.employee_id === Number(e.id));
      return {
        ...e,
        id: Number(e.id),
        total: mine.length,
        pending: mine.filter((x) => x.status === 'Pending').length,
        responded: mine.filter((x) => x.status === 'Responded').length,
        followUp: mine.filter((x) => x.status === 'Follow-up Required').length,
        awarded: mine.filter((x) => x.status === 'Awarded').length,
        pipelineValue: mine.reduce((s, x) => s + x.estimated_value, 0),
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
        closingSoonCount,
        winRate: totalEnquiries > 0 ? Math.round((awardedEnquiries / totalEnquiries) * 100) : 0,
        unreadAlerts: notifRes.data?.length || 0,
        largestDeal: sortedVal[0] || null,
      },
      stateBreakdown: [...stateMap.values()].sort((a, b) => b.total - a.total),
      employeeBreakdown,
      modeBreakdown: [...modeMap.values()].sort((a, b) => b.total - a.total),
    };
  },

  async getMeta() {
    const tenders = await fetchAllEnrichedTenders();
    const activeStates = [...new Set(tenders.flatMap((t) => t.states))].sort();
    return {
      nextEnquiryId: await nextEnquiryIdFromSupabase(),
      statuses: ['Pending', 'Responded', 'Follow-up Required', 'Awarded', 'Closed'],
      priorities: ['Low', 'Medium', 'High', 'Urgent'],
      serviceModes: [
        'Sea Freight',
        'Air Freight',
        'Road / FTL',
        'Customs Clearance',
        'Warehousing & 3PL',
        'Multimodal',
      ],
      activeStates,
    };
  },

  async getTenders(params = {}) {
    let list = await fetchAllEnrichedTenders();
    if (params.q) {
      const term = String(params.q).toLowerCase();
      list = list.filter(
        (t) =>
          t.enquiry_id.toLowerCase().includes(term) ||
          t.title.toLowerCase().includes(term) ||
          t.client_name.toLowerCase().includes(term) ||
          t.origin_location.toLowerCase().includes(term) ||
          t.destination_location.toLowerCase().includes(term) ||
          t.employee_name.toLowerCase().includes(term) ||
          t.states.some((s) => s.toLowerCase().includes(term))
      );
    }
    if (params.status && params.status !== 'All') list = list.filter((t) => t.status === params.status);
    if (params.serviceMode && params.serviceMode !== 'All') {
      list = list.filter((t) => t.service_mode === params.serviceMode);
    }
    if (params.employeeId && params.employeeId !== 'All') {
      list = list.filter((t) => t.employee_id === Number(params.employeeId));
    }
    if (Array.isArray(params.states) && params.states.length > 0) {
      list = list.filter((t) => t.states.some((s) => params.states.includes(s)));
    }
    if (params.sortBy === 'estimated_value') {
      list.sort((a, b) => b.estimated_value - a.estimated_value);
    } else if (params.sortBy === 'closing_date') {
      list.sort((a, b) => (b.closing_date || '').localeCompare(a.closing_date || ''));
    } else if (params.sortBy === 'enquiry_date') {
      list.sort((a, b) => (b.enquiry_date || '').localeCompare(a.enquiry_date || ''));
    }
    return { total: list.length, tenders: list };
  },

  async getTender(idOrCode) {
    const isNumeric = /^\d+$/.test(String(idOrCode));
    const col = isNumeric ? 'id' : 'enquiry_id';
    const val = isNumeric ? Number(idOrCode) : String(idOrCode);
    const { data, error } = await supabase
      .from('tenders')
      .select('*, employees(id, emp_code, name, role), tender_states(state_name)')
      .eq(col, val)
      .single();
    if (error || !data) throw new Error('Tender enquiry not found');
    return mapTender(data);
  },

  async createTender(payload) {
    const enquiry_id = await nextEnquiryIdFromSupabase();
    const { states = [], ...fields } = payload;
    const { data, error } = await supabase
      .from('tenders')
      .insert({
        enquiry_id,
        title: fields.title.trim(),
        client_name: fields.client_name.trim(),
        contact_person: fields.contact_person?.trim() || '',
        contact_phone: fields.contact_phone?.trim() || '',
        service_mode: fields.service_mode,
        origin_location: fields.origin_location.trim(),
        destination_location: fields.destination_location.trim(),
        employee_id: Number(fields.employee_id),
        status: fields.status || 'Pending',
        priority: fields.priority || 'Medium',
        estimated_value: Number(fields.estimated_value) || 0,
        enquiry_date: fields.enquiry_date || new Date().toISOString().slice(0, 10),
        closing_date: fields.closing_date || null,
        follow_up_date: fields.follow_up_date || null,
        remarks: fields.remarks?.trim() || '',
        notify_ram_sir: Boolean(fields.notify_ram_sir),
      })
      .select()
      .single();
    if (error) throw new Error(error.message);

    if (states.length > 0) {
      const { error: stateErr } = await supabase
        .from('tender_states')
        .insert(states.map((s) => ({ tender_id: data.id, state_name: s })));
      if (stateErr) throw new Error(stateErr.message);
    }

    if (fields.notify_ram_sir || fields.priority === 'Urgent' || fields.status === 'Follow-up Required') {
      await supabase.from('notifications').insert({
        tender_id: data.id,
        enquiry_id,
        recipient: 'Ram Sir',
        title: `New ${fields.priority || 'Medium'} Enquiry: ${fields.client_name.trim()}`,
        message: `${enquiry_id} (${states.join(', ')}) - ${fields.title.trim()}`,
        severity: fields.priority === 'Urgent' ? 'urgent' : 'warning',
      });
    }

    return this.getTender(data.id);
  },

  async updateTender(id, payload) {
    const { states = [], ...fields } = payload;
    const nowIso = new Date().toISOString();
    const { error } = await supabase
      .from('tenders')
      .update({
        title: fields.title.trim(),
        client_name: fields.client_name.trim(),
        contact_person: fields.contact_person?.trim() || '',
        contact_phone: fields.contact_phone?.trim() || '',
        service_mode: fields.service_mode,
        origin_location: fields.origin_location.trim(),
        destination_location: fields.destination_location.trim(),
        employee_id: Number(fields.employee_id),
        status: fields.status,
        priority: fields.priority,
        estimated_value: Number(fields.estimated_value) || 0,
        enquiry_date: fields.enquiry_date,
        closing_date: fields.closing_date || null,
        follow_up_date: fields.follow_up_date || null,
        remarks: fields.remarks?.trim() || '',
        notify_ram_sir: Boolean(fields.notify_ram_sir),
        cloud_synced_at: nowIso,
        updated_at: nowIso,
      })
      .eq('id', Number(id));
    if (error) throw new Error(error.message);

    await supabase.from('tender_states').delete().eq('tender_id', Number(id));
    if (states.length > 0) {
      await supabase
        .from('tender_states')
        .insert(states.map((s) => ({ tender_id: Number(id), state_name: s })));
    }
    return this.getTender(id);
  },

  async patchTenderStatus(id, payload) {
    const nowIso = new Date().toISOString();
    const { error } = await supabase
      .from('tenders')
      .update({
        status: payload.status,
        cloud_synced_at: nowIso,
        updated_at: nowIso,
      })
      .eq('id', Number(id));
    if (error) throw new Error(error.message);
    return this.getTender(id);
  },

  async deleteTender(id) {
    const { error } = await supabase.from('tenders').delete().eq('id', Number(id));
    if (error) throw new Error(error.message);
    return { deleted: true };
  },

  async getEmployees() {
    const [employees, tenders] = await Promise.all([fetchEmployeesRaw(), fetchAllEnrichedTenders()]);
    return {
      employees: employees.map((e) => {
        const mine = tenders.filter((t) => t.employee_id === Number(e.id));
        return {
          ...e,
          id: Number(e.id),
          total_tenders: mine.length,
          pending_count: mine.filter((x) => x.status === 'Pending').length,
          responded_count: mine.filter((x) => x.status === 'Responded').length,
          follow_up_count: mine.filter((x) => x.status === 'Follow-up Required').length,
          awarded_count: mine.filter((x) => x.status === 'Awarded').length,
          pipeline_value: mine.reduce((s, x) => s + x.estimated_value, 0),
        };
      }),
    };
  },

  async createEmployee(payload) {
    const employees = await fetchEmployeesRaw();
    const maxNum = employees.reduce((m, e) => {
      const n = Number.parseInt(String(e.emp_code || '').split('-')[1], 10) || 100;
      return Math.max(m, n);
    }, 100);
    const emp_code = `EMP-${maxNum + 1}`;
    const { data, error } = await supabase
      .from('employees')
      .insert({ ...payload, emp_code, email: payload.email.trim().toLowerCase() })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return { ...data, id: Number(data.id) };
  },

  async deleteEmployee(id) {
    const { data: assigned } = await supabase
      .from('tenders')
      .select('id')
      .eq('employee_id', Number(id));
    if (assigned?.length > 0) {
      throw new Error(`Cannot delete employee with ${assigned.length} assigned tender(s)`);
    }
    const { error } = await supabase.from('employees').delete().eq('id', Number(id));
    if (error) throw new Error(error.message);
    return { deleted: true };
  },

  async getNotifications() {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .order('is_read', { ascending: true })
      .order('id', { ascending: false });
    if (error) throw new Error(error.message);
    const notifications = (data || []).map((n) => ({
      ...n,
      id: Number(n.id),
      tender_id: n.tender_id ? Number(n.tender_id) : null,
      is_read: Boolean(n.is_read),
    }));
    return {
      unreadCount: notifications.filter((n) => !n.is_read).length,
      notifications,
    };
  },

  async notifyRamSir(payload) {
    const { data, error } = await supabase
      .from('notifications')
      .insert({ ...payload, recipient: 'Ram Sir' })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data;
  },

  async markNotificationRead(id) {
    const { error } = await supabase.from('notifications').update({ is_read: true }).eq('id', Number(id));
    if (error) throw new Error(error.message);
    return { ok: true };
  },

  async markAllNotificationsRead() {
    const { error } = await supabase.from('notifications').update({ is_read: true }).eq('is_read', false);
    if (error) throw new Error(error.message);
    return { ok: true };
  },
};
