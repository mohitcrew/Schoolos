package com.sos.communication;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public class CommunicationEntities {

    @Entity @Table(name = "messages")
    public static class MessageEntity {
        @Id private UUID id;
        @Column(name = "tenant_id", nullable = false) private UUID tenantId;
        @Column(name = "target_scope", nullable = false) private String targetScope = "SCHOOL";
        @Column(name = "target_id") private UUID targetId;
        @Column(nullable = false) private String title;
        @Column(nullable = false) private String body;
        @Column(nullable = false) private String channel = "IN_APP";
        @Column(name = "moderation_status", nullable = false) private String moderationStatus = "APPROVED";
        @Column(name = "sender_user_id", nullable = false) private UUID senderUserId;
        @Column(name = "approved_by_user_id") private UUID approvedByUserId;
        @Column(name = "created_at", nullable = false) private Instant createdAt = Instant.now();

        public UUID getId() { return id; } public void setId(UUID id) { this.id = id; }
        public UUID getTenantId() { return tenantId; } public void setTenantId(UUID tenantId) { this.tenantId = tenantId; }
        public String getTargetScope() { return targetScope; } public void setTargetScope(String targetScope) { this.targetScope = targetScope; }
        public UUID getTargetId() { return targetId; } public void setTargetId(UUID targetId) { this.targetId = targetId; }
        public String getTitle() { return title; } public void setTitle(String title) { this.title = title; }
        public String getBody() { return body; } public void setBody(String body) { this.body = body; }
        public String getChannel() { return channel; } public void setChannel(String channel) { this.channel = channel; }
        public String getModerationStatus() { return moderationStatus; } public void setModerationStatus(String moderationStatus) { this.moderationStatus = moderationStatus; }
        public UUID getSenderUserId() { return senderUserId; } public void setSenderUserId(UUID senderUserId) { this.senderUserId = senderUserId; }
        public UUID getApprovedByUserId() { return approvedByUserId; } public void setApprovedByUserId(UUID approvedByUserId) { this.approvedByUserId = approvedByUserId; }
        public Instant getCreatedAt() { return createdAt; } public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    }

    @Entity @Table(name = "notifications")
    public static class NotificationEntity {
        @Id private UUID id;
        @Column(name = "tenant_id", nullable = false) private UUID tenantId;
        @Column(name = "recipient_user_id", nullable = false) private UUID recipientUserId;
        @Column(nullable = false) private String bucket = "INFORMATIONAL";
        @Column(nullable = false) private String channel = "IN_APP";
        @Column(nullable = false) private String title;
        @Column(nullable = false) private String body;
        @Column(name = "action_url") private String actionUrl;
        @Column(name = "read_flag", nullable = false) private boolean readFlag = false;
        @Column(name = "delivery_status", nullable = false) private String deliveryStatus = "DELIVERED";
        @Column(name = "created_at", nullable = false) private Instant createdAt = Instant.now();

        public UUID getId() { return id; } public void setId(UUID id) { this.id = id; }
        public UUID getTenantId() { return tenantId; } public void setTenantId(UUID tenantId) { this.tenantId = tenantId; }
        public UUID getRecipientUserId() { return recipientUserId; } public void setRecipientUserId(UUID recipientUserId) { this.recipientUserId = recipientUserId; }
        public String getBucket() { return bucket; } public void setBucket(String bucket) { this.bucket = bucket; }
        public String getChannel() { return channel; } public void setChannel(String channel) { this.channel = channel; }
        public String getTitle() { return title; } public void setTitle(String title) { this.title = title; }
        public String getBody() { return body; } public void setBody(String body) { this.body = body; }
        public String getActionUrl() { return actionUrl; } public void setActionUrl(String actionUrl) { this.actionUrl = actionUrl; }
        public boolean isReadFlag() { return readFlag; } public void setReadFlag(boolean readFlag) { this.readFlag = readFlag; }
        public String getDeliveryStatus() { return deliveryStatus; } public void setDeliveryStatus(String deliveryStatus) { this.deliveryStatus = deliveryStatus; }
        public Instant getCreatedAt() { return createdAt; } public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    }

    @Entity @Table(name = "consent_forms")
    public static class ConsentFormEntity {
        @Id private UUID id;
        @Column(name = "tenant_id", nullable = false) private UUID tenantId;
        @Column(nullable = false) private String title;
        @Column(nullable = false) private String description;
        @Column(name = "due_date") private LocalDate dueDate;
        @Column(name = "created_at", nullable = false) private Instant createdAt = Instant.now();

        public UUID getId() { return id; } public void setId(UUID id) { this.id = id; }
        public UUID getTenantId() { return tenantId; } public void setTenantId(UUID tenantId) { this.tenantId = tenantId; }
        public String getTitle() { return title; } public void setTitle(String title) { this.title = title; }
        public String getDescription() { return description; } public void setDescription(String description) { this.description = description; }
        public LocalDate getDueDate() { return dueDate; } public void setDueDate(LocalDate dueDate) { this.dueDate = dueDate; }
        public Instant getCreatedAt() { return createdAt; } public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    }

    @Entity @Table(name = "consent_responses")
    public static class ConsentResponseEntity {
        @Id private UUID id;
        @Column(name = "tenant_id", nullable = false) private UUID tenantId;
        @Column(name = "consent_form_id", nullable = false) private UUID consentFormId;
        @Column(name = "student_id", nullable = false) private UUID studentId;
        @Column(name = "guardian_user_id", nullable = false) private UUID guardianUserId;
        @Column(nullable = false) private boolean agreed;
        @Column(name = "responded_at", nullable = false) private Instant respondedAt = Instant.now();

        public UUID getId() { return id; } public void setId(UUID id) { this.id = id; }
        public UUID getTenantId() { return tenantId; } public void setTenantId(UUID tenantId) { this.tenantId = tenantId; }
        public UUID getConsentFormId() { return consentFormId; } public void setConsentFormId(UUID consentFormId) { this.consentFormId = consentFormId; }
        public UUID getStudentId() { return studentId; } public void setStudentId(UUID studentId) { this.studentId = studentId; }
        public UUID getGuardianUserId() { return guardianUserId; } public void setGuardianUserId(UUID guardianUserId) { this.guardianUserId = guardianUserId; }
        public boolean isAgreed() { return agreed; } public void setAgreed(boolean agreed) { this.agreed = agreed; }
        public Instant getRespondedAt() { return respondedAt; } public void setRespondedAt(Instant respondedAt) { this.respondedAt = respondedAt; }
    }
}
