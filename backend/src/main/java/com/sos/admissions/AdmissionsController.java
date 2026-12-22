package com.sos.admissions;

import com.sos.admissions.AdmissionsRepositories.ApplicationRepo;
import com.sos.admissions.AdmissionsRepositories.LeadRepo;
import com.sos.auth.AuthRepositories.PersonRepo;
import com.sos.auth.PersonEntity;
import com.sos.finance.FeePlanEntity;
import com.sos.finance.FinanceRepositories.FeePlanRepo;
import com.sos.finance.FinanceRepositories.InvoiceRepo;
import com.sos.finance.FinanceRepositories.LedgerRepo;
import com.sos.finance.InvoiceEntity;
import com.sos.finance.LedgerEntryEntity;
import com.sos.shared.domain.ApiResponse;
import com.sos.shared.domain.SosException;
import com.sos.shared.tenant.TenantContext;
import com.sos.student.EnrollmentEntity;
import com.sos.student.GuardianEntity;
import com.sos.student.StudentEntity;
import com.sos.student.StudentGuardianEntity;
import com.sos.student.StudentRepositories.*;
import com.sos.tenancy.TenantEntity;
import com.sos.tenancy.TenancyRepositories.TenantRepo;
import com.sos.workflow.OutboxPublisher;
import com.sos.workflow.WorkflowOrchestrator;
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
import java.time.temporal.ChronoUnit;
import java.util.*;

@RestController
@RequestMapping("/api/v1/admissions")
public class AdmissionsController {

    private final LeadRepo leadRepo;
    private final ApplicationRepo applicationRepo;
    private final TenantRepo tenantRepo;
    private final PersonRepo personRepo;
    private final StudentRepo studentRepo;
    private final GuardianRepo guardianRepo;
    private final StudentGuardianRepo studentGuardianRepo;
    private final EnrollmentRepo enrollmentRepo;
    private final FeePlanRepo feePlanRepo;
    private final InvoiceRepo invoiceRepo;
    private final LedgerRepo ledgerRepo;
    private final OutboxPublisher outboxPublisher;
    private final WorkflowOrchestrator orchestrator;

    public AdmissionsController(
            LeadRepo leadRepo, ApplicationRepo applicationRepo, TenantRepo tenantRepo,
            PersonRepo personRepo, StudentRepo studentRepo, GuardianRepo guardianRepo,
            StudentGuardianRepo studentGuardianRepo, EnrollmentRepo enrollmentRepo,
            FeePlanRepo feePlanRepo, InvoiceRepo invoiceRepo, LedgerRepo ledgerRepo,
            OutboxPublisher outboxPublisher, WorkflowOrchestrator orchestrator
    ) {
        this.leadRepo = leadRepo;
        this.applicationRepo = applicationRepo;
        this.tenantRepo = tenantRepo;
        this.personRepo = personRepo;
        this.studentRepo = studentRepo;
        this.guardianRepo = guardianRepo;
        this.studentGuardianRepo = studentGuardianRepo;
        this.enrollmentRepo = enrollmentRepo;
        this.feePlanRepo = feePlanRepo;
        this.invoiceRepo = invoiceRepo;
        this.ledgerRepo = ledgerRepo;
        this.outboxPublisher = outboxPublisher;
        this.orchestrator = orchestrator;
    }

    public record LeadCreateRequest(
            @NotBlank String parentName, @NotBlank String studentName,
            @NotBlank String phone, String email, @NotBlank String gradeInterest,
            String source, UUID campusId, String notes
    ) {}

    public record PublicEnquiryRequest(
            @NotBlank String tenantCode, @NotBlank String parentName, @NotBlank String studentName,
            @NotBlank String phone, String email, @NotBlank String gradeInterest, String source
    ) {}

    public record EvaluateRequest(int score, String notes, boolean docsVerified) {}
    public record OfferRequest(@NotNull BigDecimal offerAmount, @NotBlank String offerStatus) {}
    public record ConvertRequest(@NotNull UUID academicYearId, @NotNull UUID gradeId, @NotNull UUID sectionId, UUID feePlanId, BigDecimal initialFeeAmount) {}

    @PostMapping("/public/enquiry")
    @Transactional
    public ApiResponse<Map<String, Object>> publicEnquiry(@Valid @RequestBody PublicEnquiryRequest req) {
        TenantContext.setBypass(true);
        try {
            TenantEntity tenant = tenantRepo.findByCode(req.tenantCode())
                    .orElseThrow(() -> new SosException(HttpStatus.NOT_FOUND, "TENANT_NOT_FOUND", "Unknown tenant code"));
            return ApiResponse.success(createLeadInternal(tenant.getId(), req.parentName(), req.studentName(),
                    req.phone(), req.email(), req.gradeInterest(), req.source() != null ? req.source() : "WEB", null, null));
        } finally {
            TenantContext.clear();
        }
    }

