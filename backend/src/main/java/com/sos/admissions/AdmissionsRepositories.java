package com.sos.admissions;

import org.springframework.data.jpa.repository.JpaRepository;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface AdmissionsRepositories {
    interface LeadRepo extends JpaRepository<AdmissionLeadEntity, UUID> {
        List<AdmissionLeadEntity> findByTenantIdOrderByCreatedAtDesc(UUID tenantId);
        Optional<AdmissionLeadEntity> findByIdAndTenantId(UUID id, UUID tenantId);
        Optional<AdmissionLeadEntity> findByTenantIdAndPhoneAndGradeInterest(UUID tenantId, String phone, String gradeInterest);
        List<AdmissionLeadEntity> findByStatusAndEscalatedFalseAndNextFollowUpAtBefore(String status, Instant cutoff);
        long countByTenantIdAndEscalatedTrue(UUID tenantId);
    }
    interface ApplicationRepo extends JpaRepository<ApplicationEntity, UUID> {
        List<ApplicationEntity> findByTenantId(UUID tenantId);
        Optional<ApplicationEntity> findByIdAndTenantId(UUID id, UUID tenantId);
        Optional<ApplicationEntity> findByTenantIdAndLeadId(UUID tenantId, UUID leadId);
    }
}
