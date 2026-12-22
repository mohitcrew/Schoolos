package com.sos.academics;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface AcademicsRepositories {
    interface AssignmentRepo extends JpaRepository<AssignmentEntity, UUID> {
        List<AssignmentEntity> findByTenantIdOrderByDueAtAsc(UUID tenantId);
        Optional<AssignmentEntity> findByIdAndTenantId(UUID id, UUID tenantId);
    }
    interface SubmissionRepo extends JpaRepository<SubmissionEntity, UUID> {
        List<SubmissionEntity> findByTenantIdAndAssignmentId(UUID tenantId, UUID assignmentId);
        Optional<SubmissionEntity> findByIdAndTenantId(UUID id, UUID tenantId);
    }
    interface AssessmentRepo extends JpaRepository<AssessmentEntity, UUID> {
        List<AssessmentEntity> findByTenantId(UUID tenantId);
        Optional<AssessmentEntity> findByIdAndTenantId(UUID id, UUID tenantId);
    }
    interface GradeMarkRepo extends JpaRepository<GradeMarkEntity, UUID> {
        List<GradeMarkEntity> findByTenantIdAndStudentId(UUID tenantId, UUID studentId);
        List<GradeMarkEntity> findByTenantIdAndAssessmentId(UUID tenantId, UUID assessmentId);
    }
    interface ReportCardRepo extends JpaRepository<ReportCardEntity, UUID> {
        List<ReportCardEntity> findByTenantIdAndStudentId(UUID tenantId, UUID studentId);
        List<ReportCardEntity> findByTenantIdAndStudentIdAndStatus(UUID tenantId, UUID studentId, String status);
        List<ReportCardEntity> findByTenantId(UUID tenantId);
        Optional<ReportCardEntity> findByIdAndTenantId(UUID id, UUID tenantId);
    }
}
