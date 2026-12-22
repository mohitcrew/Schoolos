package com.sos.academics;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.util.UUID;

@Entity @Table(name = "grades_marks")
public class GradeMarkEntity {
    @Id private UUID id;
    @Column(name = "tenant_id", nullable = false) private UUID tenantId;
    @Column(name = "assessment_id", nullable = false) private UUID assessmentId;
    @Column(name = "student_id", nullable = false) private UUID studentId;
    @Column(name = "marks_obtained", nullable = false) private BigDecimal marksObtained;
    private String remarks;

    public UUID getId() { return id; } public void setId(UUID id) { this.id = id; }
    public UUID getTenantId() { return tenantId; } public void setTenantId(UUID tenantId) { this.tenantId = tenantId; }
    public UUID getAssessmentId() { return assessmentId; } public void setAssessmentId(UUID assessmentId) { this.assessmentId = assessmentId; }
    public UUID getStudentId() { return studentId; } public void setStudentId(UUID studentId) { this.studentId = studentId; }
    public BigDecimal getMarksObtained() { return marksObtained; } public void setMarksObtained(BigDecimal marksObtained) { this.marksObtained = marksObtained; }
    public String getRemarks() { return remarks; } public void setRemarks(String remarks) { this.remarks = remarks; }
}
