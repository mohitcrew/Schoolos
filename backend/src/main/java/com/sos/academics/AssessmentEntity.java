package com.sos.academics;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Entity @Table(name = "assessments")
public class AssessmentEntity {
    @Id private UUID id;
    @Column(name = "tenant_id", nullable = false) private UUID tenantId;
    @Column(name = "section_id", nullable = false) private UUID sectionId;
    @Column(name = "subject_id") private UUID subjectId;
    @Column(nullable = false) private String title;
    @Column(name = "exam_date", nullable = false) private LocalDate examDate;
    @Column(name = "max_marks", nullable = false) private BigDecimal maxMarks = new BigDecimal("100.00");

    public UUID getId() { return id; } public void setId(UUID id) { this.id = id; }
    public UUID getTenantId() { return tenantId; } public void setTenantId(UUID tenantId) { this.tenantId = tenantId; }
    public UUID getSectionId() { return sectionId; } public void setSectionId(UUID sectionId) { this.sectionId = sectionId; }
    public UUID getSubjectId() { return subjectId; } public void setSubjectId(UUID subjectId) { this.subjectId = subjectId; }
    public String getTitle() { return title; } public void setTitle(String title) { this.title = title; }
    public LocalDate getExamDate() { return examDate; } public void setExamDate(LocalDate examDate) { this.examDate = examDate; }
    public BigDecimal getMaxMarks() { return maxMarks; } public void setMaxMarks(BigDecimal maxMarks) { this.maxMarks = maxMarks; }
}
