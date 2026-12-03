import { db, generateNextEnquiryId } from './db.js';

const EMPLOYEES = [
  {
    emp_code: 'EMP-101',
    name: 'Ashish Pratap Singh',
    role: 'Tender Coordinator',
    department: 'EXIM Operations',
    state_region: 'Rajasthan',
    email: 'ashish@envisionexim.in',
    phone: '+91 8302405004',
  },
  {
    emp_code: 'EMP-102',
    name: 'Priya Sharma',
    role: 'Senior Freight Executive',
    department: 'Sea & Port Cargo',
    state_region: 'Gujarat',
    email: 'priya@envisionexim.in',
    phone: '+91 9829011204',
  },
  {
    emp_code: 'EMP-103',
    name: 'Rohit Verma',
    role: 'Key Accounts Manager',
    department: 'Domestic & FTL',
    state_region: 'Maharashtra',
    email: 'rohit@envisionexim.in',
    phone: '+91 9820144509',
  },
  {
    emp_code: 'EMP-104',
    name: 'Neha Kulkarni',
    role: 'Customs & Compliance Lead',
    department: 'CHA & Clearance',
    state_region: 'Delhi',
    email: 'neha@envisionexim.in',
    phone: '+91 9811299031',
  },
  {
    emp_code: 'EMP-105',
    name: 'Vikram Rathore',
    role: 'Regional Logistics Head',
    department: 'Air & Multimodal',
    state_region: 'Tamil Nadu',
    email: 'vikram@envisionexim.in',
    phone: '+91 9840033712',
  },
];

const INITIAL_TENDERS = [
  {
    title: 'Marble & Granite Export Container Movement (40ft HQ)',
    client_name: 'Aravali Stone Exports Pvt. Ltd.',
    contact_person: 'Mahesh Agarwal',
    contact_phone: '+91 9829122334',
    service_mode: 'Sea Freight',
    origin_location: 'Kishangarh ICD, RJ',
    destination_location: 'Mundra Port / Jebel Ali',
    emp_code: 'EMP-101',
    status: 'Pending',
    priority: 'Urgent',
    estimated_value: 2850000,
    enquiry_date: '2026-11-28',
    closing_date: '2026-12-03',
    follow_up_date: '2026-12-02',
    remarks: 'Client requires competitive ocean freight + ICD rail rake quote.',
    notify_ram_sir: true,
    states: ['Rajasthan', 'Gujarat'],
  },
  {
    title: 'Annual Pan-India Pharma Cold Chain Distribution',
    client_name: 'MedCore Formulations Ltd.',
    contact_person: 'Dr. Kavita Iyer',
    contact_phone: '+91 9820411890',
    service_mode: 'Air Freight',
    origin_location: 'Hyderabad / Mumbai',
    destination_location: 'Delhi NCR / Bengaluru',
    emp_code: 'EMP-103',
    status: 'Follow-up Required',
    priority: 'High',
    estimated_value: 4200000,
    enquiry_date: '2026-11-25',
    closing_date: '2026-12-05',
    follow_up_date: '2026-12-02',
    remarks: 'Commercial proposal submitted; awaiting rate revision meeting.',
    notify_ram_sir: true,
    states: ['Maharashtra', 'Telangana', 'Delhi', 'Karnataka'],
  },
  {
    title: 'Heavy Engineering ODC Flatbed Haulage Contract',
    client_name: 'Bharat Heavy Infra Corp.',
    contact_person: 'Suresh Nair',
    contact_phone: '+91 9414055678',
    service_mode: 'Road / FTL',
    origin_location: 'Pune Chakan Plant',
    destination_location: 'Barmer Refinery Site',
    emp_code: 'EMP-102',
    status: 'Responded',
    priority: 'High',
    estimated_value: 3100000,
    enquiry_date: '2026-11-20',
    closing_date: '2026-12-10',
    follow_up_date: '2026-12-06',
    remarks: 'Technical bid & route survey attached and acknowledged.',
    notify_ram_sir: false,
    states: ['Maharashtra', 'Gujarat', 'Rajasthan'],
  },
  {
    title: 'Textile Machinery Import Customs Clearance & Last Mile',
    client_name: 'Vardhman Looms & Fab',
    contact_person: 'Rakesh Bansal',
    contact_phone: '+91 9810377812',
    service_mode: 'Customs Clearance',
    origin_location: 'Nhava Sheva Port, MH',
    destination_location: 'Ludhiana / Panipat',
    emp_code: 'EMP-104',
    status: 'Pending',
    priority: 'Medium',
    estimated_value: 1450000,
    enquiry_date: '2026-11-30',
    closing_date: '2026-12-07',
    follow_up_date: '2026-12-04',
    remarks: 'HSN classification verification pending with CHA desk.',
    notify_ram_sir: false,
    states: ['Maharashtra', 'Haryana', 'Punjab'],
  },
  {
    title: 'Auto Components Bonded Warehousing & 3PL Fulfillment',
    client_name: 'Kovai Precision Gears',
    contact_person: 'Arvind Subramanian',
    contact_phone: '+91 9840988123',
    service_mode: 'Warehousing & 3PL',
    origin_location: 'Chennai Ennore',
    destination_location: 'Sriperumbudur / Hosur',
    emp_code: 'EMP-105',
    status: 'Awarded',
    priority: 'High',
    estimated_value: 5400000,
    enquiry_date: '2026-11-12',
    closing_date: '2026-11-28',
    follow_up_date: '2026-12-15',
    remarks: 'LOI received. Agreement handover scheduled with operations.',
    notify_ram_sir: true,
    states: ['Tamil Nadu', 'Karnataka'],
  },
  {
    title: 'FMCG Dry Cargo Multimodal Rail + Truck Corridor',
    client_name: 'Shreeji Agro Foods',
    contact_person: 'Deepak Patel',
    contact_phone: '+91 9825044910',
    service_mode: 'Multimodal',
    origin_location: 'Ahmedabad Sanand',
    destination_location: 'Kolkata / Guwahati',
    emp_code: 'EMP-102',
    status: 'Follow-up Required',
    priority: 'Medium',
    estimated_value: 1980000,
    enquiry_date: '2026-11-27',
    closing_date: '2026-12-06',
    follow_up_date: '2026-12-03',
    remarks: 'Client comparing FTL vs container rail transit time.',
    notify_ram_sir: false,
    states: ['Gujarat', 'West Bengal', 'Assam'],
  },
  {
    title: 'Solar Panel Module Port Clearance & Site Delivery',
    client_name: 'SunGrid Renewables India',
    contact_person: 'Nikhil Mehta',
    contact_phone: '+91 9928177654',
    service_mode: 'Sea Freight',
    origin_location: 'Kandla Port, GJ',
    destination_location: 'Bikaner Solar Park',
    emp_code: 'EMP-101',
    status: 'Responded',
    priority: 'Urgent',
    estimated_value: 3650000,
    enquiry_date: '2026-11-29',
    closing_date: '2026-12-04',
    follow_up_date: '2026-12-03',
    remarks: 'Submitted 25-trailer movement schedule and port free-time terms.',
    notify_ram_sir: true,
    states: ['Gujarat', 'Rajasthan'],
  },
  {
    title: 'Electronics Express Air Charter Support (Q4 Peak)',
    client_name: 'VoltEdge Systems Pvt. Ltd.',
    contact_person: 'Ananya Sen',
    contact_phone: '+91 9818566231',
    service_mode: 'Air Freight',
    origin_location: 'IGI Airport Delhi',
    destination_location: 'Noida / Lucknow',
    emp_code: 'EMP-104',
    status: 'Pending',
    priority: 'Medium',
    estimated_value: 1120000,
    enquiry_date: '2026-12-01',
    closing_date: '2026-12-09',
    follow_up_date: '2026-12-04',
    remarks: 'Awaiting final volumetric weight confirmation from shipper.',
    notify_ram_sir: false,
    states: ['Delhi', 'Uttar Pradesh'],
  },
];

