package com.sos.attendance;

import com.sos.attendance.AttendanceRepositories.AttendanceRepo;
import com.sos.attendance.AttendanceRepositories.ConflictRepo;
import com.sos.shared.domain.ApiResponse;
import com.sos.shared.tenant.TenantContext;
import com.sos.workflow.OutboxPublisher;
import com.sos.workflow.WorkflowOrchestrator;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.time.LocalDate;
import java.util.*;

@RestController
@RequestMapping("/api/v1/attendance")
public class AttendanceController {

    private final AttendanceRepo attendanceRepo;
    private final ConflictRepo conflictRepo;
    private final OutboxPublisher outboxPublisher;
    private final WorkflowOrchestrator orchestrator;

    public AttendanceController(
            AttendanceRepo attendanceRepo, ConflictRepo conflictRepo,
            OutboxPublisher outboxPublisher, WorkflowOrchestrator orchestrator
    ) {
        this.attendanceRepo = attendanceRepo;
        this.conflictRepo = conflictRepo;
        this.outboxPublisher = outboxPublisher;
        this.orchestrator = orchestrator;
    }

    public record MarkAttendanceRequest(
            @NotNull UUID studentId,
            @NotNull UUID sectionId,
            @NotNull LocalDate attendanceDate,
            String sessionType,
            @NotBlank String status,
            @NotBlank String clientEventId,
            Instant clientUpdatedAt,
            String remarks
    ) {}

    public record SyncBatchRequest(List<@Valid MarkAttendanceRequest> events) {}

    @PostMapping("/mark")
    @PreAuthorize("hasAnyRole('OWNER','PRINCIPAL','ACADEMIC_COORDINATOR','TEACHER','FRONT_OFFICE','IT_ADMIN')")
    @Transactional
    public ApiResponse<Map<String, Object>> markSingle(@Valid @RequestBody MarkAttendanceRequest req) {
        Map<String, Object> result = upsertAttendance(req);
        orchestrator.processPendingOutbox();
        return ApiResponse.success(result);
    }

    @PostMapping("/sync-batch")
    @PreAuthorize("hasAnyRole('OWNER','PRINCIPAL','ACADEMIC_COORDINATOR','TEACHER','FRONT_OFFICE','IT_ADMIN')")
    @Transactional
    public ApiResponse<Map<String, Object>> syncBatch(@Valid @RequestBody SyncBatchRequest req) {
        List<Map<String, Object>> results = new ArrayList<>();
        for (MarkAttendanceRequest item : req.events()) {
            results.add(upsertAttendance(item));
        }
        orchestrator.processPendingOutbox();
        return ApiResponse.success(Map.of("processedCount", results.size(), "results", results));
    }

    private Map<String, Object> upsertAttendance(MarkAttendanceRequest req) {
        UUID tenantId = TenantContext.requireTenantId();
        UUID userId = TenantContext.requireUserId();
        String sessionType = (req.sessionType() != null && !req.sessionType().isBlank()) ? req.sessionType() : "MORNING";
        Instant clientUpdatedAt = req.clientUpdatedAt() != null ? req.clientUpdatedAt() : Instant.now();

        var dup = attendanceRepo.findByTenantIdAndClientEventId(tenantId, req.clientEventId());
        if (dup.isPresent()) {
            return Map.of("idempotentDuplicate", true, "record", dup.get());
        }

        var existingOpt = attendanceRepo.findByTenantIdAndStudentIdAndAttendanceDateAndSessionType(
                tenantId, req.studentId(), req.attendanceDate(), sessionType);
        if (existingOpt.isPresent()) {
            AttendanceRecordEntity existing = existingOpt.get();
            if (clientUpdatedAt.isBefore(existing.getClientUpdatedAt())) {
                AttendanceSyncConflictEntity conflict = new AttendanceSyncConflictEntity();
                conflict.setId(UUID.randomUUID());
                conflict.setTenantId(tenantId);
                conflict.setStudentId(req.studentId());
                conflict.setAttendanceDate(req.attendanceDate());
                conflict.setSessionType(sessionType);
                conflict.setClientEventId(req.clientEventId());
                conflict.setResolution("STALE_OFFLINE_EDIT_IGNORED");
                conflict.setDetails("Existing clientUpdatedAt " + existing.getClientUpdatedAt() + " > incoming " + clientUpdatedAt);
                conflictRepo.save(conflict);
                return Map.of("conflictResolution", "STALE_OFFLINE_EDIT_IGNORED", "record", existing);
            } else {
                AttendanceSyncConflictEntity conflict = new AttendanceSyncConflictEntity();
                conflict.setId(UUID.randomUUID());
                conflict.setTenantId(tenantId);
                conflict.setStudentId(req.studentId());
                conflict.setAttendanceDate(req.attendanceDate());
                conflict.setSessionType(sessionType);
                conflict.setClientEventId(req.clientEventId());
                conflict.setResolution("LWW_NEWER_CLIENT_ACCEPTED");
                conflict.setDetails("Replaced status " + existing.getStatus() + " with " + req.status());
                conflictRepo.save(conflict);

                existing.setStatus(req.status());
                existing.setClientEventId(req.clientEventId());
                existing.setClientUpdatedAt(clientUpdatedAt);
                existing.setMarkedByUserId(userId);
                existing.setRemarks(req.remarks());
                attendanceRepo.save(existing);
                emitAttendanceEvent(tenantId, existing);
                return Map.of("conflictResolution", "LWW_NEWER_CLIENT_ACCEPTED", "record", existing);
            }
        }

        AttendanceRecordEntity rec = new AttendanceRecordEntity();
        rec.setId(UUID.randomUUID());
        rec.setTenantId(tenantId);
        rec.setStudentId(req.studentId());
        rec.setSectionId(req.sectionId());
        rec.setAttendanceDate(req.attendanceDate());
        rec.setSessionType(sessionType);
        rec.setStatus(req.status());
        rec.setClientEventId(req.clientEventId());
        rec.setClientUpdatedAt(clientUpdatedAt);
        rec.setMarkedByUserId(userId);
        rec.setRemarks(req.remarks());
        attendanceRepo.save(rec);

        emitAttendanceEvent(tenantId, rec);
        return Map.of("idempotentDuplicate", false, "record", rec);
    }

    private void emitAttendanceEvent(UUID tenantId, AttendanceRecordEntity rec) {
        outboxPublisher.publish(tenantId, "attendance.marked", Map.of(
                "recordId", rec.getId().toString(),
                "studentId", rec.getStudentId().toString(),
                "attendanceDate", rec.getAttendanceDate().toString(),
                "status", rec.getStatus()
        ));
    }

    @GetMapping("/section/{sectionId}")
    @Transactional(readOnly = true)
    public ApiResponse<List<AttendanceRecordEntity>> getSectionAttendance(
            @PathVariable UUID sectionId,
            @RequestParam(required = false) LocalDate date
    ) {
        LocalDate target = date != null ? date : LocalDate.now();
        return ApiResponse.success(attendanceRepo.findByTenantIdAndSectionIdAndAttendanceDate(
                TenantContext.requireTenantId(), sectionId, target));
    }

    @GetMapping("/conflicts")
    @Transactional(readOnly = true)
    public ApiResponse<List<AttendanceSyncConflictEntity>> listConflicts() {
        return ApiResponse.success(conflictRepo.findByTenantIdOrderByCreatedAtDesc(TenantContext.requireTenantId()));
    }
}
