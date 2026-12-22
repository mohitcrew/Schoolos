-- V4__phase3_academics_portal.sql: 6 Tables for Lesson Plans, Curriculum, Remediation & Surveys

CREATE TABLE lesson_plans (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    section_id UUID NOT NULL REFERENCES sections(id),
    subject_id UUID REFERENCES subjects(id),
    plan_date DATE NOT NULL,
    objectives TEXT NOT NULL,
    plan_content TEXT NOT NULL,
    ai_assisted BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE curriculum_units (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    grade_id UUID NOT NULL REFERENCES grades(id),
    subject_id UUID REFERENCES subjects(id),
    title VARCHAR(200) NOT NULL,
    total_lessons INT NOT NULL DEFAULT 10,
    completed_lessons INT NOT NULL DEFAULT 0
);

CREATE TABLE remediation_groups (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    section_id UUID NOT NULL REFERENCES sections(id),
    focus_area VARCHAR(200) NOT NULL,
    mentor_name VARCHAR(160) NOT NULL,
    student_ids_csv TEXT NOT NULL
);

CREATE TABLE message_templates (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    name VARCHAR(120) NOT NULL,
    channel VARCHAR(32) NOT NULL DEFAULT 'WHATSAPP',
    body_template TEXT NOT NULL
);

CREATE TABLE school_surveys (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    title VARCHAR(200) NOT NULL,
    questions_json TEXT NOT NULL DEFAULT '[]',
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE survey_responses (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    survey_id UUID NOT NULL REFERENCES school_surveys(id),
    respondent_user_id UUID NOT NULL,
    answers_json TEXT NOT NULL,
    submitted_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);
