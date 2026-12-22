package com.sos.student;

import com.sos.auth.AuthRepositories.PersonRepo;
import com.sos.auth.PersonEntity;
import com.sos.shared.domain.ApiResponse;
import com.sos.shared.tenant.TenantContext;
import com.sos.student.StudentRepositories.StaffRepo;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/v1/staff")
public class StaffController {

    private static final Set<String> HR_PRIVILEGED_ROLES = Set.of("OWNER", "PRINCIPAL", "ACCOUNTANT", "IT_ADMIN");
    private final StaffRepo staffRepo;
    private final PersonRepo personRepo;

    public StaffController(StaffRepo staffRepo, PersonRepo personRepo) {
        this.staffRepo = staffRepo;
        this.personRepo = personRepo;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('OWNER','PRINCIPAL','ACADEMIC_COORDINATOR','ACCOUNTANT','OPERATIONS','IT_ADMIN')")
    @Transactional(readOnly = true)
    public ApiResponse<List<Map<String, Object>>> listStaff() {
        UUID tenantId = TenantContext.requireTenantId();
        boolean canViewHr = HR_PRIVILEGED_ROLES.contains(TenantContext.requireRole());
        List<Map<String, Object>> out = new ArrayList<>();
        for (StaffMemberEntity st : staffRepo.findByTenantId(tenantId)) {
            PersonEntity p = personRepo.findByIdAndTenantId(st.getPersonId(), tenantId).orElse(null);
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("id", st.getId());
            row.put("employeeCode", st.getEmployeeCode());
            row.put("fullName", p != null ? p.getFullName() : "Staff");
            row.put("designation", st.getDesignation());
            row.put("department", st.getDepartment());
            row.put("status", st.getStatus());
            row.put("bankAccountRestricted", canViewHr ? st.getBankAccountRestricted() : "[REDACTED]");
            row.put("panRestricted", canViewHr ? st.getPanRestricted() : "[REDACTED]");
            out.add(row);
        }
        return ApiResponse.success(out);
    }
}
