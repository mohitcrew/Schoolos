package com.sos.attendance;

import com.sos.attendance.AttendanceRepositories.IncidentRepo;
import com.sos.shared.domain.ApiResponse;
import com.sos.shared.domain.SosException;
import com.sos.shared.tenant.TenantContext;
import com.sos.workflow.AuditService;
import com.sos.workflow.OutboxPublisher;
import com.sos.workflow.WorkflowOrchestrator;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/incidents")
public class IncidentController {

    private final IncidentRepo incidentRepo;
    private final OutboxPublisher outboxPublisher;
    private final WorkflowOrchestrator orchestrator;
    private final AuditService auditService;

    public IncidentController(IncidentRepo incidentRepo, OutboxPublisher outboxPublisher,
                              WorkflowOrchestrator orchestrator, AuditService auditService) {
        this.incidentRepo = incidentRepo;
        this.outboxPublisher = outboxPublisher;
        this.orchestrator = orchestrator;
        this.auditService = auditService;
    }

    public record CreateIncidentRequest(UUID campusId, UUID studentId, @NotBlank String category, @NotBlank String severity, @NotBlank String title, @NotBlank String description) {}

    @GetMapping
    @PreAuthorize("hasAnyRole('OWNER','PRINCIPAL','ACADEMIC_COORDINATOR','TEACHER','FRONT_OFFICE','OPERATIONS','IT_ADMIN')")
    @Transactional(readOnly = true)
    public ApiResponse<List<IncidentEntity>> listIncidents() {
        return ApiResponse.success(incidentRepo.findByTenantIdOrderByCreatedAtDesc(TenantContext.requireTenantId()));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('OWNER','PRINCIPAL','ACADEMIC_COORDINATOR','TEACHER','FRONT_OFFICE','OPERATIONS')")
    @Transactional
    public ApiResponse<IncidentEntity> reportIncident(@Valid @RequestBody CreateIncidentRequest req) {
        UUID tenantId = TenantContext.requireTenantId();
        IncidentEntity inc = new IncidentEntity();
        inc.setId(UUID.randomUUID());
        inc.setTenantId(tenantId);
        inc.setCampusId(req.campusId());
        inc.setStudentId(req.studentId());
        inc.setCategory(req.category());
        inc.setSeverity(req.severity().toUpperCase());
        inc.setTitle(req.title());
        inc.setDescription(req.description());
        inc.setReportedByUserId(TenantContext.requireUserId());
        inc.setParentNoticeApproved(false);
        incidentRepo.save(inc);

        outboxPublisher.publish(tenantId, "incident.reported", Map.of(
                "incidentId", inc.getId().toString(),
                "severity", inc.getSeverity(),
                "title", inc.getTitle()
        ));
        orchestrator.processPendingOutbox();
        return ApiResponse.success(inc);
    }

    @PostMapping("/{incidentId}/approve-parent-notice")
    @PreAuthorize("hasAnyRole('OWNER','PRINCIPAL')")
    @Transactional
    public ApiResponse<IncidentEntity> approveParentNotice(@PathVariable UUID incidentId) {
        UUID tenantId = TenantContext.requireTenantId();
        IncidentEntity inc = incidentRepo.findByIdAndTenantId(incidentId, tenantId)
                .orElseThrow(() -> new SosException(HttpStatus.NOT_FOUND, "INCIDENT_NOT_FOUND", "Incident not found"));
        inc.setParentNoticeApproved(true);
        inc.setParentApprovedByUserId(TenantContext.requireUserId());
        incidentRepo.save(inc);

        Map<String, Object> payload = new HashMap<>();
        payload.put("incidentId", inc.getId().toString());
        payload.put("title", inc.getTitle());
        if (inc.getStudentId() != null) {
            payload.put("studentId", inc.getStudentId().toString());
        }
        outboxPublisher.publish(tenantId, "incident.parent_approved", payload);
        orchestrator.processPendingOutbox();
        auditService.record(tenantId, "INCIDENT_PARENT_NOTICE_APPROVED", "INCIDENT", incidentId, null, "{\"parentNoticeApproved\":true}");
        return ApiResponse.success(inc);
    }
}
