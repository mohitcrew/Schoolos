package com.sos.student;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface StudentRepositories {
    interface StudentRepo extends JpaRepository<StudentEntity, UUID> {
        List<StudentEntity> findByTenantId(UUID tenantId);
        Optional<StudentEntity> findByIdAndTenantId(UUID id, UUID tenantId);
        long countByTenantIdAndStatus(UUID tenantId, String status);
    }
    interface GuardianRepo extends JpaRepository<GuardianEntity, UUID> {
        List<GuardianEntity> findByTenantIdAndUserId(UUID tenantId, UUID userId);
        Optional<GuardianEntity> findByIdAndTenantId(UUID id, UUID tenantId);
    }
    interface StudentGuardianRepo extends JpaRepository<StudentGuardianEntity, UUID> {
        List<StudentGuardianEntity> findByTenantIdAndStudentId(UUID tenantId, UUID studentId);
        List<StudentGuardianEntity> findByTenantIdAndGuardianId(UUID tenantId, UUID guardianId);
    }
    interface EnrollmentRepo extends JpaRepository<EnrollmentEntity, UUID> {
        List<EnrollmentEntity> findByTenantIdAndStudentId(UUID tenantId, UUID studentId);
        List<EnrollmentEntity> findByTenantIdAndSectionIdAndStatus(UUID tenantId, UUID sectionId, String status);
    }
    interface StaffRepo extends JpaRepository<StaffMemberEntity, UUID> {
        List<StaffMemberEntity> findByTenantId(UUID tenantId);
        Optional<StaffMemberEntity> findByIdAndTenantId(UUID id, UUID tenantId);
        Optional<StaffMemberEntity> findByTenantIdAndUserId(UUID tenantId, UUID userId);
    }
}
