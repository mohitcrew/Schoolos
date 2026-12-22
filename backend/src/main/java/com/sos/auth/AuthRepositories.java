package com.sos.auth;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface AuthRepositories {
    interface PersonRepo extends JpaRepository<PersonEntity, UUID> {
        Optional<PersonEntity> findByIdAndTenantId(UUID id, UUID tenantId);
    }
    interface UserRepo extends JpaRepository<UserEntity, UUID> {
        Optional<UserEntity> findByTenantIdAndPhone(UUID tenantId, String phone);
        Optional<UserEntity> findByTenantIdAndEmail(UUID tenantId, String email);
        List<UserEntity> findByTenantId(UUID tenantId);
        Optional<UserEntity> findByIdAndTenantId(UUID id, UUID tenantId);
    }
    interface RoleAssignmentRepo extends JpaRepository<RoleAssignmentEntity, UUID> {
        List<RoleAssignmentEntity> findByTenantIdAndUserIdAndActiveTrue(UUID tenantId, UUID userId);
        List<RoleAssignmentEntity> findByTenantIdAndRoleCodeAndActiveTrue(UUID tenantId, String roleCode);
    }
    interface UserSessionRepo extends JpaRepository<UserSessionEntity, UUID> {
        Optional<UserSessionEntity> findByIdAndTenantId(UUID id, UUID tenantId);
        List<UserSessionEntity> findByTenantIdAndUserId(UUID tenantId, UUID userId);
    }
    interface OtpChallengeRepo extends JpaRepository<OtpChallengeEntity, UUID> {
        Optional<OtpChallengeEntity> findTopByTenantIdAndIdentifierAndVerifiedFalseOrderByCreatedAtDesc(UUID tenantId, String identifier);
    }
}
