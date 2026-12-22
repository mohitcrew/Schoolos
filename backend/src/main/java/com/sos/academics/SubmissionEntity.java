package com.sos.academics;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity @Table(name = "submissions")
public class SubmissionEntity {
    @Id private UUID id;
    @Column(name = "tenant_id", nullable = false) private UUID tenantId;
    @Column(name = "assignment_id", nullable = false) private UUID assignmentId;
    @Column(name = "student_id", nullable = false) private UUID studentId;
    private String content;
    @Column(name = "attachment_key") private String attachmentKey;
    @Column(nullable = false) private String status = "SUBMITTED";
    @Column(name = "marks_awarded") private Integer marksAwarded;
    private String feedback;
    @Column(name = "submitted_at", nullable = false) private Instant submittedAt = Instant.now();

    public UUID getId() { return id; } public void setId(UUID id) { this.id = id; }
    public UUID getTenantId() { return tenantId; } public void setTenantId(UUID tenantId) { this.tenantId = tenantId; }
    public UUID getAssignmentId() { return assignmentId; } public void setAssignmentId(UUID assignmentId) { this.assignmentId = assignmentId; }
    public UUID getStudentId() { return studentId; } public void setStudentId(UUID studentId) { this.studentId = studentId; }
    public String getContent() { return content; } public void setContent(String content) { this.content = content; }
    public String getAttachmentKey() { return attachmentKey; } public void setAttachmentKey(String attachmentKey) { this.attachmentKey = attachmentKey; }
    public String getStatus() { return status; } public void setStatus(String status) { this.status = status; }
    public Integer getMarksAwarded() { return marksAwarded; } public void setMarksAwarded(Integer marksAwarded) { this.marksAwarded = marksAwarded; }
    public String getFeedback() { return feedback; } public void setFeedback(String feedback) { this.feedback = feedback; }
    public Instant getSubmittedAt() { return submittedAt; } public void setSubmittedAt(Instant submittedAt) { this.submittedAt = submittedAt; }
}
