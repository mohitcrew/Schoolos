package com.sos.tenancy;

import com.sos.shared.domain.ApiResponse;
import com.sos.shared.domain.SosException;
import com.sos.shared.tenant.TenantContext;
import com.sos.tenancy.TenancyRepositories.*;
import com.sos.workflow.AuditService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/tenancy")
public class TenancyController {

    private final SchoolRepo schoolRepo;
    private final CampusRepo campusRepo;
    private final AcademicYearRepo yearRepo;
    private final GradeRepo gradeRepo;
    private final SectionRepo sectionRepo;
    private final SubjectRepo subjectRepo;
    private final AuditService auditService;

    public TenancyController(SchoolRepo schoolRepo, CampusRepo campusRepo, AcademicYearRepo yearRepo,
                             GradeRepo gradeRepo, SectionRepo sectionRepo, SubjectRepo subjectRepo, AuditService auditService) {
        this.schoolRepo = schoolRepo;
        this.campusRepo = campusRepo;
        this.yearRepo = yearRepo;
        this.gradeRepo = gradeRepo;
        this.sectionRepo = sectionRepo;
        this.subjectRepo = subjectRepo;
        this.auditService = auditService;
    }

    public record AiToggleRequest(boolean aiEnabled) {}
    public record CreateCampusRequest(@NotBlank String code, @NotBlank String name, String address, int capacity) {}
    public record CreateSectionRequest(UUID campusId, UUID gradeId, @NotBlank String name, int capacity) {}

    @GetMapping("/schools")
    @Transactional(readOnly = true)
    public ApiResponse<List<SchoolEntity>> listSchools() {
        return ApiResponse.success(schoolRepo.findByTenantId(TenantContext.requireTenantId()));
    }

    @PatchMapping("/schools/{schoolId}/ai")
    @PreAuthorize("hasAnyRole('OWNER','PRINCIPAL','IT_ADMIN')")
    @Transactional
    public ApiResponse<SchoolEntity> toggleSchoolAi(@PathVariable UUID schoolId, @RequestBody AiToggleRequest req) {
        UUID tenantId = TenantContext.requireTenantId();
        SchoolEntity school = schoolRepo.findByIdAndTenantId(schoolId, tenantId)
                .orElseThrow(() -> new SosException(HttpStatus.NOT_FOUND, "SCHOOL_NOT_FOUND", "School not found"));
        boolean before = school.isAiEnabled();
        school.setAiEnabled(req.aiEnabled());
        schoolRepo.save(school);
        auditService.record(tenantId, "SCHOOL_AI_TOGGLED", "SCHOOL", schoolId,
                "{\"aiEnabled\":" + before + "}", "{\"aiEnabled\":" + req.aiEnabled() + "}");
        return ApiResponse.success(school);
    }

    @GetMapping("/campuses")
    @Transactional(readOnly = true)
    public ApiResponse<List<CampusEntity>> listCampuses() {
        return ApiResponse.success(campusRepo.findByTenantId(TenantContext.requireTenantId()));
    }

    @PostMapping("/campuses")
    @PreAuthorize("hasAnyRole('OWNER','IT_ADMIN')")
    @Transactional
    public ApiResponse<CampusEntity> createCampus(@Valid @RequestBody CreateCampusRequest req) {
        UUID tenantId = TenantContext.requireTenantId();
        SchoolEntity school = schoolRepo.findByTenantId(tenantId).stream().findFirst()
                .orElseThrow(() -> new SosException(HttpStatus.NOT_FOUND, "SCHOOL_NOT_FOUND", "No school found"));
        CampusEntity c = new CampusEntity();
        c.setId(UUID.randomUUID());
        c.setTenantId(tenantId);
        c.setSchoolId(school.getId());
        c.setCode(req.code());
        c.setName(req.name());
        c.setAddress(req.address());
        c.setCapacity(req.capacity() > 0 ? req.capacity() : 1000);
        return ApiResponse.success(campusRepo.save(c));
    }

    @GetMapping("/academic-years")
    @Transactional(readOnly = true)
    public ApiResponse<List<AcademicYearEntity>> listYears() {
        return ApiResponse.success(yearRepo.findByTenantId(TenantContext.requireTenantId()));
    }

    @PostMapping("/academic-years/{yearId}/roll-forward")
    @PreAuthorize("hasAnyRole('OWNER','PRINCIPAL','IT_ADMIN')")
    @Transactional
    public ApiResponse<AcademicYearEntity> rollForward(@PathVariable UUID yearId, @RequestBody Map<String, String> body) {
        UUID tenantId = TenantContext.requireTenantId();
        AcademicYearEntity current = yearRepo.findByIdAndTenantId(yearId, tenantId)
                .orElseThrow(() -> new SosException(HttpStatus.NOT_FOUND, "YEAR_NOT_FOUND", "Academic year not found"));
        current.setStatus("CLOSED");
        yearRepo.save(current);

        AcademicYearEntity next = new AcademicYearEntity();
        next.setId(UUID.randomUUID());
        next.setTenantId(tenantId);
        next.setCampusId(current.getCampusId());
        next.setCode(body.getOrDefault("nextCode", "2027-28"));
        next.setStartDate(LocalDate.parse(body.getOrDefault("startDate", current.getStartDate().plusYears(1).toString())));
        next.setEndDate(LocalDate.parse(body.getOrDefault("endDate", current.getEndDate().plusYears(1).toString())));
        next.setStatus("OPEN");
        return ApiResponse.success(yearRepo.save(next));
    }

    @GetMapping("/structure")
    @Transactional(readOnly = true)
    public ApiResponse<Map<String, Object>> structure() {
        UUID tenantId = TenantContext.requireTenantId();
        return ApiResponse.success(Map.of(
                "grades", gradeRepo.findByTenantId(tenantId),
                "sections", sectionRepo.findByTenantId(tenantId),
                "subjects", subjectRepo.findByTenantId(tenantId)
        ));
    }

    @PostMapping("/sections")
    @PreAuthorize("hasAnyRole('OWNER','PRINCIPAL','IT_ADMIN')")
    @Transactional
    public ApiResponse<SectionEntity> createSection(@Valid @RequestBody CreateSectionRequest req) {
        SectionEntity s = new SectionEntity();
        s.setId(UUID.randomUUID());
        s.setTenantId(TenantContext.requireTenantId());
        s.setCampusId(req.campusId());
        s.setGradeId(req.gradeId());
        s.setName(req.name());
        s.setCapacity(req.capacity() > 0 ? req.capacity() : 40);
        return ApiResponse.success(sectionRepo.save(s));
    }
}
