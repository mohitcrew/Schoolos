package com.sos.student;

import com.sos.auth.AuthRepositories.PersonRepo;
import com.sos.auth.PersonEntity;
import com.sos.shared.domain.ApiResponse;
import com.sos.shared.domain.SosException;
import com.sos.shared.tenant.TenantContext;
import com.sos.student.StudentRepositories.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/v1/students")
public class StudentController {

    private static final Set<String> HEALTH_PRIVILEGED_ROLES = Set.of(
            "OWNER", "PRINCIPAL", "ACADEMIC_COORDINATOR", "IT_ADMIN"
    );

    private final StudentRepo studentRepo;
    private final PersonRepo personRepo;
    private final EnrollmentRepo enrollmentRepo;
    private final StudentGuardianRepo studentGuardianRepo;
    private final GuardianRepo guardianRepo;

    public StudentController(
            StudentRepo studentRepo, PersonRepo personRepo, EnrollmentRepo enrollmentRepo,
            StudentGuardianRepo studentGuardianRepo, GuardianRepo guardianRepo
    ) {
        this.studentRepo = studentRepo;
        this.personRepo = personRepo;
        this.enrollmentRepo = enrollmentRepo;
        this.studentGuardianRepo = studentGuardianRepo;
        this.guardianRepo = guardianRepo;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('OWNER','PRINCIPAL','ACADEMIC_COORDINATOR','TEACHER','ACCOUNTANT','ADMISSIONS_COUNSELOR','FRONT_OFFICE','OPERATIONS','IT_ADMIN')")
    @Transactional(readOnly = true)
    public ApiResponse<List<Map<String, Object>>> listStudents() {
        UUID tenantId = TenantContext.requireTenantId();
        String role = TenantContext.requireRole();
        boolean canViewHealth = HEALTH_PRIVILEGED_ROLES.contains(role);
        List<Map<String, Object>> out = new ArrayList<>();
        for (StudentEntity s : studentRepo.findByTenantId(tenantId)) {
            out.add(toStudentDto(s, tenantId, canViewHealth));
        }
        return ApiResponse.success(out);
    }

    @GetMapping("/{studentId}")
    @Transactional(readOnly = true)
    public ApiResponse<Map<String, Object>> getStudent(@PathVariable UUID studentId) {
        UUID tenantId = TenantContext.requireTenantId();
        String role = TenantContext.requireRole();
        StudentEntity s = studentRepo.findByIdAndTenantId(studentId, tenantId)
                .orElseThrow(() -> new SosException(HttpStatus.NOT_FOUND, "STUDENT_NOT_FOUND", "Student not found"));

        boolean isLinkedParent = false;
        if ("PARENT".equals(role)) {
            var guardians = guardianRepo.findByTenantIdAndUserId(tenantId, TenantContext.requireUserId());
            isLinkedParent = guardians.stream().anyMatch(g ->
                    studentGuardianRepo.findByTenantIdAndGuardianId(tenantId, g.getId()).stream()
                            .anyMatch(sg -> sg.getStudentId().equals(studentId)));
            if (!isLinkedParent) {
                throw new SosException(HttpStatus.FORBIDDEN, "PARENT_SCOPE_DENIED", "Access denied to unlinked student");
            }
        }
        boolean canViewHealth = HEALTH_PRIVILEGED_ROLES.contains(role) || isLinkedParent;
        return ApiResponse.success(toStudentDto(s, tenantId, canViewHealth));
    }

    @PostMapping("/import-csv")
    @PreAuthorize("hasAnyRole('OWNER','PRINCIPAL','IT_ADMIN','FRONT_OFFICE')")
    @Transactional
    public ApiResponse<Map<String, Object>> importCsv(@RequestBody Map<String, String> body) {
        UUID tenantId = TenantContext.requireTenantId();
        String csv = body.getOrDefault("csv", "");
        String[] lines = csv.split("\\r?\\n");
        int imported = 0;
        List<Map<String, Object>> errors = new ArrayList<>();
        for (int i = 0; i < lines.length; i++) {
            String line = lines[i].trim();
            if (line.isEmpty() || (i == 0 && line.toLowerCase().startsWith("fullname"))) continue;
            String[] cols = line.split(",");
            if (cols.length < 2 || cols[0].isBlank() || cols[1].isBlank()) {
                errors.add(Map.of("row", i + 1, "error", "Missing fullName or admissionNo"));
                continue;
            }
            PersonEntity p = new PersonEntity();
            p.setId(UUID.randomUUID());
            p.setTenantId(tenantId);
            p.setFullName(cols[0].trim());
            p.setPhone(cols.length > 2 ? cols[2].trim() : null);
            personRepo.save(p);

            StudentEntity s = new StudentEntity();
            s.setId(UUID.randomUUID());
            s.setTenantId(tenantId);
            s.setPersonId(p.getId());
            s.setAdmissionNo(cols[1].trim());
            studentRepo.save(s);
            imported++;
        }
        return ApiResponse.success(Map.of("imported", imported, "errors", errors));
    }

    private Map<String, Object> toStudentDto(StudentEntity s, UUID tenantId, boolean canViewHealth) {
        PersonEntity p = personRepo.findByIdAndTenantId(s.getPersonId(), tenantId).orElse(null);
        List<EnrollmentEntity> enrollments = enrollmentRepo.findByTenantIdAndStudentId(tenantId, s.getId());
        Map<String, Object> dto = new LinkedHashMap<>();
        dto.put("id", s.getId());
        dto.put("admissionNo", s.getAdmissionNo());
        dto.put("status", s.getStatus());
        dto.put("houseName", s.getHouseName());
        dto.put("fullName", p != null ? p.getFullName() : "Student");
        dto.put("phone", p != null ? p.getPhone() : null);
        dto.put("enrollments", enrollments);
        dto.put("healthNotesRestricted", canViewHealth ? s.getHealthNotesRestricted() : "[REDACTED]");
        dto.put("specialNeedsRestricted", canViewHealth ? s.getSpecialNeedsRestricted() : "[REDACTED]");
        dto.put("healthMasked", !canViewHealth);
        return dto;
    }
}
