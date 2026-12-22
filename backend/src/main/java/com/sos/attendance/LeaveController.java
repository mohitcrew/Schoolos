package com.sos.attendance;

import com.sos.attendance.AttendanceRepositories.LeaveRepo;
import com.sos.shared.domain.ApiResponse;
import com.sos.shared.domain.SosException;
import com.sos.shared.tenant.TenantContext;
import com.sos.workflow.OutboxPublisher;
import com.sos.workflow.WorkflowOrchestrator;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/leaves")
public class LeaveController {

    private final LeaveRepo leaveRepo;
    private final OutboxPublisher outboxPublisher;
    private final WorkflowOrchestrator orchestrator;

    public LeaveController(LeaveRepo leaveRepo, OutboxPublisher outboxPublisher, WorkflowOrchestrator orchestrator) {
        this.leaveRepo = leaveRepo;
        this.outboxPublisher = outboxPublisher;
        this.orchestrator = orchestrator;
    }

    public record CreateLeaveRequest(@NotBlank String requesterType, @NotNull UUID subjectId, @NotNull LocalDate startDate, @NotNull LocalDate endDate, @NotBlank String reason) {}
    public record DecideLeaveRequest(@NotBlank String status) {}

    @GetMapping
    @Transactional(readOnly = true)
    public ApiResponse<List<LeaveRequestEntity>> listLeaves() {
        return ApiResponse.success(leaveRepo.findByTenantIdOrderByCreatedAtDesc(TenantContext.requireTenantId()));
    }

    @PostMapping
    @Transactional
    public ApiResponse<LeaveRequestEntity> createLeave(@Valid @RequestBody CreateLeaveRequest req) {
        LeaveRequestEntity l = new LeaveRequestEntity();
        l.setId(UUID.randomUUID());
        l.setTenantId(TenantContext.requireTenantId());
        l.setRequesterType(req.requesterType().toUpperCase());
        l.setSubjectId(req.subjectId());
        l.setStartDate(req.startDate());
        l.setEndDate(req.endDate());
        l.setReason(req.reason());
        return ApiResponse.success(leaveRepo.save(l));
    }

    @PostMapping("/{leaveId}/decide")
    @PreAuthorize("hasAnyRole('OWNER','PRINCIPAL','ACADEMIC_COORDINATOR')")
    @Transactional
    public ApiResponse<LeaveRequestEntity> decideLeave(@PathVariable UUID leaveId, @Valid @RequestBody DecideLeaveRequest req) {
        UUID tenantId = TenantContext.requireTenantId();
        LeaveRequestEntity l = leaveRepo.findByIdAndTenantId(leaveId, tenantId)
                .orElseThrow(() -> new SosException(HttpStatus.NOT_FOUND, "LEAVE_NOT_FOUND", "Leave request not found"));
        l.setStatus(req.status().toUpperCase());
        l.setDecidedByUserId(TenantContext.requireUserId());
        leaveRepo.save(l);

        if ("APPROVED".equals(l.getStatus()) && "STAFF".equals(l.getRequesterType())) {
            outboxPublisher.publish(tenantId, "staff.leave.approved", Map.of(
                    "leaveId", l.getId().toString(),
                    "subjectId", l.getSubjectId().toString(),
                    "startDate", l.getStartDate().toString(),
                    "endDate", l.getEndDate().toString()
            ));
            orchestrator.processPendingOutbox();
        }
        return ApiResponse.success(l);
    }
}
