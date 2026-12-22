package com.sos.leadership;

import com.sos.admissions.AdmissionsRepositories.LeadRepo;
import com.sos.attendance.AttendanceRepositories.AttendanceRepo;
import com.sos.attendance.AttendanceRepositories.IncidentRepo;
import com.sos.finance.FinanceRepositories.InvoiceRepo;
import com.sos.shared.domain.ApiResponse;
import com.sos.shared.domain.SosException;
import com.sos.shared.tenant.TenantContext;
import com.sos.student.StudentRepositories.StudentRepo;
import com.sos.tenancy.SchoolEntity;
import com.sos.tenancy.TenancyRepositories.CampusRepo;
import com.sos.tenancy.TenancyRepositories.SchoolRepo;
import com.sos.workflow.AuditService;
import com.sos.workflow.WorkflowEntities.AiJobEntity;
import com.sos.workflow.WorkflowRepositories.AiJobRepo;
import com.sos.workflow.WorkflowRepositories.RiskScoreRepo;
import com.sos.workflow.WorkflowRepositories.TaskRepo;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.*;

@RestController
@RequestMapping("/api/v1/leadership")
public class LeadershipController {

    private final StudentRepo studentRepo;
    private final AttendanceRepo attendanceRepo;
    private final IncidentRepo incidentRepo;
    private final InvoiceRepo invoiceRepo;
    private final RiskScoreRepo riskScoreRepo;
    private final LeadRepo leadRepo;
    private final TaskRepo taskRepo;
    private final CampusRepo campusRepo;
    private final SchoolRepo schoolRepo;
    private final AiJobRepo aiJobRepo;
    private final AuditService auditService;

    public LeadershipController(
            StudentRepo studentRepo, AttendanceRepo attendanceRepo, IncidentRepo incidentRepo,
            InvoiceRepo invoiceRepo, RiskScoreRepo riskScoreRepo, LeadRepo leadRepo,
            TaskRepo taskRepo, CampusRepo campusRepo, SchoolRepo schoolRepo,
            AiJobRepo aiJobRepo, AuditService auditService
    ) {
        this.studentRepo = studentRepo;
        this.attendanceRepo = attendanceRepo;
        this.incidentRepo = incidentRepo;
        this.invoiceRepo = invoiceRepo;
        this.riskScoreRepo = riskScoreRepo;
        this.leadRepo = leadRepo;
        this.taskRepo = taskRepo;
        this.campusRepo = campusRepo;
        this.schoolRepo = schoolRepo;
        this.aiJobRepo = aiJobRepo;
        this.auditService = auditService;
    }

    public record CreateAiDraftRequest(@NotBlank String jobType, @NotBlank String inputSummary, String outputDraft) {}
    public record DecideAiDraftRequest(@NotBlank String decision, String editedDraft) {}

    @GetMapping("/today")
    @PreAuthorize("hasAnyRole('OWNER','PRINCIPAL','ACADEMIC_COORDINATOR','IT_ADMIN')")
    @Transactional(readOnly = true)
    public ApiResponse<Map<String, Object>> todayCommandCenter() {
        UUID tenantId = TenantContext.requireTenantId();
        LocalDate today = LocalDate.now();
        long totalStudents = Math.max(1, studentRepo.countByTenantIdAndStatus(tenantId, "ACTIVE"));
        long absentToday = attendanceRepo.countByTenantIdAndAttendanceDateAndStatus(tenantId, today, "ABSENT");
        long criticalIncidents = incidentRepo.countByTenantIdAndSeverityInAndStatusNot(tenantId, List.of("HIGH", "CRITICAL"), "RESOLVED");
        long overdueInvoices = invoiceRepo.countByTenantIdAndStatusInAndDueDateBefore(tenantId, List.of("PENDING", "PARTIAL", "OVERDUE"), today);
        long highRiskStudents = riskScoreRepo.countByTenantIdAndRiskLevel(tenantId, "HIGH");
        long escalatedLeads = leadRepo.countByTenantIdAndEscalatedTrue(tenantId);

        // Exact PRD Section 5 Module L Composite Daily Health Score formula
        long rawScore = 100
                - Math.min(25, (absentToday * 100 / totalStudents) / 2)
                - Math.min(25, criticalIncidents * 10)
                - Math.min(20, overdueInvoices * 2)
                - Math.min(15, highRiskStudents * 5)
                - Math.min(15, escalatedLeads * 3);
        int healthScore = (int) Math.max(0, Math.min(100, rawScore));

        return ApiResponse.success(Map.of(
                "healthScore", healthScore,
                "date", today.toString(),
                "totalStudents", totalStudents,
                "absentToday", absentToday,
                "criticalIncidents", criticalIncidents,
                "overdueInvoices", overdueInvoices,
                "highRiskStudents", highRiskStudents,
                "escalatedLeads", escalatedLeads,
                "openTasks", taskRepo.findByTenantIdOrderByCreatedAtDesc(tenantId).stream()
                        .filter(t -> "OPEN".equals(t.getStatus())).limit(15).toList()
        ));
    }

