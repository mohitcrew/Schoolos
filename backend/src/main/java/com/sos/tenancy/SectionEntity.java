package com.sos.tenancy;

import jakarta.persistence.*;
import java.util.UUID;

@Entity
@Table(name = "sections")
public class SectionEntity {
    @Id
    private UUID id;
    @Column(name = "tenant_id", nullable = false)
    private UUID tenantId;
    @Column(name = "campus_id")
    private UUID campusId;
    @Column(name = "grade_id", nullable = false)
    private UUID gradeId;
    @Column(nullable = false)
    private String name;
    @Column(nullable = false)
    private int capacity = 40;

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public UUID getTenantId() { return tenantId; }
    public void setTenantId(UUID tenantId) { this.tenantId = tenantId; }
    public UUID getCampusId() { return campusId; }
    public void setCampusId(UUID campusId) { this.campusId = campusId; }
    public UUID getGradeId() { return gradeId; }
    public void setGradeId(UUID gradeId) { this.gradeId = gradeId; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public int getCapacity() { return capacity; }
    public void setCapacity(int capacity) { this.capacity = capacity; }
}
