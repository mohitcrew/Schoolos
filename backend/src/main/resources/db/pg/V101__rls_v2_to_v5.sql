-- V101__rls_v2_to_v5.sql: Closes PRD Section 10 RLS gap for all V2-V5 tenant_id-scoped tables

DO $$
DECLARE
    tbl TEXT;
    v2_to_v5_tables TEXT[] := ARRAY[
        'school_site_configs', 'school_events', 'school_event_rsvps', 'school_news',
        'platform_support_tickets', 'tenant_integrations', 'tenant_api_keys', 'sync_jobs',
        'role_delegations', 'tenant_feature_flags', 'data_retention_policies', 'backup_snapshots',
        'data_subject_requests', 'saas_subscriptions', 'user_preferences',
        'counselor_cases', 'alumni_records', 'alumni_campaigns', 'campus_access_events',
        'hardware_devices', 'emergency_broadcasts', 'safety_policies', 'leadership_reviews', 'scheduled_reports',
        'lesson_plans', 'curriculum_units', 'remediation_groups', 'message_templates',
        'school_surveys', 'survey_responses',
        'admission_waitlists', 'expense_records', 'procurement_requests', 'vendor_payments',
        'hostel_rooms', 'hostel_logs', 'library_items', 'inventory_items', 'asset_items',
        'vendors_directory', 'vendor_work_orders', 'campus_visitors', 'job_openings',
        'job_candidates', 'staff_appraisals', 'payroll_records', 'question_bank_items',
        'online_quizzes', 'academic_configs', 'custom_saved_items'
    ];
BEGIN
    FOREACH tbl IN ARRAY v2_to_v5_tables LOOP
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