    @GetMapping("/leads")
    @PreAuthorize("hasAnyRole('OWNER','PRINCIPAL','ADMISSIONS_COUNSELOR','FRONT_OFFICE','IT_ADMIN')")
    @Transactional(readOnly = true)
    public ApiResponse<List<AdmissionLeadEntity>> listLeads() {
        return ApiResponse.success(leadRepo.findByTenantIdOrderByCreatedAtDesc(TenantContext.requireTenantId()));
    }

    @PostMapping("/leads")
    @PreAuthorize("hasAnyRole('OWNER','PRINCIPAL','ADMISSIONS_COUNSELOR','FRONT_OFFICE')")
    @Transactional
    public ApiResponse<Map<String, Object>> createLead(@Valid @RequestBody LeadCreateRequest req) {
        return ApiResponse.success(createLeadInternal(TenantContext.requireTenantId(), req.parentName(),
                req.studentName(), req.phone(), req.email(), req.gradeInterest(),
                req.source() != null ? req.source() : "WALK_IN", req.campusId(), req.notes()));
    }

    private Map<String, Object> createLeadInternal(UUID tenantId, String parentName, String studentName,
                                                   String phone, String email, String gradeInterest,
                                                   String source, UUID campusId, String notes) {
        var existing = leadRepo.findByTenantIdAndPhoneAndGradeInterest(tenantId, phone.trim(), gradeInterest.trim());
        if (existing.isPresent()) {
            return Map.of("duplicate", true, "lead", existing.get());
        }

        AdmissionLeadEntity lead = new AdmissionLeadEntity();
        lead.setId(UUID.randomUUID());
        lead.setTenantId(tenantId);
        lead.setCampusId(campusId);
        lead.setParentName(parentName);
        lead.setStudentName(studentName);
        lead.setPhone(phone.trim());
        lead.setEmail(email);
        lead.setGradeInterest(gradeInterest.trim());
        lead.setSource(source);
        lead.setLeadScore(computeLeadScore(source, email));
        lead.setNextFollowUpAt(Instant.now().plus(48, ChronoUnit.HOURS));
        lead.setNotes(notes);
        leadRepo.save(lead);

        ApplicationEntity app = new ApplicationEntity();
        app.setId(UUID.randomUUID());
        app.setTenantId(tenantId);
        app.setLeadId(lead.getId());
        app.setApplicationNo("APP-" + lead.getId().toString().substring(0, 8).toUpperCase());
        applicationRepo.save(app);

        outboxPublisher.publish(tenantId, "lead.created", Map.of(
                "leadId", lead.getId().toString(),
                "studentName", lead.getStudentName()
        ));
        orchestrator.processPendingOutbox();

        return Map.of("duplicate", false, "lead", lead, "application", app);
    }

    private int computeLeadScore(String source, String email) {
        int score = switch (source.toUpperCase()) {
            case "REFERRAL" -> 85;
            case "WALK_IN" -> 75;
            case "PHONE" -> 65;
            default -> 55;
        };
        if (email != null && !email.isBlank()) score += 10;
        return Math.min(100, score);
    }

    @PostMapping("/applications/{applicationId}/evaluate")
    @PreAuthorize("hasAnyRole('OWNER','PRINCIPAL','ADMISSIONS_COUNSELOR')")
    @Transactional
    public ApiResponse<ApplicationEntity> evaluate(@PathVariable UUID applicationId, @RequestBody EvaluateRequest req) {
        UUID tenantId = TenantContext.requireTenantId();
        ApplicationEntity app = applicationRepo.findByIdAndTenantId(applicationId, tenantId)
                .orElseThrow(() -> new SosException(HttpStatus.NOT_FOUND, "APPLICATION_NOT_FOUND", "Application not found"));
        app.setEvaluationScore(req.score());
        app.setEvaluatorNotes(req.notes());
        app.setDocsVerified(req.docsVerified());
        return ApiResponse.success(applicationRepo.save(app));
    }

    @PostMapping("/applications/{applicationId}/offer")
    @PreAuthorize("hasAnyRole('OWNER','PRINCIPAL','ADMISSIONS_COUNSELOR')")
    @Transactional
    public ApiResponse<ApplicationEntity> issueOffer(@PathVariable UUID applicationId, @Valid @RequestBody OfferRequest req) {
        UUID tenantId = TenantContext.requireTenantId();
        ApplicationEntity app = applicationRepo.findByIdAndTenantId(applicationId, tenantId)
                .orElseThrow(() -> new SosException(HttpStatus.NOT_FOUND, "APPLICATION_NOT_FOUND", "Application not found"));
        app.setOfferAmount(req.offerAmount());
        app.setOfferStatus(req.offerStatus());
        return ApiResponse.success(applicationRepo.save(app));
    }

