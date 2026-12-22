package com.sos.academics;

import com.sos.academics.AcademicsRepositories.*;
import com.sos.shared.domain.ApiResponse;
import com.sos.shared.domain.SosException;
import com.sos.shared.tenant.TenantContext;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/academics")
public class AcademicsController {

    private final AssignmentRepo assignmentRepo;
    private final SubmissionRepo submissionRepo;
    private final AssessmentRepo assessmentRepo;
    private final GradeMarkRepo gradeMarkRepo;
    private final ReportCardRepo reportCardRepo;

    public AcademicsController(
            AssignmentRepo assignmentRepo, SubmissionRepo submissionRepo,
            AssessmentRepo assessmentRepo, GradeMarkRepo gradeMarkRepo, ReportCardRepo reportCardRepo
    ) {
        this.assignmentRepo = assignmentRepo;
        this.submissionRepo = submissionRepo;
        this.assessmentRepo = assessmentRepo;
        this.gradeMarkRepo = gradeMarkRepo;
        this.reportCardRepo = reportCardRepo;
    }

    public record CreateAssignmentRequest(@NotNull UUID sectionId, UUID subjectId, @NotBlank String title, String instructions, Instant dueAt, int maxMarks) {}
    public record SubmitHomeworkRequest(@NotNull UUID studentId, String content, String attachmentKey) {}
    public record GradeSubmissionRequest(int marksAwarded, String feedback) {}
    public record CreateAssessmentRequest(@NotNull UUID sectionId, UUID subjectId, @NotBlank String title, LocalDate examDate, BigDecimal maxMarks) {}
    public record EnterMarkRequest(@NotNull UUID studentId, @NotNull BigDecimal marksObtained, String remarks) {}
    public record CreateReportCardRequest(@NotNull UUID studentId, @NotNull UUID academicYearId, @NotBlank String termName, @NotNull BigDecimal totalPercentage, String narrativeDraft, boolean aiAssisted) {}

    @GetMapping("/assignments")
    @Transactional(readOnly = true)
    public ApiResponse<List<AssignmentEntity>> listAssignments() {
        return ApiResponse.success(assignmentRepo.findByTenantIdOrderByDueAtAsc(TenantContext.requireTenantId()));
    }

    @PostMapping("/assignments")
    @PreAuthorize("hasAnyRole('OWNER','PRINCIPAL','ACADEMIC_COORDINATOR','TEACHER')")
    @Transactional
    public ApiResponse<AssignmentEntity> createAssignment(@Valid @RequestBody CreateAssignmentRequest req) {
        AssignmentEntity a = new AssignmentEntity();
        a.setId(UUID.randomUUID());
        a.setTenantId(TenantContext.requireTenantId());
        a.setSectionId(req.sectionId());
        a.setSubjectId(req.subjectId());
        a.setTitle(req.title());
        a.setInstructions(req.instructions());
        a.setDueAt(req.dueAt() != null ? req.dueAt() : Instant.now().plusSeconds(86400));
        a.setMaxMarks(req.maxMarks() > 0 ? req.maxMarks() : 10);
        a.setCreatedByUserId(TenantContext.requireUserId());
        return ApiResponse.success(assignmentRepo.save(a));
    }

    @PostMapping("/assignments/{assignmentId}/submit")
    @Transactional
    public ApiResponse<SubmissionEntity> submitHomework(@PathVariable UUID assignmentId, @Valid @RequestBody SubmitHomeworkRequest req) {
        UUID tenantId = TenantContext.requireTenantId();
        AssignmentEntity a = assignmentRepo.findByIdAndTenantId(assignmentId, tenantId)
                .orElseThrow(() -> new SosException(HttpStatus.NOT_FOUND, "ASSIGNMENT_NOT_FOUND", "Assignment not found"));
        SubmissionEntity s = new SubmissionEntity();
        s.setId(UUID.randomUUID());
        s.setTenantId(tenantId);
        s.setAssignmentId(assignmentId);
        s.setStudentId(req.studentId());
        s.setContent(req.content());
        s.setAttachmentKey(req.attachmentKey());
        s.setStatus(Instant.now().isAfter(a.getDueAt()) ? "LATE" : "SUBMITTED");
        return ApiResponse.success(submissionRepo.save(s));
    }

    @PostMapping("/submissions/{submissionId}/grade")
    @PreAuthorize("hasAnyRole('OWNER','PRINCIPAL','ACADEMIC_COORDINATOR','TEACHER')")
    @Transactional
    public ApiResponse<SubmissionEntity> gradeSubmission(@PathVariable UUID submissionId, @RequestBody GradeSubmissionRequest req) {
        SubmissionEntity s = submissionRepo.findByIdAndTenantId(submissionId, TenantContext.requireTenantId())
                .orElseThrow(() -> new SosException(HttpStatus.NOT_FOUND, "SUBMISSION_NOT_FOUND", "Submission not found"));
        s.setMarksAwarded(req.marksAwarded());
        s.setFeedback(req.feedback());
        s.setStatus("GRADED");
        return ApiResponse.success(submissionRepo.save(s));
    }

    @GetMapping("/assessments")
    @Transactional(readOnly = true)
    public ApiResponse<List<AssessmentEntity>> listAssessments() {
        return ApiResponse.success(assessmentRepo.findByTenantId(TenantContext.requireTenantId()));
    }