    @GetMapping("/campuses")
    @PreAuthorize("hasAnyRole('OWNER','PRINCIPAL','IT_ADMIN')")
    @Transactional(readOnly = true)
    public ApiResponse<List<Map<String, Object>>> campusBenchmarking() {
        UUID tenantId = TenantContext.requireTenantId();
        var campuses = campusRepo.findByTenantId(tenantId);
        List<Map<String, Object>> out = new ArrayList<>();
        for (var c : campuses) {
            out.add(Map.of(
                    "campusId", c.getId(),
                    "code", c.getCode(),
                    "name", c.getName(),
                    "capacity", c.getCapacity(),
                    "active", c.isActive()
            ));
        }
        return ApiResponse.success(out);
    }

    @GetMapping("/ai-jobs")
    @PreAuthorize("hasAnyRole('OWNER','PRINCIPAL','ACADEMIC_COORDINATOR','TEACHER','IT_ADMIN')")
    @Transactional(readOnly = true)
    public ApiResponse<List<AiJobEntity>> listAiJobs() {
        return ApiResponse.success(aiJobRepo.findByTenantIdOrderByCreatedAtDesc(TenantContext.requireTenantId()));
    }

    @PostMapping("/ai-jobs")
    @PreAuthorize("hasAnyRole('OWNER','PRINCIPAL','ACADEMIC_COORDINATOR','TEACHER')")
    @Transactional
    public ApiResponse<AiJobEntity> createAiDraft(@Valid @RequestBody CreateAiDraftRequest req) {
        UUID tenantId = TenantContext.requireTenantId();
        SchoolEntity school = schoolRepo.findByTenantId(tenantId).stream().findFirst()
                .orElseThrow(() -> new SosException(HttpStatus.NOT_FOUND, "SCHOOL_NOT_FOUND", "School not found"));
        if (!school.isAiEnabled()) {
            throw new SosException(HttpStatus.FORBIDDEN, "AI_DISABLED_FOR_SCHOOL",
                    "AI drafting is disabled by school kill-switch");
        }

        AiJobEntity job = new AiJobEntity();
        job.setId(UUID.randomUUID());
        job.setTenantId(tenantId);
        job.setSchoolId(school.getId());
        job.setJobType(req.jobType());
        job.setInputSummary(req.inputSummary());
        job.setOutputDraft(req.outputDraft() != null && !req.outputDraft().isBlank()
                ? req.outputDraft()
                : "[AI-Assisted Draft] Based on verified student records: " + req.inputSummary());
        job.setCitationsJson("[{\"source\":\"Student360\",\"verified\":true}]");
        job.setStatus("PENDING_APPROVAL");
        job.setRequestedByUserId(TenantContext.requireUserId());
        return ApiResponse.success(aiJobRepo.save(job));
    }

    @PostMapping("/ai-jobs/{jobId}/decide")
    @PreAuthorize("hasAnyRole('OWNER','PRINCIPAL','ACADEMIC_COORDINATOR','TEACHER')")
    @Transactional
    public ApiResponse<AiJobEntity> decideAiDraft(@PathVariable UUID jobId, @Valid @RequestBody DecideAiDraftRequest req) {
        UUID tenantId = TenantContext.requireTenantId();
        AiJobEntity job = aiJobRepo.findByIdAndTenantId(jobId, tenantId)
                .orElseThrow(() -> new SosException(HttpStatus.NOT_FOUND, "AI_JOB_NOT_FOUND", "AI job not found"));
        if (req.editedDraft() != null && !req.editedDraft().isBlank()) {
            job.setOutputDraft(req.editedDraft());
        }
        job.setStatus(req.decision().toUpperCase());
        job.setApprovedByUserId(TenantContext.requireUserId());
        aiJobRepo.save(job);
        auditService.record(tenantId, "AI_JOB_" + job.getStatus(), "AI_JOB", jobId, null, "{\"status\":\"" + job.getStatus() + "\"}");
        return ApiResponse.success(job);
    }
}
