-- V100__row_level_security.sql: PostgreSQL FORCE ROW LEVEL SECURITY for V1 tenant tables

DO $$
DECLARE
    tbl TEXT;
    v1_tables TEXT[] := ARRAY[
        'schools', 'campuses', 'academic_years', 'grades', 'sections', 'subjects', 'holidays',
        'persons', 'users', 'role_assignments', 'user_sessions', 'otp_challenges',
        'students', 'guardians', 'student_guardians', 'staff_members', 'enrollments', 'documents', 'consent_records',
        'admission_leads', 'applications', 'attendance_records', 'attendance_sync_conflicts', 'leave_requests', 'incidents',
        'timetables', 'class_sessions', 'substitute_assignments', 'vehicles', 'transport_routes',
        'student_transport_assignments', 'transport_boarding_events',
        'assignments', 'submissions', 'assessments', 'grades_marks', 'report_cards',
        'fee_plans', 'invoices', 'payments', 'refunds', 'discounts', 'ledger_entries',
        'messages', 'notifications', 'consent_forms', 'consent_responses',
        'automation_rules', 'workflow_tasks', 'student_risk_scores', 'outbox_events',
        'webhooks', 'webhook_deliveries', 'audit_logs', 'ai_jobs'
    ];
BEGIN
    FOREACH tbl IN ARRAY v1_tables LOOP
        EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', tbl);
        EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY', tbl);
        EXECUTE format(
            'CREATE POLICY tenant_isolation_policy ON %I USING (
                COALESCE(current_setting(''app.rls_bypass'', true), '''') = ''on''
                OR tenant_id = NULLIF(current_setting(''app.current_tenant_id'', true), '''')::uuid
            ) WITH CHECK (
                COALESCE(current_setting(''app.rls_bypass'', true), '''') = ''on''
                OR tenant_id = NULLIF(current_setting(''app.current_tenant_id'', true), '''')::uuid
            )', tbl
        );
    END LOOP;
END $$;