    @PostMapping("/assessments")
    @PreAuthorize("hasAnyRole('OWNER','PRINCIPAL','ACADEMIC_COORDINATOR','TEACHER')")
    @Transactional
    public ApiResponse<AssessmentEntity> createAssessment(@Valid @RequestBody CreateAssessmentRequest req) {
        AssessmentEntity a = new AssessmentEntity();
        a.setId(UUID.randomUUID());
        a.setTenantId(TenantContext.requireTenantId());
        a.setSectionId(req.sectionId());
        a.setSubjectId(req.subjectId());
        a.setTitle(req.title());
        a.setExamDate(req.examDate() != null ? req.examDate() : LocalDate.now());
        a.setMaxMarks(req.maxMarks() != null ? req.maxMarks() : new BigDecimal("100.00"));
        return ApiResponse.success(assessmentRepo.save(a));
    }

    @PostMapping("/assessments/{assessmentId}/marks")
    @PreAuthorize("hasAnyRole('OWNER','PRINCIPAL','ACADEMIC_COORDINATOR','TEACHER')")
    @Transactional
    public ApiResponse<GradeMarkEntity> enterMark(@PathVariable UUID assessmentId, @Valid @RequestBody EnterMarkRequest req) {
        UUID tenantId = TenantContext.requireTenantId();
        AssessmentEntity a = assessmentRepo.findByIdAndTenantId(assessmentId, tenantId)
                .orElseThrow(() -> new SosException(HttpStatus.NOT_FOUND, "ASSESSMENT_NOT_FOUND", "Assessment not found"));
        if (req.marksObtained().compareTo(a.getMaxMarks()) > 0) {
            throw new SosException(HttpStatus.BAD_REQUEST, "MARKS_EXCEED_MAX", "Marks exceed assessment maxMarks");
        }
        GradeMarkEntity gm = new GradeMarkEntity();
        gm.setId(UUID.randomUUID());
        gm.setTenantId(tenantId);
        gm.setAssessmentId(assessmentId);
        gm.setStudentId(req.studentId());
        gm.setMarksObtained(req.marksObtained());
        gm.setRemarks(req.remarks());
        return ApiResponse.success(gradeMarkRepo.save(gm));
    }

    @GetMapping("/report-cards")
    @Transactional(readOnly = true)
    public ApiResponse<List<ReportCardEntity>> listReportCards(@RequestParam(required = false) UUID studentId) {
        UUID tenantId = TenantContext.requireTenantId();
        String role = TenantContext.requireRole();
        boolean onlyPublished = "PARENT".equals(role) || "STUDENT".equals(role);
        if (studentId != null) {
            return ApiResponse.success(onlyPublished
                    ? reportCardRepo.findByTenantIdAndStudentIdAndStatus(tenantId, studentId, "PUBLISHED")
                    : reportCardRepo.findByTenantIdAndStudentId(tenantId, studentId));
        }
        List<ReportCardEntity> all = reportCardRepo.findByTenantId(tenantId);
        return ApiResponse.success(onlyPublished ? all.stream().filter(r -> "PUBLISHED".equals(r.getStatus())).toList() : all);
    }

    @PostMapping("/report-cards")
    @PreAuthorize("hasAnyRole('OWNER','PRINCIPAL','ACADEMIC_COORDINATOR','TEACHER')")
    @Transactional
    public ApiResponse<ReportCardEntity> createReportCardDraft(@Valid @RequestBody CreateReportCardRequest req) {
        ReportCardEntity rc = new ReportCardEntity();
        rc.setId(UUID.randomUUID());
        rc.setTenantId(TenantContext.requireTenantId());
        rc.setStudentId(req.studentId());
        rc.setAcademicYearId(req.academicYearId());
        rc.setTermName(req.termName());
        rc.setTotalPercentage(req.totalPercentage());
        rc.setNarrativeDraft(req.narrativeDraft());
        rc.setAiAssisted(req.aiAssisted());
        rc.setStatus("DRAFT");
        return ApiResponse.success(reportCardRepo.save(rc));
    }

    @PostMapping("/report-cards/{reportCardId}/publish")
    @PreAuthorize("hasAnyRole('OWNER','PRINCIPAL')")
    @Transactional
    public ApiResponse<ReportCardEntity> publishReportCard(@PathVariable UUID reportCardId) {
        ReportCardEntity rc = reportCardRepo.findByIdAndTenantId(reportCardId, TenantContext.requireTenantId())
                .orElseThrow(() -> new SosException(HttpStatus.NOT_FOUND, "REPORT_CARD_NOT_FOUND", "Report card not found"));
        rc.setStatus("PUBLISHED");
        rc.setPublishedByUserId(TenantContext.requireUserId());
        rc.setPublishedAt(Instant.now());
        return ApiResponse.success(reportCardRepo.save(rc));
    }

    @GetMapping("/students/{studentId}/growth")
    @Transactional(readOnly = true)
    public ApiResponse<Map<String, Object>> studentGrowth(@PathVariable UUID studentId) {
        UUID tenantId = TenantContext.requireTenantId();
        return ApiResponse.success(Map.of(
                "studentId", studentId,
                "marks", gradeMarkRepo.findByTenantIdAndStudentId(tenantId, studentId),
                "publishedReportCards", reportCardRepo.findByTenantIdAndStudentIdAndStatus(tenantId, studentId, "PUBLISHED")
        ));
    }
}