export async function seedIfEmpty() {
  const existing = await db.get('SELECT COUNT(*) AS count FROM employees');
  if (Number(existing?.count || 0) > 0) return;

  await db.transaction(async (tx) => {
    const empIdByCode = new Map();
    for (const emp of EMPLOYEES) {
      const id = await tx.insert(
        `INSERT INTO employees (emp_code, name, role, department, state_region, email, phone)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [emp.emp_code, emp.name, emp.role, emp.department, emp.state_region, emp.email, emp.phone]
      );
      empIdByCode.set(emp.emp_code, id);
    }

    for (const item of INITIAL_TENDERS) {
      const enquiryId = await generateNextEnquiryId(2026, tx);
      const employeeId = empIdByCode.get(item.emp_code);

      const tenderId = await tx.insert(
        `INSERT INTO tenders (
          enquiry_id, title, client_name, contact_person, contact_phone,
          service_mode, origin_location, destination_location, employee_id,
          status, priority, estimated_value, enquiry_date, closing_date,
          follow_up_date, remarks, notify_ram_sir
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          enquiryId,
          item.title,
          item.client_name,
          item.contact_person,
          item.contact_phone,
          item.service_mode,
          item.origin_location,
          item.destination_location,
          employeeId,
          item.status,
          item.priority,
          item.estimated_value,
          item.enquiry_date,
          item.closing_date,
          item.follow_up_date,
          item.remarks,
          item.notify_ram_sir,
        ]
      );

      for (const stateName of item.states) {
        await tx.run('INSERT INTO tender_states (tender_id, state_name) VALUES (?, ?)', [
          tenderId,
          stateName,
        ]);
      }

      if (item.notify_ram_sir) {
        const severity =
          item.priority === 'Urgent' ? 'urgent' : item.status === 'Awarded' ? 'info' : 'warning';
        await tx.run(
          `INSERT INTO notifications (tender_id, enquiry_id, recipient, title, message, severity)
           VALUES (?, ?, 'Ram Sir', ?, ?, ?)`,
          [
            tenderId,
            enquiryId,
            `${item.status}: ${item.client_name}`,
            `${enquiryId} (${item.states.join(', ')}) - ${item.title}. Est. INR ${(item.estimated_value / 100000).toFixed(1)}L`,
            severity,
          ]
        );
      }
    }
  });
}
