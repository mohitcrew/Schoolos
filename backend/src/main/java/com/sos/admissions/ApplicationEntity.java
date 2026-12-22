package com.sos.admissions;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "applications")
public class ApplicationEntity {
    @Id
    private UUID id;
    @Column(name = "tenant_id", nullable = false)
    private UUID tenantId;
    @Column(name = "lead_id", nullable = false)
    private UUID leadId;
    @Column(name = "application_no", nullable = false)
    private String applicationNo;
    @Column(name = "evaluation_score")
    private Integer evaluationScore;
    @Column(name = "evaluator_notes")
    private String evaluatorNotes;
    @Column(name = "offer_status", nullable = false)
    private String offerStatus = "DRAFT";
    @Column(name = "offer_amount")
    private BigDecimal offerAmount;
    @Column(name = "docs_verified", nullable = false)
    private boolean docsVerified = false;
    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public UUID getTenantId() { return tenantId; }
    public void setTenantId(UUID tenantId) { this.tenantId = tenantId; }
    public UUID getLeadId() { return leadId; }
    public void setLeadId(UUID leadId) { this.leadId = leadId; }
    public String getApplicationNo() { return applicationNo; }
    public void setApplicationNo(String applicationNo) { this.applicationNo = applicationNo; }
    public Integer getEvaluationScore() { return evaluationScore; }
    public void setEvaluationScore(Integer evaluationScore) { this.evaluationScore = evaluationScore; }
    public String getEvaluatorNotes() { return evaluatorNotes; }
    public void setEvaluatorNotes(String evaluatorNotes) { this.evaluatorNotes = evaluatorNotes; }
    public String getOfferStatus() { return offerStatus; }
    public void setOfferStatus(String offerStatus) { this.offerStatus = offerStatus; }
    public BigDecimal getOfferAmount() { return offerAmount; }
    public void setOfferAmount(BigDecimal offerAmount) { this.offerAmount = offerAmount; }
    public boolean isDocsVerified() { return docsVerified; }
    public void setDocsVerified(boolean docsVerified) { this.docsVerified = docsVerified; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
