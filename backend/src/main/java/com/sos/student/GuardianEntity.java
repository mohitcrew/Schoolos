package com.sos.student;

import jakarta.persistence.*;
import java.util.UUID;

@Entity
@Table(name = "guardians")
public class GuardianEntity {
    @Id
    private UUID id;
    @Column(name = "tenant_id", nullable = false)
    private UUID tenantId;
    @Column(name = "person_id", nullable = false)
    private UUID personId;
    @Column(name = "user_id")
    private UUID userId;
    @Column(name = "relationship_type", nullable = false)
    private String relationshipType = "PARENT";
    @Column(name = "primary_fee_payer", nullable = false)
    private boolean primaryFeePayer = true;
    @Column(name = "preferred_language", nullable = false)
    private String preferredLanguage = "en";

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public UUID getTenantId() { return tenantId; }
    public void setTenantId(UUID tenantId) { this.tenantId = tenantId; }
    public UUID getPersonId() { return personId; }
    public void setPersonId(UUID personId) { this.personId = personId; }
    public UUID getUserId() { return userId; }
    public void setUserId(UUID userId) { this.userId = userId; }
    public String getRelationshipType() { return relationshipType; }
    public void setRelationshipType(String relationshipType) { this.relationshipType = relationshipType; }
    public boolean isPrimaryFeePayer() { return primaryFeePayer; }
    public void setPrimaryFeePayer(boolean primaryFeePayer) { this.primaryFeePayer = primaryFeePayer; }
    public String getPreferredLanguage() { return preferredLanguage; }
    public void setPreferredLanguage(String preferredLanguage) { this.preferredLanguage = preferredLanguage; }
}
