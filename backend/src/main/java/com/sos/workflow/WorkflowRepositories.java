package com.sos.workflow;

import com.sos.workflow.WorkflowEntities.*;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface WorkflowRepositories {
    interface OutboxRepo extends JpaRepository<OutboxEventEntity, UUID> {
        List<OutboxEventEntity> findByProcessedFalseOrderByCreatedAtAsc();
    }
    interface TaskRepo extends JpaRepository<WorkflowTaskEntity, UUID> {
        List<WorkflowTaskEntity> findByTenantIdOrderByCreatedAtDesc(UUID tenantId);
        List<WorkflowTaskEntity> findByTenantIdAndAssignedRoleAndStatus(UUID tenantId, String role, String status);
        Optional<WorkflowTaskEntity> findByIdAndTenantId(UUID id, UUID tenantId);
    }
    interface RiskScoreRepo extends JpaRepository<StudentRiskScoreEntity, UUID> {
        Optional<StudentRiskScoreEntity> findByTenantIdAndStudentId(UUID tenantId, UUID studentId);
        Optional<StudentRiskScoreEntity> findByIdAndTenantId(UUID id, UUID tenantId);
        List<StudentRiskScoreEntity> findByTenantIdOrderByScoreDesc(UUID tenantId);
        long countByTenantIdAndRiskLevel(UUID tenantId, String riskLevel);
    }
    interface AutomationRuleRepo extends JpaRepository<AutomationRuleEntity, UUID> {
        List<AutomationRuleEntity> findByTenantId(UUID tenantId);
    }
    interface AuditLogRepo extends JpaRepository<AuditLogEntity, UUID> {
        List<AuditLogEntity> findByTenantIdOrderByCreatedAtDesc(UUID tenantId);
    }
    interface AiJobRepo extends JpaRepository<AiJobEntity, UUID> {
        List<AiJobEntity> findByTenantIdOrderByCreatedAtDesc(UUID tenantId);
        Optional<AiJobEntity> findByIdAndTenantId(UUID id, UUID tenantId);
    }
}
