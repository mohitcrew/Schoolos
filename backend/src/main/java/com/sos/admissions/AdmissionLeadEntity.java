package com.sos.admissions;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "admission_leads")
public class AdmissionLeadEntity {
    @Id
    private UUID id;
    @Column(name = "tenant_id", nullable = false)
    private UUID tenantId;
    @Column(name = "campus_id")
    private UUID campusId;
    @Column(name = "parent_name", nullable = false)
    private String parentName;
    @Column(name = "student_name", nullable = false)
    private String studentName;
    @Column(nullable = false)
    private String phone;
    private String email;
    @Column(name = "grade_interest", nullable = false)
    private String gradeInterest;
    @Column(nullable = false)
    private String source = "WEB";
    @Column(nullable = false)
    private String status = "NEW";
    @Column(name = "lead_score", nullable = false)
    private int leadScore = 50;
    @Column(name = "next_follow_up_at", nullable = false)
    private Instant nextFollowUpAt;
    @Column(nullable = false)
    private boolean escalated = false;
    private String notes;
    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public UUID getTenantId() { return tenantId; }
    public void setTenantId(UUID tenantId) { this.tenantId = tenantId; }
    public UUID getCampusId() { return campusId; }
    public void setCampusId(UUID campusId) { this.campusId = campusId; }
    public String getParentName() { return parentName; }
    public void setParentName(String parentName) { this.parentName = parentName; }
    public String getStudentName() { return studentName; }
    public void setStudentName(String studentName) { this.studentName = studentName; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getGradeInterest() { return gradeInterest; }
    public void setGradeInterest(String gradeInterest) { this.gradeInterest = gradeInterest; }
    public String getSource() { return source; }
    public void setSource(String source) { this.source = source; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public int getLeadScore() { return leadScore; }
    public void setLeadScore(int leadScore) { this.leadScore = leadScore; }
    public Instant getNextFollowUpAt() { return nextFollowUpAt; }
    public void setNextFollowUpAt(Instant nextFollowUpAt) { this.nextFollowUpAt = nextFollowUpAt; }
    public boolean isEscalated() { return escalated; }
    public void setEscalated(boolean escalated) { this.escalated = escalated; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
