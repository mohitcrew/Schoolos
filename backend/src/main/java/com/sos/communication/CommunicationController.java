package com.sos.communication;

import com.sos.communication.CommunicationEntities.*;
import com.sos.communication.CommunicationRepositories.*;
import com.sos.shared.domain.ApiResponse;
import com.sos.shared.domain.SosException;
import com.sos.shared.tenant.TenantContext;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/communication")
public class CommunicationController {

    private final MessageRepo messageRepo;
    private final NotificationRepo notificationRepo;
    private final ConsentFormRepo consentFormRepo;
    private final ConsentResponseRepo consentResponseRepo;

    public CommunicationController(
            MessageRepo messageRepo, NotificationRepo notificationRepo,
            ConsentFormRepo consentFormRepo, ConsentResponseRepo consentResponseRepo
    ) {
        this.messageRepo = messageRepo;
        this.notificationRepo = notificationRepo;
        this.consentFormRepo = consentFormRepo;
        this.consentResponseRepo = consentResponseRepo;
    }

    public record CreateMessageRequest(String targetScope, UUID targetId, @NotBlank String title, @NotBlank String body, String channel, boolean requireApproval) {}
    public record CreateConsentFormRequest(@NotBlank String title, @NotBlank String description, LocalDate dueDate) {}
    public record ConsentRespondRequest(@NotNull UUID studentId, boolean agreed) {}

    @GetMapping("/messages")
    @Transactional(readOnly = true)
    public ApiResponse<List<MessageEntity>> listMessages() {
        return ApiResponse.success(messageRepo.findByTenantIdOrderByCreatedAtDesc(TenantContext.requireTenantId()));
    }

    @PostMapping("/messages")
    @PreAuthorize("hasAnyRole('OWNER','PRINCIPAL','ACADEMIC_COORDINATOR','TEACHER','FRONT_OFFICE','OPERATIONS','IT_ADMIN')")
    @Transactional
    public ApiResponse<MessageEntity> sendMessage(@Valid @RequestBody CreateMessageRequest req) {
        MessageEntity m = new MessageEntity();
        m.setId(UUID.randomUUID());
        m.setTenantId(TenantContext.requireTenantId());
        m.setTargetScope(req.targetScope() != null ? req.targetScope() : "SCHOOL");
        m.setTargetId(req.targetId());
        m.setTitle(req.title());
        m.setBody(req.body());
        m.setChannel(req.channel() != null ? req.channel() : "IN_APP");
        m.setModerationStatus(req.requireApproval() ? "PENDING_APPROVAL" : "APPROVED");
        m.setSenderUserId(TenantContext.requireUserId());
        return ApiResponse.success(messageRepo.save(m));
    }

    @PostMapping("/messages/{messageId}/approve")
    @PreAuthorize("hasAnyRole('OWNER','PRINCIPAL')")
    @Transactional
    public ApiResponse<MessageEntity> approveMessage(@PathVariable UUID messageId) {
        MessageEntity m = messageRepo.findByIdAndTenantId(messageId, TenantContext.requireTenantId())
                .orElseThrow(() -> new SosException(HttpStatus.NOT_FOUND, "MESSAGE_NOT_FOUND", "Message not found"));
        m.setModerationStatus("APPROVED");
        m.setApprovedByUserId(TenantContext.requireUserId());
        return ApiResponse.success(messageRepo.save(m));
    }

    @GetMapping("/notifications")
    @Transactional(readOnly = true)
    public ApiResponse<Map<String, Object>> myNotifications() {
        UUID tenantId = TenantContext.requireTenantId();
        UUID userId = TenantContext.requireUserId();
        List<NotificationEntity> all = notificationRepo.findByTenantIdAndRecipientUserIdOrderByCreatedAtDesc(tenantId, userId);
        return ApiResponse.success(Map.of(
                "actionRequired", all.stream().filter(n -> "ACTION_REQUIRED".equals(n.getBucket())).toList(),
                "informational", all.stream().filter(n -> "INFORMATIONAL".equals(n.getBucket())).toList(),
                "completed", all.stream().filter(n -> "COMPLETED".equals(n.getBucket())).toList(),
                "all", all
        ));
    }

    @GetMapping("/consent-forms")
    @Transactional(readOnly = true)
    public ApiResponse<List<ConsentFormEntity>> listConsentForms() {
        return ApiResponse.success(consentFormRepo.findByTenantIdOrderByCreatedAtDesc(TenantContext.requireTenantId()));
    }

    @PostMapping("/consent-forms")
    @PreAuthorize("hasAnyRole('OWNER','PRINCIPAL','ACADEMIC_COORDINATOR','TEACHER','IT_ADMIN')")
    @Transactional
    public ApiResponse<ConsentFormEntity> createConsentForm(@Valid @RequestBody CreateConsentFormRequest req) {
        ConsentFormEntity f = new ConsentFormEntity();
        f.setId(UUID.randomUUID());
        f.setTenantId(TenantContext.requireTenantId());
        f.setTitle(req.title());
        f.setDescription(req.description());
        f.setDueDate(req.dueDate());
        return ApiResponse.success(consentFormRepo.save(f));
    }

    @PostMapping("/consent-forms/{formId}/respond")
    @Transactional
    public ApiResponse<ConsentResponseEntity> respondConsent(@PathVariable UUID formId, @Valid @RequestBody ConsentRespondRequest req) {
        UUID tenantId = TenantContext.requireTenantId();
        consentFormRepo.findByIdAndTenantId(formId, tenantId)
                .orElseThrow(() -> new SosException(HttpStatus.NOT_FOUND, "CONSENT_FORM_NOT_FOUND", "Consent form not found"));
        ConsentResponseEntity resp = new ConsentResponseEntity();
        resp.setId(UUID.randomUUID());
        resp.setTenantId(tenantId);
        resp.setConsentFormId(formId);
        resp.setStudentId(req.studentId());
        resp.setGuardianUserId(TenantContext.requireUserId());
        resp.setAgreed(req.agreed());
        return ApiResponse.success(consentResponseRepo.save(resp));
    }
}
