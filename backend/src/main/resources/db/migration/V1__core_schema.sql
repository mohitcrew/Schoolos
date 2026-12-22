-- V1__core_schema.sql: 56 Core Tables for School Operating System

CREATE TABLE tenants (
    id UUID PRIMARY KEY,
    code VARCHAR(64) NOT NULL UNIQUE,
    name VARCHAR(200) NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE schools (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    name VARCHAR(200) NOT NULL,
    board VARCHAR(64) NOT NULL DEFAULT 'CBSE',
    medium VARCHAR(64) NOT NULL DEFAULT 'ENGLISH',
    ai_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    timezone VARCHAR(64) NOT NULL DEFAULT 'Asia/Kolkata',
    currency VARCHAR(16) NOT NULL DEFAULT 'INR',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE campuses (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    school_id UUID NOT NULL REFERENCES schools(id),
    code VARCHAR(64) NOT NULL,
    name VARCHAR(200) NOT NULL,
    address TEXT,
    capacity INT NOT NULL DEFAULT 1000,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE academic_years (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    campus_id UUID REFERENCES campuses(id),
    code VARCHAR(32) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    status VARCHAR(24) NOT NULL DEFAULT 'OPEN',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE grades (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    campus_id UUID REFERENCES campuses(id),
    code VARCHAR(32) NOT NULL,
    name VARCHAR(100) NOT NULL,
    sort_order INT NOT NULL DEFAULT 1
);

CREATE TABLE sections (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    campus_id UUID REFERENCES campuses(id),
    grade_id UUID NOT NULL REFERENCES grades(id),
    name VARCHAR(64) NOT NULL,
    capacity INT NOT NULL DEFAULT 40
);

CREATE TABLE subjects (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    code VARCHAR(32) NOT NULL,
    name VARCHAR(120) NOT NULL,
    elective BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE holidays (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    campus_id UUID REFERENCES campuses(id),
    holiday_date DATE NOT NULL,
    title VARCHAR(160) NOT NULL,
    category VARCHAR(48) NOT NULL DEFAULT 'PUBLIC'
);

CREATE TABLE persons (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    full_name VARCHAR(200) NOT NULL,
    phone VARCHAR(32),
    email VARCHAR(160),
    date_of_birth DATE,
    gender VARCHAR(24),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE users (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    person_id UUID REFERENCES persons(id),
    phone VARCHAR(32),
    email VARCHAR(160),
    password_hash VARCHAR(255),
    active BOOLEAN NOT NULL DEFAULT TRUE,
    mfa_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    last_login_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE roles (
    id UUID PRIMARY KEY,
    code VARCHAR(64) NOT NULL UNIQUE,
    description VARCHAR(255) NOT NULL
);

CREATE TABLE role_assignments (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    user_id UUID NOT NULL REFERENCES users(id),
    role_code VARCHAR(64) NOT NULL,
    campus_id UUID REFERENCES campuses(id),
    section_id UUID REFERENCES sections(id),
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE user_sessions (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    user_id UUID NOT NULL REFERENCES users(id),
    active_role VARCHAR(64) NOT NULL,
    active_campus_id UUID,
    device_label VARCHAR(160),
    ip_address VARCHAR(64),
    revoked BOOLEAN NOT NULL DEFAULT FALSE,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE otp_challenges (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    identifier VARCHAR(160) NOT NULL,
    otp_code VARCHAR(16) NOT NULL,
    verified BOOLEAN NOT NULL DEFAULT FALSE,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE students (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    campus_id UUID REFERENCES campuses(id),
    person_id UUID NOT NULL REFERENCES persons(id),
    admission_no VARCHAR(64) NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
    house_name VARCHAR(64),
    health_notes_restricted TEXT,
    special_needs_restricted TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE guardians (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    person_id UUID NOT NULL REFERENCES persons(id),
    user_id UUID REFERENCES users(id),
    relationship_type VARCHAR(48) NOT NULL DEFAULT 'PARENT',
    primary_fee_payer BOOLEAN NOT NULL DEFAULT TRUE,
    preferred_language VARCHAR(16) NOT NULL DEFAULT 'en'
);

CREATE TABLE student_guardians (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    student_id UUID NOT NULL REFERENCES students(id),
    guardian_id UUID NOT NULL REFERENCES guardians(id),
    is_emergency_contact BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE staff_members (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    campus_id UUID REFERENCES campuses(id),
    person_id UUID NOT NULL REFERENCES persons(id),
    user_id UUID REFERENCES users(id),
    employee_code VARCHAR(64) NOT NULL,
    designation VARCHAR(120) NOT NULL,
    department VARCHAR(120),
    bank_account_restricted VARCHAR(120),
    pan_restricted VARCHAR(32),
    status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
    joined_date DATE
);

CREATE TABLE enrollments (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    student_id UUID NOT NULL REFERENCES students(id),
    academic_year_id UUID NOT NULL REFERENCES academic_years(id),
    grade_id UUID NOT NULL REFERENCES grades(id),
    section_id UUID NOT NULL REFERENCES sections(id),
    roll_number VARCHAR(32),
    status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
    enrolled_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE documents (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    owner_type VARCHAR(48) NOT NULL,
    owner_id UUID NOT NULL,
    doc_type VARCHAR(64) NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    storage_key VARCHAR(512) NOT NULL,
    verified BOOLEAN NOT NULL DEFAULT FALSE,
    expires_on DATE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE consent_records (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    student_id UUID NOT NULL REFERENCES students(id),
    guardian_id UUID REFERENCES guardians(id),
    consent_scope VARCHAR(64) NOT NULL,
    granted BOOLEAN NOT NULL DEFAULT TRUE,
    recorded_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE admission_leads (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    campus_id UUID REFERENCES campuses(id),
    parent_name VARCHAR(200) NOT NULL,
    student_name VARCHAR(200) NOT NULL,
    phone VARCHAR(32) NOT NULL,
    email VARCHAR(160),
    grade_interest VARCHAR(64) NOT NULL,
    source VARCHAR(48) NOT NULL DEFAULT 'WEB',
    status VARCHAR(32) NOT NULL DEFAULT 'NEW',
    lead_score INT NOT NULL DEFAULT 50,
    next_follow_up_at TIMESTAMP WITH TIME ZONE NOT NULL,
    escalated BOOLEAN NOT NULL DEFAULT FALSE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE applications (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    lead_id UUID NOT NULL REFERENCES admission_leads(id),
    application_no VARCHAR(64) NOT NULL,
    evaluation_score INT,
    evaluator_notes TEXT,
    offer_status VARCHAR(32) NOT NULL DEFAULT 'DRAFT',
    offer_amount NUMERIC(12,2),
    docs_verified BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE attendance_records (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    student_id UUID NOT NULL REFERENCES students(id),
    section_id UUID NOT NULL REFERENCES sections(id),
    attendance_date DATE NOT NULL,
    session_type VARCHAR(24) NOT NULL DEFAULT 'MORNING',
    status VARCHAR(24) NOT NULL,
    client_event_id VARCHAR(128) NOT NULL,
    client_updated_at TIMESTAMP WITH TIME ZONE NOT NULL,
    marked_by_user_id UUID NOT NULL,
    remarks VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (tenant_id, client_event_id)
);

CREATE TABLE attendance_sync_conflicts (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    student_id UUID NOT NULL REFERENCES students(id),
    attendance_date DATE NOT NULL,
    session_type VARCHAR(24) NOT NULL,
    client_event_id VARCHAR(128) NOT NULL,
    resolution VARCHAR(64) NOT NULL,
    details TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE leave_requests (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    requester_type VARCHAR(24) NOT NULL,
    subject_id UUID NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    reason TEXT NOT NULL,
    status VARCHAR(24) NOT NULL DEFAULT 'PENDING',
    decided_by_user_id UUID,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE incidents (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    campus_id UUID REFERENCES campuses(id),
    student_id UUID REFERENCES students(id),
    category VARCHAR(64) NOT NULL,
    severity VARCHAR(24) NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    reported_by_user_id UUID NOT NULL,
    parent_notice_approved BOOLEAN NOT NULL DEFAULT FALSE,
    parent_approved_by_user_id UUID,
    status VARCHAR(32) NOT NULL DEFAULT 'OPEN',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE timetables (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    section_id UUID NOT NULL REFERENCES sections(id),
    day_of_week INT NOT NULL,
    period_number INT NOT NULL,
    subject_id UUID REFERENCES subjects(id),
    teacher_staff_id UUID REFERENCES staff_members(id),
    room_name VARCHAR(64)
);

CREATE TABLE class_sessions (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    timetable_id UUID REFERENCES timetables(id),
    section_id UUID NOT NULL REFERENCES sections(id),
    session_date DATE NOT NULL,
    period_number INT NOT NULL,
    subject_name VARCHAR(120) NOT NULL,
    assigned_staff_id UUID REFERENCES staff_members(id),
    status VARCHAR(32) NOT NULL DEFAULT 'SCHEDULED'
);

CREATE TABLE substitute_assignments (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    class_session_id UUID NOT NULL REFERENCES class_sessions(id),
    leave_request_id UUID REFERENCES leave_requests(id),
    substitute_staff_id UUID NOT NULL REFERENCES staff_members(id),
    handover_notes TEXT,
    status VARCHAR(24) NOT NULL DEFAULT 'ASSIGNED',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE vehicles (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    campus_id UUID REFERENCES campuses(id),
    registration_no VARCHAR(48) NOT NULL,
    driver_name VARCHAR(120) NOT NULL,
    driver_phone VARCHAR(32),
    capacity INT NOT NULL DEFAULT 40,
    gps_status VARCHAR(24) NOT NULL DEFAULT 'ONLINE',
    insurance_expiry DATE
);

CREATE TABLE transport_routes (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    vehicle_id UUID REFERENCES vehicles(id),
    route_code VARCHAR(32) NOT NULL,
    name VARCHAR(160) NOT NULL,
    stops_json TEXT NOT NULL DEFAULT '[]',
    delay_minutes INT NOT NULL DEFAULT 0,
    delay_reason VARCHAR(255)
);

CREATE TABLE student_transport_assignments (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    student_id UUID NOT NULL REFERENCES students(id),
    route_id UUID NOT NULL REFERENCES transport_routes(id),
    stop_name VARCHAR(160) NOT NULL,
    pickup_time VARCHAR(32)
);

CREATE TABLE transport_boarding_events (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    student_id UUID NOT NULL REFERENCES students(id),
    route_id UUID NOT NULL REFERENCES transport_routes(id),
    direction VARCHAR(24) NOT NULL,
    stop_name VARCHAR(160) NOT NULL,
    boarded_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE assignments (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    section_id UUID NOT NULL REFERENCES sections(id),
    subject_id UUID REFERENCES subjects(id),
    title VARCHAR(200) NOT NULL,
    instructions TEXT,
    due_at TIMESTAMP WITH TIME ZONE NOT NULL,
    max_marks INT NOT NULL DEFAULT 10,
    created_by_user_id UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE submissions (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    assignment_id UUID NOT NULL REFERENCES assignments(id),
    student_id UUID NOT NULL REFERENCES students(id),
    content TEXT,
    attachment_key VARCHAR(512),
    status VARCHAR(24) NOT NULL DEFAULT 'SUBMITTED',
    marks_awarded INT,
    feedback TEXT,
    submitted_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE assessments (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    section_id UUID NOT NULL REFERENCES sections(id),
    subject_id UUID REFERENCES subjects(id),
    title VARCHAR(200) NOT NULL,
    exam_date DATE NOT NULL,
    max_marks NUMERIC(8,2) NOT NULL DEFAULT 100.00
);

CREATE TABLE grades_marks (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    assessment_id UUID NOT NULL REFERENCES assessments(id),
    student_id UUID NOT NULL REFERENCES students(id),
    marks_obtained NUMERIC(8,2) NOT NULL,
    remarks VARCHAR(255)
);

CREATE TABLE report_cards (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    student_id UUID NOT NULL REFERENCES students(id),
    academic_year_id UUID NOT NULL REFERENCES academic_years(id),
    term_name VARCHAR(64) NOT NULL,
    total_percentage NUMERIC(5,2) NOT NULL DEFAULT 0,
    narrative_draft TEXT,
    ai_assisted BOOLEAN NOT NULL DEFAULT FALSE,
    status VARCHAR(24) NOT NULL DEFAULT 'DRAFT',
    published_by_user_id UUID,
    published_at TIMESTAMP WITH TIME ZONE
);

CREATE TABLE fee_plans (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    academic_year_id UUID REFERENCES academic_years(id),
    name VARCHAR(160) NOT NULL,
    amount NUMERIC(12,2) NOT NULL,
    frequency VARCHAR(32) NOT NULL DEFAULT 'TERM',
    late_fee_per_day NUMERIC(10,2) NOT NULL DEFAULT 0
);

CREATE TABLE invoices (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    student_id UUID NOT NULL REFERENCES students(id),
    fee_plan_id UUID REFERENCES fee_plans(id),
    invoice_no VARCHAR(64) NOT NULL,
    amount NUMERIC(12,2) NOT NULL,
    discount_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
    paid_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
    due_date DATE NOT NULL,
    status VARCHAR(24) NOT NULL DEFAULT 'PENDING',
    escalation_stage INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE payments (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    invoice_id UUID NOT NULL REFERENCES invoices(id),
    student_id UUID NOT NULL REFERENCES students(id),
    amount NUMERIC(12,2) NOT NULL,
    method VARCHAR(32) NOT NULL,
    status VARCHAR(24) NOT NULL DEFAULT 'SUCCEEDED',
    receipt_no VARCHAR(64),
    idempotency_key VARCHAR(128) NOT NULL,
    gateway_ref VARCHAR(128),
    reconciled BOOLEAN NOT NULL DEFAULT FALSE,
    paid_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (tenant_id, idempotency_key)
);

CREATE TABLE refunds (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    payment_id UUID NOT NULL REFERENCES payments(id),
    invoice_id UUID NOT NULL REFERENCES invoices(id),
    amount NUMERIC(12,2) NOT NULL,
    reason TEXT NOT NULL,
    status VARCHAR(24) NOT NULL DEFAULT 'REQUESTED',
    requested_by_user_id UUID NOT NULL,
    decided_by_user_id UUID,
    decided_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE discounts (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    invoice_id UUID NOT NULL REFERENCES invoices(id),
    amount NUMERIC(12,2) NOT NULL,
    reason TEXT NOT NULL,
    status VARCHAR(24) NOT NULL DEFAULT 'REQUESTED',
    requested_by_user_id UUID NOT NULL,
    decided_by_user_id UUID,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE ledger_entries (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    student_id UUID NOT NULL REFERENCES students(id),
    invoice_id UUID REFERENCES invoices(id),
    entry_type VARCHAR(32) NOT NULL,
    amount NUMERIC(12,2) NOT NULL,
    reference_id UUID,
    description VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE messages (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    target_scope VARCHAR(48) NOT NULL DEFAULT 'SCHOOL',
    target_id UUID,
    title VARCHAR(200) NOT NULL,
    body TEXT NOT NULL,
    channel VARCHAR(32) NOT NULL DEFAULT 'IN_APP',
    moderation_status VARCHAR(24) NOT NULL DEFAULT 'APPROVED',
    sender_user_id UUID NOT NULL,
    approved_by_user_id UUID,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE notifications (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    recipient_user_id UUID NOT NULL,
    bucket VARCHAR(32) NOT NULL DEFAULT 'INFORMATIONAL',
    channel VARCHAR(32) NOT NULL DEFAULT 'IN_APP',
    title VARCHAR(200) NOT NULL,
    body TEXT NOT NULL,
    action_url VARCHAR(255),
    read_flag BOOLEAN NOT NULL DEFAULT FALSE,
    delivery_status VARCHAR(32) NOT NULL DEFAULT 'DELIVERED',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE consent_forms (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    due_date DATE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE consent_responses (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    consent_form_id UUID NOT NULL REFERENCES consent_forms(id),
    student_id UUID NOT NULL REFERENCES students(id),
    guardian_user_id UUID NOT NULL,
    agreed BOOLEAN NOT NULL,
    responded_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE automation_rules (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    name VARCHAR(160) NOT NULL,
    trigger_event VARCHAR(96) NOT NULL,
    condition_json TEXT NOT NULL DEFAULT '{}',
    action_json TEXT NOT NULL DEFAULT '{}',
    owner_role VARCHAR(64) NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE workflow_tasks (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    task_type VARCHAR(64) NOT NULL,
    title VARCHAR(220) NOT NULL,
    assigned_role VARCHAR(64) NOT NULL,
    priority VARCHAR(24) NOT NULL DEFAULT 'MEDIUM',
    status VARCHAR(24) NOT NULL DEFAULT 'OPEN',
    entity_type VARCHAR(64),
    entity_id UUID,
    due_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE student_risk_scores (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    student_id UUID NOT NULL REFERENCES students(id),
    score INT NOT NULL DEFAULT 0,
    risk_level VARCHAR(24) NOT NULL DEFAULT 'LOW',
    absences_10d INT NOT NULL DEFAULT 0,
    appealed BOOLEAN NOT NULL DEFAULT FALSE,
    appeal_notes TEXT,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE outbox_events (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    event_type VARCHAR(96) NOT NULL,
    payload_json TEXT NOT NULL,
    processed BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    processed_at TIMESTAMP WITH TIME ZONE
);

CREATE TABLE webhooks (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    target_url VARCHAR(512) NOT NULL,
    event_pattern VARCHAR(96) NOT NULL DEFAULT '*',
    signing_secret VARCHAR(128) NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE webhook_deliveries (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    webhook_id UUID NOT NULL REFERENCES webhooks(id),
    outbox_event_id UUID NOT NULL REFERENCES outbox_events(id),
    status VARCHAR(32) NOT NULL,
    attempts INT NOT NULL DEFAULT 1,
    delivered_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE audit_logs (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    actor_user_id UUID,
    actor_role VARCHAR(64),
    action VARCHAR(96) NOT NULL,
    entity_type VARCHAR(64) NOT NULL,
    entity_id UUID,
    before_json TEXT,
    after_json TEXT,
    ip_address VARCHAR(64),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE ai_jobs (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    school_id UUID NOT NULL REFERENCES schools(id),
    job_type VARCHAR(64) NOT NULL,
    input_summary TEXT NOT NULL,
    output_draft TEXT NOT NULL,
    citations_json TEXT NOT NULL DEFAULT '[]',
    status VARCHAR(32) NOT NULL DEFAULT 'PENDING_APPROVAL',
    requested_by_user_id UUID NOT NULL,
    approved_by_user_id UUID,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);