    @PostMapping("/leads/{leadId}/convert")
    @PreAuthorize("hasAnyRole('OWNER','PRINCIPAL','ADMISSIONS_COUNSELOR','ACCOUNTANT')")
    @Transactional
    public ApiResponse<Map<String, Object>> convertLead(@PathVariable UUID leadId, @Valid @RequestBody ConvertRequest req) {
        UUID tenantId = TenantContext.requireTenantId();
        AdmissionLeadEntity lead = leadRepo.findByIdAndTenantId(leadId, tenantId)
                .orElseThrow(() -> new SosException(HttpStatus.NOT_FOUND, "LEAD_NOT_FOUND", "Lead not found"));

        // 1. Student Person & Student
        PersonEntity studentPerson = new PersonEntity();
        studentPerson.setId(UUID.randomUUID());
        studentPerson.setTenantId(tenantId);
        studentPerson.setFullName(lead.getStudentName());
        personRepo.save(studentPerson);

        StudentEntity student = new StudentEntity();
        student.setId(UUID.randomUUID());
        student.setTenantId(tenantId);
        student.setCampusId(lead.getCampusId());
        student.setPersonId(studentPerson.getId());
        student.setAdmissionNo("ADM-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase());
        studentRepo.save(student);

        // 2. Guardian Person & Guardian Link
        PersonEntity guardianPerson = new PersonEntity();
        guardianPerson.setId(UUID.randomUUID());
        guardianPerson.setTenantId(tenantId);
        guardianPerson.setFullName(lead.getParentName());
        guardianPerson.setPhone(lead.getPhone());
        guardianPerson.setEmail(lead.getEmail());
        personRepo.save(guardianPerson);

        GuardianEntity guardian = new GuardianEntity();
        guardian.setId(UUID.randomUUID());
        guardian.setTenantId(tenantId);
        guardian.setPersonId(guardianPerson.getId());
        guardianRepo.save(guardian);

        StudentGuardianEntity sg = new StudentGuardianEntity();
        sg.setId(UUID.randomUUID());
        sg.setTenantId(tenantId);
        sg.setStudentId(student.getId());
        sg.setGuardianId(guardian.getId());
        studentGuardianRepo.save(sg);

        // 3. Enrollment
        EnrollmentEntity enrollment = new EnrollmentEntity();
        enrollment.setId(UUID.randomUUID());
        enrollment.setTenantId(tenantId);
        enrollment.setStudentId(student.getId());
        enrollment.setAcademicYearId(req.academicYearId());
        enrollment.setGradeId(req.gradeId());
        enrollment.setSectionId(req.sectionId());
        enrollmentRepo.save(enrollment);

        // 4. Initial Invoice & INVOICE_DEBIT Ledger Entry
        BigDecimal invoiceAmount = req.initialFeeAmount();
        if (invoiceAmount == null && req.feePlanId() != null) {
            invoiceAmount = feePlanRepo.findByIdAndTenantId(req.feePlanId(), tenantId)
                    .map(FeePlanEntity::getAmount)
                    .orElse(new BigDecimal("25000.00"));
        }
        if (invoiceAmount == null) {
            invoiceAmount = new BigDecimal("25000.00");
        }

        InvoiceEntity inv = new InvoiceEntity();
        inv.setId(UUID.randomUUID());
        inv.setTenantId(tenantId);
        inv.setStudentId(student.getId());
        inv.setFeePlanId(req.feePlanId());
        inv.setInvoiceNo("INV-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        inv.setAmount(invoiceAmount);
        inv.setDueDate(LocalDate.now().plusDays(15));
        invoiceRepo.save(inv);

        LedgerEntryEntity ledger = new LedgerEntryEntity();
        ledger.setId(UUID.randomUUID());
        ledger.setTenantId(tenantId);
        ledger.setStudentId(student.getId());
        ledger.setInvoiceId(inv.getId());
        ledger.setEntryType("INVOICE_DEBIT");
        ledger.setAmount(invoiceAmount);
        ledger.setReferenceId(inv.getId());
        ledger.setDescription("Initial admission invoice " + inv.getInvoiceNo());
        ledgerRepo.save(ledger);

        lead.setStatus("ENROLLED");
        leadRepo.save(lead);

        return ApiResponse.success(Map.of(
                "student", student,
                "guardian", guardian,
                "enrollment", enrollment,
                "invoice", inv,
                "ledgerEntry", ledger
        ));
    }
}
