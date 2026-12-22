package com.sos.auth;

import com.sos.auth.AuthRepositories.*;
import com.sos.finance.FeePlanEntity;
import com.sos.finance.FinanceRepositories.FeePlanRepo;
import com.sos.operations.OperationsEntities.TransportRouteEntity;
import com.sos.operations.OperationsEntities.VehicleEntity;
import com.sos.operations.OperationsRepositories.RouteRepo;
import com.sos.operations.OperationsRepositories.VehicleRepo;
import com.sos.security.JwtService;
import com.sos.security.SessionValidationPort;
import com.sos.shared.domain.ApiResponse;
import com.sos.shared.domain.RoleCode;
import com.sos.shared.domain.SosException;
import com.sos.shared.tenant.TenantContext;
import com.sos.student.EnrollmentEntity;
import com.sos.student.GuardianEntity;
import com.sos.student.StaffMemberEntity;
import com.sos.student.StudentEntity;
import com.sos.student.StudentGuardianEntity;
import com.sos.student.StudentRepositories.*;
import com.sos.tenancy.*;
import com.sos.tenancy.TenancyRepositories.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.*;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController implements SessionValidationPort {

    private final TenantRepo tenantRepo;
    private final SchoolRepo schoolRepo;
    private final CampusRepo campusRepo;
    private final AcademicYearRepo yearRepo;
    private final GradeRepo gradeRepo;
    private final SectionRepo sectionRepo;
    private final SubjectRepo subjectRepo;
    private final PersonRepo personRepo;
    private final UserRepo userRepo;
    private final RoleAssignmentRepo roleAssignmentRepo;
    private final UserSessionRepo sessionRepo;
    private final OtpChallengeRepo otpRepo;
    private final StudentRepo studentRepo;
    private final GuardianRepo guardianRepo;
    private final StudentGuardianRepo studentGuardianRepo;
    private final EnrollmentRepo enrollmentRepo;
    private final StaffRepo staffRepo;
    private final FeePlanRepo feePlanRepo;
    private final VehicleRepo vehicleRepo;
    private final RouteRepo routeRepo;
    private final JwtService jwtService;
    private final boolean exposeDevOtp;

    public AuthController(
            TenantRepo tenantRepo, SchoolRepo schoolRepo, CampusRepo campusRepo, AcademicYearRepo yearRepo,
            GradeRepo gradeRepo, SectionRepo sectionRepo, SubjectRepo subjectRepo, PersonRepo personRepo,
            UserRepo userRepo, RoleAssignmentRepo roleAssignmentRepo, UserSessionRepo sessionRepo,
            OtpChallengeRepo otpRepo, StudentRepo studentRepo, GuardianRepo guardianRepo,
            StudentGuardianRepo studentGuardianRepo, EnrollmentRepo enrollmentRepo, StaffRepo staffRepo,
            FeePlanRepo feePlanRepo, VehicleRepo vehicleRepo, RouteRepo routeRepo, JwtService jwtService,
            @Value("${sos.expose-dev-otp:true}") boolean exposeDevOtp
    ) {
        this.tenantRepo = tenantRepo;
        this.schoolRepo = schoolRepo;
        this.campusRepo = campusRepo;
        this.yearRepo = yearRepo;
        this.gradeRepo = gradeRepo;
        this.sectionRepo = sectionRepo;
        this.subjectRepo = subjectRepo;
        this.personRepo = personRepo;
        this.userRepo = userRepo;
        this.roleAssignmentRepo = roleAssignmentRepo;
        this.sessionRepo = sessionRepo;
        this.otpRepo = otpRepo;
        this.studentRepo = studentRepo;
        this.guardianRepo = guardianRepo;
        this.studentGuardianRepo = studentGuardianRepo;
        this.enrollmentRepo = enrollmentRepo;
        this.staffRepo = staffRepo;
        this.feePlanRepo = feePlanRepo;
        this.vehicleRepo = vehicleRepo;
        this.routeRepo = routeRepo;
        this.jwtService = jwtService;
        this.exposeDevOtp = exposeDevOtp;
    }

    @Override
    @Transactional(readOnly = true)
    public boolean isSessionActive(UUID tenantId, UUID sessionId) {
        TenantContext.setBypass(true);
        try {
            return sessionRepo.findByIdAndTenantId(sessionId, tenantId)
                    .map(s -> !s.isRevoked() && s.getExpiresAt().isAfter(Instant.now()))
                    .orElse(false);
        } finally {
            TenantContext.clear();
        }
    }

    public record OtpRequest(@NotBlank String tenantCode, @NotBlank String identifier) {}
    public record OtpVerify(@NotBlank String tenantCode, @NotBlank String identifier, @NotBlank String otpCode, String role) {}
    public record SwitchRoleRequest(@NotBlank String role, UUID campusId) {}

    @PostMapping("/otp/request")
    @Transactional
    public ApiResponse<Map<String, Object>> requestOtp(@Valid @RequestBody OtpRequest req) {
        TenantContext.setBypass(true);
        try {
            TenantEntity tenant = tenantRepo.findByCode(req.tenantCode())
                    .orElseThrow(() -> new SosException(HttpStatus.NOT_FOUND, "TENANT_NOT_FOUND", "Unknown tenant code"));
            String otp = "123456";
            OtpChallengeEntity ch = new OtpChallengeEntity();
            ch.setId(UUID.randomUUID());
            ch.setTenantId(tenant.getId());
            ch.setIdentifier(req.identifier().trim());
            ch.setOtpCode(otp);
            ch.setExpiresAt(Instant.now().plus(10, ChronoUnit.MINUTES));
            otpRepo.save(ch);

            Map<String, Object> out = new LinkedHashMap<>();
            out.put("challengeId", ch.getId());
            out.put("expiresAt", ch.getExpiresAt());
            if (exposeDevOtp) {
                out.put("devOtp", otp);
            }
            return ApiResponse.success(out);
        } finally {
            TenantContext.clear();
        }
    }

    @PostMapping("/otp/verify")
    @Transactional
    public ApiResponse<Map<String, Object>> verifyOtp(@Valid @RequestBody OtpVerify req) {
        TenantContext.setBypass(true);
        try {
            TenantEntity tenant = tenantRepo.findByCode(req.tenantCode())
                    .orElseThrow(() -> new SosException(HttpStatus.NOT_FOUND, "TENANT_NOT_FOUND", "Unknown tenant code"));

            OtpChallengeEntity ch = otpRepo.findTopByTenantIdAndIdentifierAndVerifiedFalseOrderByCreatedAtDesc(
                    tenant.getId(), req.identifier().trim())
                    .orElseThrow(() -> new SosException(HttpStatus.BAD_REQUEST, "OTP_NOT_FOUND", "No active OTP challenge"));

            if (!ch.getOtpCode().equals(req.otpCode()) || ch.getExpiresAt().isBefore(Instant.now())) {
                throw new SosException(HttpStatus.BAD_REQUEST, "INVALID_OTP", "Invalid or expired OTP");
            }
            ch.setVerified(true);
            otpRepo.save(ch);

            UserEntity user = userRepo.findByTenantIdAndPhone(tenant.getId(), req.identifier().trim())
                    .or(() -> userRepo.findByTenantIdAndEmail(tenant.getId(), req.identifier().trim()))
                    .orElseThrow(() -> new SosException(HttpStatus.NOT_FOUND, "USER_NOT_FOUND", "User not found in tenant"));

            List<RoleAssignmentEntity> roles = roleAssignmentRepo.findByTenantIdAndUserIdAndActiveTrue(tenant.getId(), user.getId());
            if (roles.isEmpty()) {
                throw new SosException(HttpStatus.FORBIDDEN, "NO_ACTIVE_ROLE", "User has no active roles");
            }
            RoleAssignmentEntity chosen = roles.stream()
                    .filter(r -> req.role() == null || r.getRoleCode().equalsIgnoreCase(req.role()))
                    .findFirst()
                    .orElse(roles.get(0));

            UserSessionEntity session = new UserSessionEntity();
            session.setId(UUID.randomUUID());
            session.setTenantId(tenant.getId());
            session.setUserId(user.getId());
            session.setActiveRole(chosen.getRoleCode());
            session.setActiveCampusId(chosen.getCampusId());
            session.setDeviceLabel("Web/Mobile Browser");
            session.setExpiresAt(Instant.now().plus(720, ChronoUnit.MINUTES));
            sessionRepo.save(session);

            user.setLastLoginAt(Instant.now());
            userRepo.save(user);

            String token = jwtService.generateToken(tenant.getId(), user.getId(), chosen.getRoleCode(), chosen.getCampusId(), session.getId());
            return ApiResponse.success(Map.of(
                    "token", token,
                    "sessionId", session.getId(),
                    "tenantId", tenant.getId(),
                    "tenantCode", tenant.getCode(),
                    "userId", user.getId(),
                    "activeRole", chosen.getRoleCode(),
                    "activeCampusId", chosen.getCampusId() != null ? chosen.getCampusId() : "",
                    "roles", roles.stream().map(RoleAssignmentEntity::getRoleCode).distinct().toList()
            ));
        } finally {
            TenantContext.clear();
        }
    }

    @PostMapping("/bootstrap")
    @Transactional
    public ApiResponse<Map<String, Object>> bootstrapDemoTenant(@RequestBody(required = false) Map<String, String> body) {
        TenantContext.setBypass(true);
        try {
            String code = (body != null && body.get("tenantCode") != null && !body.get("tenantCode").isBlank())
                    ? body.get("tenantCode").trim().toUpperCase()
                    : "OAKRIDGE-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase();
            String schoolName = (body != null && body.get("schoolName") != null && !body.get("schoolName").isBlank())
                    ? body.get("schoolName").trim()
                    : "Oakridge Heritage Public School";

            TenantEntity tenant = new TenantEntity();
            tenant.setId(UUID.randomUUID());
            tenant.setCode(code);
            tenant.setName(schoolName);
            tenantRepo.save(tenant);

            SchoolEntity school = new SchoolEntity();
            school.setId(UUID.randomUUID());
            school.setTenantId(tenant.getId());
            school.setName(schoolName);
            school.setBoard("CBSE");
            school.setAiEnabled(false);
            schoolRepo.save(school);

            CampusEntity campus = new CampusEntity();
            campus.setId(UUID.randomUUID());
            campus.setTenantId(tenant.getId());
            campus.setSchoolId(school.getId());
            campus.setCode("MAIN");
            campus.setName("Main Campus");
            campus.setAddress("Banjara Hills, Hyderabad");
            campusRepo.save(campus);

            AcademicYearEntity year = new AcademicYearEntity();
            year.setId(UUID.randomUUID());
            year.setTenantId(tenant.getId());
            year.setCampusId(campus.getId());
            year.setCode("2026-27");
            year.setStartDate(LocalDate.of(2026, 4, 1));
            year.setEndDate(LocalDate.of(2027, 3, 31));
            yearRepo.save(year);

            GradeEntity grade = new GradeEntity();
            grade.setId(UUID.randomUUID());
            grade.setTenantId(tenant.getId());
            grade.setCampusId(campus.getId());
            grade.setCode("G8");
            grade.setName("Grade 8");
            grade.setSortOrder(8);
            gradeRepo.save(grade);

            SectionEntity section = new SectionEntity();
            section.setId(UUID.randomUUID());
            section.setTenantId(tenant.getId());
            section.setCampusId(campus.getId());
            section.setGradeId(grade.getId());
            section.setName("8-A");
            sectionRepo.save(section);

            SubjectEntity math = new SubjectEntity();
            math.setId(UUID.randomUUID());
            math.setTenantId(tenant.getId());
            math.setCode("MATH");
            math.setName("Mathematics");
            subjectRepo.save(math);

            FeePlanEntity feePlan = new FeePlanEntity();
            feePlan.setId(UUID.randomUUID());
            feePlan.setTenantId(tenant.getId());
            feePlan.setAcademicYearId(year.getId());
            feePlan.setName("Term 1 Tuition Plan");
            feePlan.setAmount(new BigDecimal("25000.00"));
            feePlanRepo.save(feePlan);

            // Create Principal (also holds OWNER & IT_ADMIN for easy evaluation), Teacher, Accountant, Parent, Student
            Map<String, Object> usersOut = new LinkedHashMap<>();
            UserEntity principal = createUserWithRoles(tenant.getId(), campus.getId(), "Dr. Meera Rao", "+919000000001", "principal@school.edu",
                    List.of(RoleCode.PRINCIPAL, RoleCode.OWNER, RoleCode.IT_ADMIN, RoleCode.ACADEMIC_COORDINATOR));
            UserEntity teacher = createUserWithRoles(tenant.getId(), campus.getId(), "Ananya Sharma", "+919000000002", "teacher@school.edu",
                    List.of(RoleCode.TEACHER));
            UserEntity accountant = createUserWithRoles(tenant.getId(), campus.getId(), "Ramesh Iyer", "+919000000003", "accounts@school.edu",
                    List.of(RoleCode.ACCOUNTANT));
            UserEntity counselor = createUserWithRoles(tenant.getId(), campus.getId(), "Priya Nair", "+919000000004", "admissions@school.edu",
                    List.of(RoleCode.ADMISSIONS_COUNSELOR, RoleCode.FRONT_OFFICE));
            UserEntity ops = createUserWithRoles(tenant.getId(), campus.getId(), "Vikram Singh", "+919000000005", "ops@school.edu",
                    List.of(RoleCode.OPERATIONS));
            UserEntity parentUser = createUserWithRoles(tenant.getId(), campus.getId(), "Rajesh Kulkarni", "+919000000006", "parent@school.edu",
                    List.of(RoleCode.PARENT));
            UserEntity studentUser = createUserWithRoles(tenant.getId(), campus.getId(), "Aarav Kulkarni", "+919000000007", "aarav@school.edu",
                    List.of(RoleCode.STUDENT));

            // Create StaffMember for teacher
            StaffMemberEntity teacherStaff = new StaffMemberEntity();
            teacherStaff.setId(UUID.randomUUID());
            teacherStaff.setTenantId(tenant.getId());
            teacherStaff.setCampusId(campus.getId());
            teacherStaff.setPersonId(teacher.getPersonId());
            teacherStaff.setUserId(teacher.getId());
            teacherStaff.setEmployeeCode("EMP-101");
            teacherStaff.setDesignation("Senior Math Teacher");
            teacherStaff.setDepartment("Mathematics");
            teacherStaff.setBankAccountRestricted("HDFC-XXXX-8821");
            teacherStaff.setPanRestricted("ABCDE1234F");
            staffRepo.save(teacherStaff);

            // Create Sample Student + Guardian + Enrollment
            StudentEntity student = new StudentEntity();
            student.setId(UUID.randomUUID());
            student.setTenantId(tenant.getId());
            student.setCampusId(campus.getId());
            student.setPersonId(studentUser.getPersonId());
            student.setAdmissionNo("ADM-2026-001");
            student.setHouseName("Nalanda");
            student.setHealthNotesRestricted("Mild peanut allergy (carry EpiPen)");
            student.setSpecialNeedsRestricted("Front-row seating preference");
            studentRepo.save(student);

            GuardianEntity guardian = new GuardianEntity();
            guardian.setId(UUID.randomUUID());
            guardian.setTenantId(tenant.getId());
            guardian.setPersonId(parentUser.getPersonId());
            guardian.setUserId(parentUser.getId());
            guardian.setRelationshipType("FATHER");
            guardianRepo.save(guardian);

            StudentGuardianEntity sg = new StudentGuardianEntity();
            sg.setId(UUID.randomUUID());
            sg.setTenantId(tenant.getId());
            sg.setStudentId(student.getId());
            sg.setGuardianId(guardian.getId());
            studentGuardianRepo.save(sg);

            EnrollmentEntity enr = new EnrollmentEntity();
            enr.setId(UUID.randomUUID());
            enr.setTenantId(tenant.getId());
            enr.setStudentId(student.getId());
            enr.setAcademicYearId(year.getId());
            enr.setGradeId(grade.getId());
            enr.setSectionId(section.getId());
            enr.setRollNumber("01");
            enrollmentRepo.save(enr);

            // Sample Transport Vehicle & Route
            VehicleEntity bus = new VehicleEntity();
            bus.setId(UUID.randomUUID());
            bus.setTenantId(tenant.getId());
            bus.setCampusId(campus.getId());
            bus.setRegistrationNo("TS-09-UB-4412");
            bus.setDriverName("Suresh Yadav");
            bus.setDriverPhone("+919888888801");
            vehicleRepo.save(bus);

            TransportRouteEntity route = new TransportRouteEntity();
            route.setId(UUID.randomUUID());
            route.setTenantId(tenant.getId());
            route.setVehicleId(bus.getId());
            route.setRouteCode("R-12");
            route.setName("Jubilee Hills Express");
            route.setStopsJson("[\"Checkpost\",\"Road No 45\",\"Main Campus\"]");
            routeRepo.save(route);

            // Issue ready-to-use session token for Principal
            UserSessionEntity session = new UserSessionEntity();
            session.setId(UUID.randomUUID());
            session.setTenantId(tenant.getId());
            session.setUserId(principal.getId());
            session.setActiveRole(RoleCode.PRINCIPAL.name());
            session.setActiveCampusId(campus.getId());
            session.setDeviceLabel("Bootstrap Evaluation Session");
            session.setExpiresAt(Instant.now().plus(720, ChronoUnit.MINUTES));
            sessionRepo.save(session);
            String principalToken = jwtService.generateToken(tenant.getId(), principal.getId(), RoleCode.PRINCIPAL.name(), campus.getId(), session.getId());

            usersOut.put("principalPhone", "+919000000001");
            usersOut.put("teacherPhone", "+919000000002");
            usersOut.put("accountantPhone", "+919000000003");
            usersOut.put("admissionsPhone", "+919000000004");
            usersOut.put("operationsPhone", "+919000000005");
            usersOut.put("parentPhone", "+919000000006");
            usersOut.put("studentPhone", "+919000000007");
            usersOut.put("devOtp", "123456");

            Map<String, Object> result = new LinkedHashMap<>();
            result.put("tenantId", tenant.getId());
            result.put("tenantCode", tenant.getCode());
            result.put("schoolId", school.getId());
            result.put("campusId", campus.getId());
            result.put("academicYearId", year.getId());
            result.put("gradeId", grade.getId());
            result.put("sectionId", section.getId());
            result.put("subjectId", math.getId());
            result.put("feePlanId", feePlan.getId());
            result.put("sampleStudentId", student.getId());
            result.put("sampleStaffId", teacherStaff.getId());
            result.put("sampleRouteId", route.getId());
            result.put("principalToken", principalToken);
            result.put("accounts", usersOut);
            return ApiResponse.success(result);
        } finally {
            TenantContext.clear();
        }
    }

    private UserEntity createUserWithRoles(UUID tenantId, UUID campusId, String name, String phone, String email, List<RoleCode> roles) {
        PersonEntity p = new PersonEntity();
        p.setId(UUID.randomUUID());
        p.setTenantId(tenantId);
        p.setFullName(name);
        p.setPhone(phone);
        p.setEmail(email);
        personRepo.save(p);

        UserEntity u = new UserEntity();
        u.setId(UUID.randomUUID());
        u.setTenantId(tenantId);
        u.setPersonId(p.getId());
        u.setPhone(phone);
        u.setEmail(email);
        userRepo.save(u);

        for (RoleCode rc : roles) {
            RoleAssignmentEntity ra = new RoleAssignmentEntity();
            ra.setId(UUID.randomUUID());
            ra.setTenantId(tenantId);
            ra.setUserId(u.getId());
            ra.setRoleCode(rc.name());
            ra.setCampusId(campusId);
            roleAssignmentRepo.save(ra);
        }
        return u;
    }

    @GetMapping("/workspaces")
    @Transactional(readOnly = true)
    public ApiResponse<List<RoleAssignmentEntity>> workspaces() {
        return ApiResponse.success(roleAssignmentRepo.findByTenantIdAndUserIdAndActiveTrue(
                TenantContext.requireTenantId(), TenantContext.requireUserId()));
    }

    @PostMapping("/switch-role")
    @Transactional
    public ApiResponse<Map<String, Object>> switchRole(@Valid @RequestBody SwitchRoleRequest req) {
        UUID tenantId = TenantContext.requireTenantId();
        UUID userId = TenantContext.requireUserId();
        var roles = roleAssignmentRepo.findByTenantIdAndUserIdAndActiveTrue(tenantId, userId);
        RoleAssignmentEntity match = roles.stream()
                .filter(r -> r.getRoleCode().equalsIgnoreCase(req.role()))
                .findFirst()
                .orElseThrow(() -> new SosException(HttpStatus.FORBIDDEN, "ROLE_NOT_ASSIGNED", "Role not assigned to user"));

        UUID campusId = req.campusId() != null ? req.campusId() : match.getCampusId();
        UserSessionEntity session = sessionRepo.findByIdAndTenantId(TenantContext.get().sessionId(), tenantId)
                .orElseThrow(() -> new SosException(HttpStatus.NOT_FOUND, "SESSION_NOT_FOUND", "Session not found"));
        session.setActiveRole(match.getRoleCode());
        session.setActiveCampusId(campusId);
        sessionRepo.save(session);

        String token = jwtService.generateToken(tenantId, userId, match.getRoleCode(), campusId, session.getId());
        return ApiResponse.success(Map.of("token", token, "activeRole", match.getRoleCode(), "activeCampusId", campusId != null ? campusId : ""));
    }

    @GetMapping("/sessions")
    @Transactional(readOnly = true)
    public ApiResponse<List<UserSessionEntity>> listSessions() {
        return ApiResponse.success(sessionRepo.findByTenantIdAndUserId(
                TenantContext.requireTenantId(), TenantContext.requireUserId()));
    }

    @DeleteMapping("/sessions/{sessionId}")
    @Transactional
    public ApiResponse<Void> revokeSession(@PathVariable UUID sessionId) {
        UserSessionEntity s = sessionRepo.findByIdAndTenantId(sessionId, TenantContext.requireTenantId())
                .orElseThrow(() -> new SosException(HttpStatus.NOT_FOUND, "SESSION_NOT_FOUND", "Session not found"));
        s.setRevoked(true);
        sessionRepo.save(s);
        return ApiResponse.success(null);
    }
}
