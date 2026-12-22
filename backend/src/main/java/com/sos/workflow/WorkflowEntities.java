package com.sos.workflow;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

public class WorkflowEntities {

    @Entity @Table(name = "outbox_events")
    public static class OutboxEventEntity {
        @Id private UUID id;
        @Column(name = "tenant_id", nullable = false) private UUID tenantId;
        @Column(name = "event_type", nullable = false) private String eventType;
        @Column(name = "payload_json", nullable = false) private String payloadJson;
        @Column(nullable = false) private boolean processed = false;
        @Column(name = "created_at", nullable = false) private Instant createdAt = Instant.now();
        @Column(name = "processed_at") private Instant processedAt;

        public UUID getId() { return id; } public void setId(UUID id) { this.id = id; }
        public UUID getTenantId() { return tenantId; } public void setTenantId(UUID tenantId) { this.tenantId = tenantId; }
        public String getEventType() { return eventType; } public void setEventType(String eventType) { this.eventType = eventType; }
        public String getPayloadJson() { return payloadJson; } public void setPayloadJson(String payloadJson) { this.payloadJson = payloadJson; }
        public boolean isProcessed() { return processed; } public void setProcessed(boolean processed) { this.processed = processed; }
        public Instant getCreatedAt() { return createdAt; } public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
        public Instant getProcessedAt() { return processedAt; } public void setProcessedAt(Instant processedAt) { this.processedAt = processedAt; }
    }

    @Entity @Table(name = "workflow_tasks")
    public static class WorkflowTaskEntity {
        @Id private UUID id;
        @Column(name = "tenant_id", nullable = false) private UUID tenantId;
        @Column(name = "task_type", nullable = false) private String taskType;
        @Column(nullable = false) private String title;
        @Column(name = "assigned_role", nullable = false) private String assignedRole;
        @Column(nullable = false) private String priority = "MEDIUM";
        @Column(nullable = false) private String status = "OPEN";
        @Column(name = "entity_type") private String entityType;
        @Column(name = "entity_id") private UUID entityId;
        @Column(name = "due_at", nullable = false) private Instant dueAt;
        @Column(name = "created_at", nullable = false) private Instant createdAt = Instant.now();

        public UUID getId() { return id; } public void setId(UUID id) { this.id = id; }
        public UUID getTenantId() { return tenantId; } public void setTenantId(UUID tenantId) { this.tenantId = tenantId; }
        public String getTaskType() { return taskType; } public void setTaskType(String taskType) { this.taskType = taskType; }
        public String getTitle() { return title; } public void setTitle(String title) { this.title = title; }
        public String getAssignedRole() { return assignedRole; } public void setAssignedRole(String assignedRole) { this.assignedRole = assignedRole; }
        public String getPriority() { return priority; } public void setPriority(String priority) { this.priority = priority; }
        public String getStatus() { return status; } public void setStatus(String status) { this.status = status; }
        public String getEntityType() { return entityType; } public void setEntityType(String entityType) { this.entityType = entityType; }
        public UUID getEntityId() { return entityId; } public void setEntityId(UUID entityId) { this.entityId = entityId; }
        public Instant getDueAt() { return dueAt; } public void setDueAt(Instant dueAt) { this.dueAt = dueAt; }
        public Instant getCreatedAt() { return createdAt; } public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    }

    @Entity @Table(name = "student_risk_scores")
    public static class StudentRiskScoreEntity {
        @Id private UUID id;
        @Column(name = "tenant_id", nullable = false) private UUID tenantId;
        @Column(name = "student_id", nullable = false) private UUID studentId;
        @Column(nullable = false) private int score = 0;
        @Column(name = "risk_level", nullable = false) private String riskLevel = "LOW";
        @Column(name = "absences_10d", nullable = false) private int absences10d = 0;
        @Column(nullable = false) private boolean appealed = false;
        @Column(name = "appeal_notes") private String appealNotes;
        @Column(name = "updated_at", nullable = false) private Instant updatedAt = Instant.now();

        public UUID getId() { return id; } public void setId(UUID id) { this.id = id; }
        public UUID getTenantId() { return tenantId; } public void setTenantId(UUID tenantId) { this.tenantId = tenantId; }
        public UUID getStudentId() { return studentId; } public void setStudentId(UUID studentId) { this.studentId = studentId; }
        public int getScore() { return score; } public void setScore(int score) { this.score = score; }
        public String getRiskLevel() { return riskLevel; } public void setRiskLevel(String riskLevel) { this.riskLevel = riskLevel; }
        public int getAbsences10d() { return absences10d; } public void setAbsences10d(int absences10d) { this.absences10d = absences10d; }
        public boolean isAppealed() { return appealed; } public void setAppealed(boolean appealed) { this.appealed = appealed; }
        public String getAppealNotes() { return appealNotes; } public void setAppealNotes(String appealNotes) { this.appealNotes = appealNotes; }
        public Instant getUpdatedAt() { return updatedAt; } public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
    }

    @Entity @Table(name = "automation_rules")
    public static class AutomationRuleEntity {
        @Id private UUID id;
        @Column(name = "tenant_id", nullable = false) private UUID tenantId;
        @Column(nullable = false) private String name;
        @Column(name = "trigger_event", nullable = false) private String triggerEvent;
        @Column(name = "condition_json", nullable = false) private String conditionJson = "{}";
        @Column(name = "action_json", nullable = false) private String actionJson = "{}";
        @Column(name = "owner_role", nullable = false) private String ownerRole;
        @Column(nullable = false) private boolean active = true;

