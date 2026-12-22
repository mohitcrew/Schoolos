package com.sos.workflow;

import com.sos.shared.tenant.TenantContext;
import com.sos.workflow.WorkflowEntities.AuditLogEntity;
import com.sos.workflow.WorkflowRepositories.AuditLogRepo;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
public class AuditService {
    private final AuditLogRepo auditLogRepo;

    public AuditService(AuditLogRepo auditLogRepo) {
        this.auditLogRepo = auditLogRepo;
    }

    public void record(UUID tenantId, String action, String entityType, UUID entityId, String beforeJson, String afterJson) {
        TenantContext.Context ctx = TenantContext.get();
        AuditLogEntity log = new AuditLogEntity();
        log.setId(UUID.randomUUID());
        log.setTenantId(tenantId);
        log.setActorUserId(ctx != null ? ctx.userId() : null);
        log.setActorRole(ctx != null ? ctx.role() : "SYSTEM");
        log.setAction(action);
        log.setEntityType(entityType);
        log.setEntityId(entityId);
        log.setBeforeJson(beforeJson);
        log.setAfterJson(afterJson);
        auditLogRepo.save(log);
    }
}
