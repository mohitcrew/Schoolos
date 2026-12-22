package com.sos.academics;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity @Table(name = "report_cards")
public class ReportCardEntity {
    @Id private UUID id;
    @Column(name = "tenant_id", nullable = false) private UUID tenantId;
    @Column(name = "student_id", nullable = false) private UUID studentId;
    @Column(name = "academic_year_id", nullable = false) private UUID academicYearId;
    @Column(name = "term_name", nullable = false) private String termName;
    @Column(name = "total_percentage", nullable = false) private BigDecimal totalPercentage = BigDecimal.ZERO;
    @Column(name = "narrative_draft") private String narrativeDraft;
    @Column(name = "ai_assisted", nullable = false) private boolean aiAssisted = false;
    @Column(nullable = false) private String status = "DRAFT";
    @Column(name = "published_by_user_id") private UUID publishedByUserId;
    @Column(name = "published_at") private Instant publishedAt;

    public UUID getId() { return id; } public void setId(UUID id) { this.id = id; }
    public UUID getTenantId() { return tenantId; } public void setTenantId(UUID tenantId) { this.tenantId = tenantId; }
    public UUID getStudentId() { return studentId; } public void setStudentId(UUID studentId) { this.studentId = studentId; }
    public UUID getAcademicYearId() { return academicYearId; } public void setAcademicYearId(UUID academicYearId) { this.academicYearId = academicYearId; }
    public String getTermName() { return termName; } public void setTermName(String termName) { this.termName = termName; }
    public BigDecimal getTotalPercentage() { return totalPercentage; } public void setTotalPercentage(BigDecimal totalPercentage) { this.totalPercentage = totalPercentage; }
    public String getNarrativeDraft() { return narrativeDraft; } public void setNarrativeDraft(String narrativeDraft) { this.narrativeDraft = narrativeDraft; }
    public boolean isAiAssisted() { return aiAssisted; } public void setAiAssisted(boolean aiAssisted) { this.aiAssisted = aiAssisted; }
    public String getStatus() { return status; } public void setStatus(String status) { this.status = status; }
    public UUID getPublishedByUserId() { return publishedByUserId; } public void setPublishedByUserId(UUID publishedByUserId) { this.publishedByUserId = publishedByUserId; }
    public Instant getPublishedAt() { return publishedAt; } public void setPublishedAt(Instant publishedAt) { this.publishedAt = publishedAt; }
}
