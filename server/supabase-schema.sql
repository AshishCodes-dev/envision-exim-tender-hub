-- Envision Exim Pvt. Ltd. - Enquiry Tender Hub (PostgreSQL / Supabase Schema)

CREATE TABLE IF NOT EXISTS employees (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  emp_code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  department TEXT NOT NULL DEFAULT 'Tender & EXIM',
  state_region TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tenders (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  enquiry_id TEXT UNIQUE,
  title TEXT NOT NULL,
  client_name TEXT NOT NULL,
  contact_person TEXT,
  contact_phone TEXT,
  service_mode TEXT NOT NULL,
  origin_location TEXT NOT NULL,
  destination_location TEXT NOT NULL,
  employee_id BIGINT NOT NULL REFERENCES employees(id) ON DELETE RESTRICT,
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (
    status IN ('Pending', 'Responded', 'Follow-up Required', 'Awarded', 'Closed')
  ),
  priority TEXT NOT NULL DEFAULT 'Medium' CHECK (
    priority IN ('Low', 'Medium', 'High', 'Urgent')
  ),
  estimated_value NUMERIC(14, 2) NOT NULL DEFAULT 0,
  enquiry_date DATE NOT NULL DEFAULT CURRENT_DATE,
  closing_date DATE,
  follow_up_date DATE,
  remarks TEXT,
  notify_ram_sir BOOLEAN NOT NULL DEFAULT FALSE,
  cloud_synced_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tender_states (
  tender_id BIGINT NOT NULL REFERENCES tenders(id) ON DELETE CASCADE,
  state_name TEXT NOT NULL,
  PRIMARY KEY (tender_id, state_name)
);

CREATE TABLE IF NOT EXISTS notifications (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  tender_id BIGINT REFERENCES tenders(id) ON DELETE CASCADE,
  enquiry_id TEXT,
  recipient TEXT NOT NULL DEFAULT 'Ram Sir',
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  severity TEXT NOT NULL DEFAULT 'info' CHECK (severity IN ('info', 'warning', 'urgent')),
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE SEQUENCE IF NOT EXISTS tender_enquiry_seq START WITH 1;

CREATE OR REPLACE FUNCTION set_tender_enquiry_id()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.enquiry_id IS NULL OR NEW.enquiry_id = '' THEN
    NEW.enquiry_id := 'EE-' || TO_CHAR(NOW(), 'YYYY') || '-' || LPAD(NEXTVAL('tender_enquiry_seq')::TEXT, 4, '0');
  END IF;
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_set_tender_enquiry_id ON tenders;
CREATE TRIGGER trg_set_tender_enquiry_id
BEFORE INSERT OR UPDATE ON tenders
FOR EACH ROW
EXECUTE FUNCTION set_tender_enquiry_id();
