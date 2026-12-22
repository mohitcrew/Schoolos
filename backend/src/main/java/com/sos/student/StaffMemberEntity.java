package com.sos.student;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "staff_members")
public class StaffMemberEntity {
    @Id
    private UUID id;
    @Column(name = "tenant_id", nullable = false)
    private UUID tenantId;
    @Column(name = "campus_id")
    private UUID campusId;
    @Column(name = "person_id", nullable = false)
    private UUID personId;
    @Column(name = "user_id")
    private UUID userId;
    @Column(name = "employee_code", nullable = false)
    private String employeeCode;
    @Column(nullable = false)
    private String designation;
    private String department;
    @Column(name = "bank_account_restricted")
    private String bankAccountRestricted;
    @Column(name = "pan_restricted")
    private String panRestricted;
    @Column(nullable = false)
    private String status = "ACTIVE";
    @Column(name = "joined_date")
    private LocalDate joinedDate;

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public UUID getTenantId() { return tenantId; }
    public void setTenantId(UUID tenantId) { this.tenantId = tenantId; }
    public UUID getCampusId() { return campusId; }
    public void setCampusId(UUID campusId) { this.campusId = campusId; }
    public UUID getPersonId() { return personId; }
    public void setPersonId(UUID personId) { this.personId = personId; }
    public UUID getUserId() { return userId; }
    public void setUserId(UUID userId) { this.userId = userId; }
    public String getEmployeeCode() { return employeeCode; }
    public void setEmployeeCode(String employeeCode) { this.employeeCode = employeeCode; }
    public String getDesignation() { return designation; }
    public void setDesignation(String designation) { this.designation = designation; }
    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }
    public String getBankAccountRestricted() { return bankAccountRestricted; }
    public void setBankAccountRestricted(String bankAccountRestricted) { this.bankAccountRestricted = bankAccountRestricted; }
    public String getPanRestricted() { return panRestricted; }
    public void setPanRestricted(String panRestricted) { this.panRestricted = panRestricted; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public LocalDate getJoinedDate() { return joinedDate; }
    public void setJoinedDate(LocalDate joinedDate) { this.joinedDate = joinedDate; }
}
