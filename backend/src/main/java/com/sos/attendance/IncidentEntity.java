package com.sos.attendance;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "incidents")
public class IncidentEntity {
    @Id
    private UUID id;
    @Column(name = "tenant_id", nullable = false)
    private UUID tenantId;
    @Column(name = "campus_id")
    private UUID campusId;
    @Column(name = "student_id")
    private UUID studentId;
    @Column(nullable = false)
    private String category;
    @Column(nullable = false)
    private String severity;
    @Column(nullable = false)
    private String title;
    @Column(nullable = false)
    private String description;
    @Column(name = "reported_by_user_id", nullable = false)
    private UUID reportedByUserId;
    @Column(name = "parent_notice_approved", nullable = false)
    private boolean parentNoticeApproved = false;
    @Column(name = "parent_approved_by_user_id")
    private UUID parentApprovedByUserId;
    @Column(nullable = false)
    private String status = "OPEN";
    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public UUID getTenantId() { return tenantId; }
    public void setTenantId(UUID tenantId) { this.tenantId = tenantId; }
    public UUID getCampusId() { return campusId; }
    public void setCampusId(UUID campusId) { this.campusId = campusId; }
    public UUID getStudentId() { return studentId; }
    public void setStudentId(UUID studentId) { this.studentId = studentId; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getSeverity() { return severity; }
    public void setSeverity(String severity) { this.severity = severity; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public UUID getReportedByUserId() { return reportedByUserId; }
    public void setReportedByUserId(UUID reportedByUserId) { this.reportedByUserId = reportedByUserId; }
    public boolean isParentNoticeApproved() { return parentNoticeApproved; }
    public void setParentNoticeApproved(boolean parentNoticeApproved) { this.parentNoticeApproved = parentNoticeApproved; }
    public UUID getParentApprovedByUserId() { return parentApprovedByUserId; }
    public void setParentApprovedByUserId(UUID parentApprovedByUserId) { this.parentApprovedByUserId = parentApprovedByUserId; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
