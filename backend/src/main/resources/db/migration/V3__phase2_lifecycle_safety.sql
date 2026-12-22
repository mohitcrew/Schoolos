-- V3__phase2_lifecycle_safety.sql: 9 Tables for Counseling, Alumni, Campus Access & Leadership Reviews

CREATE TABLE counselor_cases (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    student_id UUID NOT NULL REFERENCES students(id),
    counselor_user_id UUID NOT NULL,
    title VARCHAR(200) NOT NULL,
    intervention_plan TEXT NOT NULL,
    status VARCHAR(24) NOT NULL DEFAULT 'OPEN',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE alumni_records (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    student_id UUID NOT NULL REFERENCES students(id),
    graduation_year VARCHAR(16) NOT NULL,
    current_institution VARCHAR(200),
    email VARCHAR(160),
    phone VARCHAR(32)
);

CREATE TABLE alumni_campaigns (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    title VARCHAR(200) NOT NULL,
    channel VARCHAR(32) NOT NULL DEFAULT 'EMAIL',
    sent_count INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE campus_access_events (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    person_id UUID NOT NULL REFERENCES persons(id),
    direction VARCHAR(16) NOT NULL,
    gate_name VARCHAR(96) NOT NULL,
    occurred_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE hardware_devices (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    campus_id UUID REFERENCES campuses(id),
    device_type VARCHAR(48) NOT NULL,
    serial_no VARCHAR(96) NOT NULL,
    status VARCHAR(24) NOT NULL DEFAULT 'ONLINE',
    last_heartbeat_at TIMESTAMP WITH TIME ZONE
);

CREATE TABLE emergency_broadcasts (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    campus_id UUID REFERENCES campuses(id),
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    triggered_by_user_id UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE safety_policies (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    title VARCHAR(200) NOT NULL,
    policy_text TEXT NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE leadership_reviews (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    campus_id UUID REFERENCES campuses(id),
    title VARCHAR(200) NOT NULL,
    agenda_json TEXT NOT NULL DEFAULT '[]',
    action_items_json TEXT NOT NULL DEFAULT '[]',
    review_date DATE NOT NULL
);

CREATE TABLE scheduled_reports (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    report_type VARCHAR(64) NOT NULL,
    cron_expr VARCHAR(64) NOT NULL,
    recipients_csv TEXT NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE
);
