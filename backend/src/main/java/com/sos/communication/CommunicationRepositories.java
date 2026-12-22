package com.sos.communication;

import com.sos.communication.CommunicationEntities.*;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface CommunicationRepositories {
    interface MessageRepo extends JpaRepository<MessageEntity, UUID> {
        List<MessageEntity> findByTenantIdOrderByCreatedAtDesc(UUID tenantId);
        Optional<MessageEntity> findByIdAndTenantId(UUID id, UUID tenantId);
    }
    interface NotificationRepo extends JpaRepository<NotificationEntity, UUID> {
        List<NotificationEntity> findByTenantIdAndRecipientUserIdOrderByCreatedAtDesc(UUID tenantId, UUID userId);
        List<NotificationEntity> findByTenantIdOrderByCreatedAtDesc(UUID tenantId);
    }
    interface ConsentFormRepo extends JpaRepository<ConsentFormEntity, UUID> {
        List<ConsentFormEntity> findByTenantIdOrderByCreatedAtDesc(UUID tenantId);
        Optional<ConsentFormEntity> findByIdAndTenantId(UUID id, UUID tenantId);
    }
    interface ConsentResponseRepo extends JpaRepository<ConsentResponseEntity, UUID> {
        List<ConsentResponseEntity> findByTenantIdAndConsentFormId(UUID tenantId, UUID formId);
    }
}
