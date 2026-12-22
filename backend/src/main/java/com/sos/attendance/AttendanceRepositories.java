package com.sos.attendance;

import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface AttendanceRepositories {
    interface AttendanceRepo extends JpaRepository<AttendanceRecordEntity, UUID> {
        Optional<AttendanceRecordEntity> findByTenantIdAndClientEventId(UUID tenantId, String clientEventId);
        Optional<AttendanceRecordEntity> findByTenantIdAndStudentIdAndAttendanceDateAndSessionType(
                UUID tenantId, UUID studentId, LocalDate date, String sessionType);
        List<AttendanceRecordEntity> findByTenantIdAndSectionIdAndAttendanceDate(UUID tenantId, UUID sectionId, LocalDate date);
        long countByTenantIdAndStudentIdAndStatusAndAttendanceDateBetween(
                UUID tenantId, UUID studentId, String status, LocalDate start, LocalDate end);
        long countByTenantIdAndAttendanceDateAndStatus(UUID tenantId, LocalDate date, String status);
    }
    interface ConflictRepo extends JpaRepository<AttendanceSyncConflictEntity, UUID> {
        List<AttendanceSyncConflictEntity> findByTenantIdOrderByCreatedAtDesc(UUID tenantId);
    }
    interface LeaveRepo extends JpaRepository<LeaveRequestEntity, UUID> {
        List<LeaveRequestEntity> findByTenantIdOrderByCreatedAtDesc(UUID tenantId);
        Optional<LeaveRequestEntity> findByIdAndTenantId(UUID id, UUID tenantId);
    }
    interface IncidentRepo extends JpaRepository<IncidentEntity, UUID> {
        List<IncidentEntity> findByTenantIdOrderByCreatedAtDesc(UUID tenantId);
        Optional<IncidentEntity> findByIdAndTenantId(UUID id, UUID tenantId);
        long countByTenantIdAndSeverityInAndStatusNot(UUID tenantId, List<String> severities, String excludedStatus);
    }
}
