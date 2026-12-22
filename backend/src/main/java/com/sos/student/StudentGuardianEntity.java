package com.sos.student;

import jakarta.persistence.*;
import java.util.UUID;

@Entity
@Table(name = "student_guardians")
public class StudentGuardianEntity {
    @Id
    private UUID id;
    @Column(name = "tenant_id", nullable = false)
    private UUID tenantId;
    @Column(name = "student_id", nullable = false)
    private UUID studentId;
    @Column(name = "guardian_id", nullable = false)
    private UUID guardianId;
    @Column(name = "is_emergency_contact", nullable = false)
    private boolean emergencyContact = true;

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public UUID getTenantId() { return tenantId; }
    public void setTenantId(UUID tenantId) { this.tenantId = tenantId; }
    public UUID getStudentId() { return studentId; }
    public void setStudentId(UUID studentId) { this.studentId = studentId; }
    public UUID getGuardianId() { return guardianId; }
    public void setGuardianId(UUID guardianId) { this.guardianId = guardianId; }
    public boolean isEmergencyContact() { return emergencyContact; }
    public void setEmergencyContact(boolean emergencyContact) { this.emergencyContact = emergencyContact; }
}
