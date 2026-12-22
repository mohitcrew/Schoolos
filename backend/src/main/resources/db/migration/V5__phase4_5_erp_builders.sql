-- V5__phase4_5_erp_builders.sql: 20 Tables for ERP Extensions & Custom Builders

CREATE TABLE admission_waitlists (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    lead_id UUID NOT NULL REFERENCES admission_leads(id),
    grade_interest VARCHAR(64) NOT NULL,
    priority_rank INT NOT NULL DEFAULT 1,
    status VARCHAR(24) NOT NULL DEFAULT 'WAITING'
);

CREATE TABLE expense_records (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    category VARCHAR(64) NOT NULL,
    amount NUMERIC(12,2) NOT NULL,
    description TEXT NOT NULL,
    status VARCHAR(24) NOT NULL DEFAULT 'REQUESTED',
    requested_by_user_id UUID NOT NULL,
    decided_by_user_id UUID,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE procurement_requests (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    item_name VARCHAR(200) NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    estimated_cost NUMERIC(12,2) NOT NULL,
    status VARCHAR(24) NOT NULL DEFAULT 'REQUESTED'
);

CREATE TABLE vendor_payments (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    vendor_name VARCHAR(160) NOT NULL,
    amount NUMERIC(12,2) NOT NULL,
    reference_no VARCHAR(96),
    paid_on DATE NOT NULL
);

CREATE TABLE hostel_rooms (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    room_no VARCHAR(32) NOT NULL,
    capacity INT NOT NULL DEFAULT 4,
    occupied_count INT NOT NULL DEFAULT 0,
    warden_name VARCHAR(120)
);

CREATE TABLE hostel_logs (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    room_id UUID REFERENCES hostel_rooms(id),
    student_id UUID REFERENCES students(id),
    log_type VARCHAR(32) NOT NULL,
    notes TEXT,
    logged_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE library_items (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    isbn VARCHAR(64),
    title VARCHAR(200) NOT NULL,
    copy_code VARCHAR(64) NOT NULL,
    available BOOLEAN NOT NULL DEFAULT TRUE,
    borrowed_by_student_id UUID,
    due_date DATE
);

CREATE TABLE inventory_items (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    sku VARCHAR(64) NOT NULL,
    name VARCHAR(160) NOT NULL,
    quantity INT NOT NULL DEFAULT 0,
    min_threshold INT NOT NULL DEFAULT 10
);

CREATE TABLE asset_items (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    asset_tag VARCHAR(64) NOT NULL,
    name VARCHAR(160) NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
    next_maintenance_date DATE
);

CREATE TABLE vendors_directory (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    name VARCHAR(160) NOT NULL,
    category VARCHAR(64) NOT NULL,
    phone VARCHAR(32) NOT NULL
);

CREATE TABLE vendor_work_orders (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    vendor_id UUID NOT NULL REFERENCES vendors_directory(id),
    title VARCHAR(200) NOT NULL,
    status VARCHAR(24) NOT NULL DEFAULT 'OPEN',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE campus_visitors (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    visitor_name VARCHAR(160) NOT NULL,
    phone VARCHAR(32) NOT NULL,
    purpose VARCHAR(200) NOT NULL,
    host_name VARCHAR(160),
    checked_in_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    checked_out_at TIMESTAMP WITH TIME ZONE
);

CREATE TABLE job_openings (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    title VARCHAR(160) NOT NULL,
    department VARCHAR(120) NOT NULL,
    status VARCHAR(24) NOT NULL DEFAULT 'OPEN'
);

CREATE TABLE job_candidates (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    opening_id UUID NOT NULL REFERENCES job_openings(id),
    candidate_name VARCHAR(160) NOT NULL,
    phone VARCHAR(32) NOT NULL,
    stage VARCHAR(32) NOT NULL DEFAULT 'APPLIED'
);

CREATE TABLE staff_appraisals (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    staff_id UUID NOT NULL REFERENCES staff_members(id),
    cycle_name VARCHAR(64) NOT NULL,
    goals_summary TEXT NOT NULL,
    rating INT NOT NULL DEFAULT 4,
    reviewer_notes TEXT
);

CREATE TABLE payroll_records (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    staff_id UUID NOT NULL REFERENCES staff_members(id),
    pay_month VARCHAR(16) NOT NULL,
    gross_amount NUMERIC(12,2) NOT NULL,
    deductions NUMERIC(12,2) NOT NULL DEFAULT 0,
    net_amount NUMERIC(12,2) NOT NULL
);

CREATE TABLE question_bank_items (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    subject_id UUID REFERENCES subjects(id),
    topic VARCHAR(120) NOT NULL,
    difficulty VARCHAR(24) NOT NULL DEFAULT 'MEDIUM',
    question_text TEXT NOT NULL,
    correct_answer TEXT NOT NULL
);

CREATE TABLE online_quizzes (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    section_id UUID NOT NULL REFERENCES sections(id),
    title VARCHAR(200) NOT NULL,
    max_marks INT NOT NULL DEFAULT 20,
    duration_minutes INT NOT NULL DEFAULT 30
);

CREATE TABLE academic_configs (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    rubrics_json TEXT NOT NULL DEFAULT '{}',
    competencies_json TEXT NOT NULL DEFAULT '[]',
    electives_csv VARCHAR(500) NOT NULL DEFAULT 'Robotics,Classical Music,Debate,Painting',
    houses_csv VARCHAR(500) NOT NULL DEFAULT 'Takshashila,Nalanda,Vikramshila,Ujjain',
    report_template_layout VARCHAR(64) NOT NULL DEFAULT 'STANDARD_CBSE_A4'
);

CREATE TABLE custom_saved_items (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    item_type VARCHAR(48) NOT NULL,
    title VARCHAR(160) NOT NULL,
    config_json TEXT NOT NULL DEFAULT '{}'
);
