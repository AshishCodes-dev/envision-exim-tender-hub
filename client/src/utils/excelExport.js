export async function exportTenderWorkbook({
  tenders = [],
  stateBreakdown = [],
  employeeBreakdown = [],
  filenamePrefix = 'Envision_Exim_Tender_Report',
}) {
  const XLSX = await import('xlsx');
  const wb = XLSX.utils.book_new();

  const tenderRows = tenders.map((t) => ({
    'Enquiry ID': t.enquiry_id,
    'Tender Title': t.title,
    'Client Company': t.client_name,
    'Service Mode': t.service_mode,
    Origin: t.origin_location,
    Destination: t.destination_location,
    States: Array.isArray(t.states) ? t.states.join(', ') : '',
    'Assigned Employee': t.employee_name,
    'Employee Code': t.emp_code,
    Status: t.status,
    Priority: t.priority,
    'Estimated Value (INR)': Number(t.estimated_value) || 0,
    'Enquiry Date': t.enquiry_date || '',
    'Closing Date': t.closing_date || '',
    'Follow-up Date': t.follow_up_date || '',
    'Contact Person': t.contact_person || '',
    'Contact Phone': t.contact_phone || '',
    Remarks: t.remarks || '',
  }));

  const tenderSheet = XLSX.utils.json_to_sheet(tenderRows);
  tenderSheet['!cols'] = [
    { wch: 15 },
    { wch: 38 },
    { wch: 28 },
    { wch: 18 },
    { wch: 20 },
    { wch: 22 },
    { wch: 26 },
    { wch: 22 },
    { wch: 12 },
    { wch: 18 },
    { wch: 10 },
    { wch: 18 },
    { wch: 13 },
    { wch: 13 },
    { wch: 13 },
    { wch: 20 },
    { wch: 16 },
    { wch: 40 },
  ];
  XLSX.utils.book_append_sheet(wb, tenderSheet, 'Tender Enquiries');

  if (stateBreakdown.length > 0) {
    const stateRows = stateBreakdown.map((s) => ({
      State: s.state,
      'Total Enquiries': s.total,
      Pending: s.pending,
      Responded: s.responded,
      'Follow-up Required': s.followUp,
      Awarded: s.awarded,
      'Pipeline Value (INR)': Number(s.pipelineValue) || 0,
    }));
    const stateSheet = XLSX.utils.json_to_sheet(stateRows);
    stateSheet['!cols'] = [
      { wch: 20 },
      { wch: 16 },
      { wch: 12 },
      { wch: 12 },
      { wch: 18 },
      { wch: 12 },
      { wch: 22 },
    ];
    XLSX.utils.book_append_sheet(wb, stateSheet, 'State-Wise Summary');
  }

  if (employeeBreakdown.length > 0) {
    const empRows = employeeBreakdown.map((e) => ({
      'Emp Code': e.emp_code,
      'Employee Name': e.name,
      Role: e.role,
      Region: e.state_region,
      'Total Assigned': e.total,
      Pending: e.pending,
      Responded: e.responded,
      'Follow-up Required': e.followUp,
      Awarded: e.awarded,
      'Pipeline Value (INR)': Number(e.pipelineValue) || 0,
    }));
    const empSheet = XLSX.utils.json_to_sheet(empRows);
    empSheet['!cols'] = [
      { wch: 12 },
      { wch: 22 },
      { wch: 24 },
      { wch: 16 },
      { wch: 15 },
      { wch: 12 },
      { wch: 12 },
      { wch: 18 },
      { wch: 12 },
      { wch: 22 },
    ];
    XLSX.utils.book_append_sheet(wb, empSheet, 'Employee Performance');
  }

  const stamp = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(wb, `${filenamePrefix}_${stamp}.xlsx`);
}
