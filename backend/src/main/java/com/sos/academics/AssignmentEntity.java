package com.sos.academics;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Entity @Table(name = "assignments")
public class AssignmentEntity {
    @Id private UUID id;
    @Column(name = "tenant_id", nullable = false) private UUID tenantId;
    @Column(name = "section_id", nullable = false) private UUID sectionId;
    @Column(name = "subject_id") private UUID subjectId;
    @Column(nullable = false) private String title;
    private String instructions;
    @Column(name = "due_at", nullable = false) private Instant dueAt;
    @Column(name = "max_marks", nullable = false) private int maxMarks = 10;
    @Column(name = "created_by_user_id", nullable = false) private UUID createdByUserId;
    @Column(name = "created_at", nullable = false) private Instant createdAt = Instant.now();

    public UUID getId() { return id; } public void setId(UUID id) { this.id = id; }
    public UUID getTenantId() { return tenantId; } public void setTenantId(UUID tenantId) { this.tenantId = tenantId; }
    public UUID getSectionId() { return sectionId; } public void setSectionId(UUID sectionId) { this.sectionId = sectionId; }
    public UUID getSubjectId() { return subjectId; } public void setSubjectId(UUID subjectId) { this.subjectId = subjectId; }
    public String getTitle() { return title; } public void setTitle(String title) { this.title = title; }
    public String getInstructions() { return instructions; } public void setInstructions(String instructions) { this.instructions = instructions; }
    public Instant getDueAt() { return dueAt; } public void setDueAt(Instant dueAt) { this.dueAt = dueAt; }
    public int getMaxMarks() { return maxMarks; } public void setMaxMarks(int maxMarks) { this.maxMarks = maxMarks; }
    public UUID getCreatedByUserId() { return createdByUserId; } public void setCreatedByUserId(UUID createdByUserId) { this.createdByUserId = createdByUserId; }
    public Instant getCreatedAt() { return createdAt; } public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
