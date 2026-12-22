package com.sos.workflow;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.sos.workflow.WorkflowEntities.OutboxEventEntity;
import com.sos.workflow.WorkflowRepositories.OutboxRepo;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.UUID;

@Service
public class OutboxPublisher {
    private final OutboxRepo outboxRepo;
    private final ObjectMapper objectMapper;

    public OutboxPublisher(OutboxRepo outboxRepo, ObjectMapper objectMapper) {
        this.outboxRepo = outboxRepo;
        this.objectMapper = objectMapper;
    }

    public OutboxEventEntity publish(UUID tenantId, String eventType, Map<String, Object> payload) {
        try {
            OutboxEventEntity event = new OutboxEventEntity();
            event.setId(UUID.randomUUID());
            event.setTenantId(tenantId);
            event.setEventType(eventType);
            event.setPayloadJson(objectMapper.writeValueAsString(payload));
            event.setProcessed(false);
            return outboxRepo.save(event);
        } catch (Exception ex) {
            throw new IllegalStateException("Failed to serialize outbox event: " + eventType, ex);
        }
    }
}