        public UUID getId() { return id; } public void setId(UUID id) { this.id = id; }
        public UUID getTenantId() { return tenantId; } public void setTenantId(UUID tenantId) { this.tenantId = tenantId; }
        public String getName() { return name; } public void setName(String name) { this.name = name; }
        public String getTriggerEvent() { return triggerEvent; } public void setTriggerEvent(String triggerEvent) { this.triggerEvent = triggerEvent; }
        public String getConditionJson() { return conditionJson; } public void setConditionJson(String conditionJson) { this.conditionJson = conditionJson; }
        public String getActionJson() { return actionJson; } public void setActionJson(String actionJson) { this.actionJson = actionJson; }
        public String getOwnerRole() { return ownerRole; } public void setOwnerRole(String ownerRole) { this.ownerRole = ownerRole; }
        public boolean isActive() { return active; } public void setActive(boolean active) { this.active = active; }
    }

    @Entity @Table(name = "audit_logs")
    public static class AuditLogEntity {
        @Id private UUID id;
        @Column(name = "tenant_id", nullable = false) private UUID tenantId;
        @Column(name = "actor_user_id") private UUID actorUserId;
        @Column(name = "actor_role") private String actorRole;
        @Column(nullable = false) private String action;
        @Column(name = "entity_type", nullable = false) private String entityType;
        @Column(name = "entity_id") private UUID entityId;
        @Column(name = "before_json") private String beforeJson;
        @Column(name = "after_json") private String afterJson;
        @Column(name = "ip_address") private String ipAddress;
        @Column(name = "created_at", nullable = false) private Instant createdAt = Instant.now();

        public UUID getId() { return id; } public void setId(UUID id) { this.id = id; }
        public UUID getTenantId() { return tenantId; } public void setTenantId(UUID tenantId) { this.tenantId = tenantId; }
        public UUID getActorUserId() { return actorUserId; } public void setActorUserId(UUID actorUserId) { this.actorUserId = actorUserId; }
        public String getActorRole() { return actorRole; } public void setActorRole(String actorRole) { this.actorRole = actorRole; }
        public String getAction() { return action; } public void setAction(String action) { this.action = action; }
        public String getEntityType() { return entityType; } public void setEntityType(String entityType) { this.entityType = entityType; }
        public UUID getEntityId() { return entityId; } public void setEntityId(UUID entityId) { this.entityId = entityId; }
        public String getBeforeJson() { return beforeJson; } public void setBeforeJson(String beforeJson) { this.beforeJson = beforeJson; }
        public String getAfterJson() { return afterJson; } public void setAfterJson(String afterJson) { this.afterJson = afterJson; }
        public String getIpAddress() { return ipAddress; } public void setIpAddress(String ipAddress) { this.ipAddress = ipAddress; }
        public Instant getCreatedAt() { return createdAt; } public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    }

    @Entity @Table(name = "ai_jobs")
    public static class AiJobEntity {
        @Id private UUID id;
        @Column(name = "tenant_id", nullable = false) private UUID tenantId;
        @Column(name = "school_id", nullable = false) private UUID schoolId;
        @Column(name = "job_type", nullable = false) private String jobType;
        @Column(name = "input_summary", nullable = false) private String inputSummary;
        @Column(name = "output_draft", nullable = false) private String outputDraft;
        @Column(name = "citations_json", nullable = false) private String citationsJson = "[]";
        @Column(nullable = false) private String status = "PENDING_APPROVAL";
        @Column(name = "requested_by_user_id", nullable = false) private UUID requestedByUserId;
        @Column(name = "approved_by_user_id") private UUID approvedByUserId;
        @Column(name = "created_at", nullable = false) private Instant createdAt = Instant.now();

        public UUID getId() { return id; } public void setId(UUID id) { this.id = id; }
        public UUID getTenantId() { return tenantId; } public void setTenantId(UUID tenantId) { this.tenantId = tenantId; }
        public UUID getSchoolId() { return schoolId; } public void setSchoolId(UUID schoolId) { this.schoolId = schoolId; }
        public String getJobType() { return jobType; } public void setJobType(String jobType) { this.jobType = jobType; }
        public String getInputSummary() { return inputSummary; } public void setInputSummary(String inputSummary) { this.inputSummary = inputSummary; }
        public String getOutputDraft() { return outputDraft; } public void setOutputDraft(String outputDraft) { this.outputDraft = outputDraft; }
        public String getCitationsJson() { return citationsJson; } public void setCitationsJson(String citationsJson) { this.citationsJson = citationsJson; }
        public String getStatus() { return status; } public void setStatus(String status) { this.status = status; }
        public UUID getRequestedByUserId() { return requestedByUserId; } public void setRequestedByUserId(UUID requestedByUserId) { this.requestedByUserId = requestedByUserId; }
        public UUID getApprovedByUserId() { return approvedByUserId; } public void setApprovedByUserId(UUID approvedByUserId) { this.approvedByUserId = approvedByUserId; }
        public Instant getCreatedAt() { return createdAt; } public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    }
}
