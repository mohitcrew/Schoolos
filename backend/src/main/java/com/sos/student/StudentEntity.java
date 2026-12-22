package com.sos.student;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "students")
public class StudentEntity {
    @Id
    private UUID id;
    @Column(name = "tenant_id", nullable = false)
    private UUID tenantId;
    @Column(name = "campus_id")
    private UUID campusId;
    @Column(name = "person_id", nullable = false)
    private UUID personId;
    @Column(name = "admission_no", nullable = false)
    private String admissionNo;
    @Column(nullable = false)
    private String status = "ACTIVE";
    @Column(name = "house_name")
    private String houseName;
    @Column(name = "health_notes_restricted")
    private String healthNotesRestricted;
    @Column(name = "special_needs_restricted")
    private String specialNeedsRestricted;
    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public UUID getTenantId() { return tenantId; }
    public void setTenantId(UUID tenantId) { this.tenantId = tenantId; }
    public UUID getCampusId() { return campusId; }
    public void setCampusId(UUID campusId) { this.campusId = campusId; }
    public UUID getPersonId() { return personId; }
    public void setPersonId(UUID personId) { this.personId = personId; }
    public String getAdmissionNo() { return admissionNo; }
    public void setAdmissionNo(String admissionNo) { this.admissionNo = admissionNo; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getHouseName() { return houseName; }
    public void setHouseName(String houseName) { this.houseName = houseName; }
    public String getHealthNotesRestricted() { return healthNotesRestricted; }
    public void setHealthNotesRestricted(String healthNotesRestricted) { this.healthNotesRestricted = healthNotesRestricted; }
    public String getSpecialNeedsRestricted() { return specialNeedsRestricted; }
    public void setSpecialNeedsRestricted(String specialNeedsRestricted) { this.specialNeedsRestricted = specialNeedsRestricted; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
