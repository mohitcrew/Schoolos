package com.sos.workflow;

import com.sos.shared.domain.ApiResponse;
import com.sos.shared.domain.SosException;
import com.sos.shared.tenant.TenantContext;
import com.sos.workflow.WorkflowEntities.AuditLogEntity;
import com.sos.workflow.WorkflowEntities.AutomationRuleEntity;
import com.sos.workflow.WorkflowEntities.StudentRiskScoreEntity;
import com.sos.workflow.WorkflowEntities.WorkflowTaskEntity;
import com.sos.workflow.WorkflowRepositories.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/workflows")
public class WorkflowController {

    private final TaskRepo taskRepo;
    private final RiskScoreRepo riskScoreRepo;
    private final AutomationRuleRepo ruleRepo;
    private final AuditLogRepo auditLogRepo;
    private final WorkflowOrchestrator orchestrator;

    public WorkflowController(
            TaskRepo taskRepo, RiskScoreRepo riskScoreRepo, AutomationRuleRepo ruleRepo,
            AuditLogRepo auditLogRepo, WorkflowOrchestrator orchestrator
    ) {
        this.taskRepo = taskRepo;
        this.riskScoreRepo = riskScoreRepo;
        this.ruleRepo = ruleRepo;
        this.auditLogRepo = auditLogRepo;
        this.orchestrator = orchestrator;
    }

    public record AppealRiskRequest(@NotBlank String notes) {}
    public record CreateRuleRequest(@NotBlank String name, @NotBlank String triggerEvent, String conditionJson, String actionJson, @NotBlank String ownerRole) {}

    @GetMapping("/tasks")
    @Transactional(readOnly = true)
    public ApiResponse<List<WorkflowTaskEntity>> listTasks(@RequestParam(required = false) String role) {
        UUID tenantId = TenantContext.requireTenantId();
        if (role != null && !role.isBlank()) {
            return ApiResponse.success(taskRepo.findByTenantIdAndAssignedRoleAndStatus(tenantId, role, "OPEN"));
        }
        return ApiResponse.success(taskRepo.findByTenantIdOrderByCreatedAtDesc(tenantId));
    }

    @PostMapping("/tasks/{taskId}/complete")
    @Transactional
    public ApiResponse<WorkflowTaskEntity> completeTask(@PathVariable UUID taskId) {
        WorkflowTaskEntity t = taskRepo.findByIdAndTenantId(taskId, TenantContext.requireTenantId())
                .orElseThrow(() -> new SosException(HttpStatus.NOT_FOUND, "TASK_NOT_FOUND", "Task not found"));
        t.setStatus("COMPLETED");
        return ApiResponse.success(taskRepo.save(t));
    }

    @GetMapping("/risk-scores")
    @Transactional(readOnly = true)
    public ApiResponse<List<StudentRiskScoreEntity>> listRiskScores() {
        return ApiResponse.success(riskScoreRepo.findByTenantIdOrderByScoreDesc(TenantContext.requireTenantId()));
    }

    @PostMapping("/risk-scores/{riskId}/appeal")
    @Transactional
    public ApiResponse<StudentRiskScoreEntity> appealRiskScore(@PathVariable UUID riskId, @Valid @RequestBody AppealRiskRequest req) {
        StudentRiskScoreEntity r = riskScoreRepo.findByIdAndTenantId(riskId, TenantContext.requireTenantId())
                .orElseThrow(() -> new SosException(HttpStatus.NOT_FOUND, "RISK_SCORE_NOT_FOUND", "Risk score not found"));
        r.setAppealed(true);
        r.setAppealNotes(req.notes());
        return ApiResponse.success(riskScoreRepo.save(r));
    }

    @GetMapping("/rules")
    @Transactional(readOnly = true)
    public ApiResponse<List<AutomationRuleEntity>> listRules() {
        return ApiResponse.success(ruleRepo.findByTenantId(TenantContext.requireTenantId()));
    }

    @PostMapping("/rules")
    @PreAuthorize("hasAnyRole('OWNER','PRINCIPAL','IT_ADMIN','OPERATIONS')")
    @Transactional
    public ApiResponse<AutomationRuleEntity> createRule(@Valid @RequestBody CreateRuleRequest req) {
        AutomationRuleEntity r = new AutomationRuleEntity();
        r.setId(UUID.randomUUID());
        r.setTenantId(TenantContext.requireTenantId());
        r.setName(req.name());
        r.setTriggerEvent(req.triggerEvent());
        r.setConditionJson(req.conditionJson() != null ? req.conditionJson() : "{}");
        r.setActionJson(req.actionJson() != null ? req.actionJson() : "{}");
        r.setOwnerRole(req.ownerRole());
        return ApiResponse.success(ruleRepo.save(r));
    }

    @GetMapping("/audit-logs")
    @PreAuthorize("hasAnyRole('OWNER','PRINCIPAL','IT_ADMIN')")
    @Transactional(readOnly = true)
    public ApiResponse<List<AuditLogEntity>> listAuditLogs() {
        return ApiResponse.success(auditLogRepo.findByTenantIdOrderByCreatedAtDesc(TenantContext.requireTenantId()));
    }

    @PostMapping("/sweep")
    @PreAuthorize("hasAnyRole('OWNER','PRINCIPAL','IT_ADMIN')")
    @Transactional
    public ApiResponse<Map<String, Object>> triggerSweep() {
        orchestrator.processPendingOutbox();
        int escalated = orchestrator.sweepOverdueAdmissionsLeads();
        return ApiResponse.success(Map.of("escalatedLeads", escalated));
    }
}
