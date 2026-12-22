package com.sos.tenancy;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface TenancyRepositories {
    interface TenantRepo extends JpaRepository<TenantEntity, UUID> {
        Optional<TenantEntity> findByCode(String code);
    }
    interface SchoolRepo extends JpaRepository<SchoolEntity, UUID> {
        List<SchoolEntity> findByTenantId(UUID tenantId);
        Optional<SchoolEntity> findByIdAndTenantId(UUID id, UUID tenantId);
    }
    interface CampusRepo extends JpaRepository<CampusEntity, UUID> {
        List<CampusEntity> findByTenantId(UUID tenantId);
        Optional<CampusEntity> findByIdAndTenantId(UUID id, UUID tenantId);
    }
    interface AcademicYearRepo extends JpaRepository<AcademicYearEntity, UUID> {
        List<AcademicYearEntity> findByTenantId(UUID tenantId);
        Optional<AcademicYearEntity> findByIdAndTenantId(UUID id, UUID tenantId);
    }
    interface GradeRepo extends JpaRepository<GradeEntity, UUID> {
        List<GradeEntity> findByTenantId(UUID tenantId);
    }
    interface SectionRepo extends JpaRepository<SectionEntity, UUID> {
        List<SectionEntity> findByTenantId(UUID tenantId);
        Optional<SectionEntity> findByIdAndTenantId(UUID id, UUID tenantId);
    }
    interface SubjectRepo extends JpaRepository<SubjectEntity, UUID> {
        List<SubjectEntity> findByTenantId(UUID tenantId);
    }
}
