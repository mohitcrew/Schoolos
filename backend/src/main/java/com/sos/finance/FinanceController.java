package com.sos.finance;

import com.sos.finance.FinanceRepositories.*;
import com.sos.shared.domain.ApiResponse;
import com.sos.shared.domain.SosException;
import com.sos.shared.tenant.TenantContext;
import com.sos.workflow.AuditService;
import com.sos.workflow.OutboxPublisher;
import com.sos.workflow.WorkflowOrchestrator;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.*;

@RestController
@RequestMapping("/api/v1/finance")
public class FinanceController {

    private final FeePlanRepo feePlanRepo;
    private final InvoiceRepo invoiceRepo;
    private final PaymentRepo paymentRepo;
    private final RefundRepo refundRepo;
    private final LedgerRepo ledgerRepo;
    private final OutboxPublisher outboxPublisher;
    private final WorkflowOrchestrator orchestrator;
    private final AuditService auditService;

    public FinanceController(
            FeePlanRepo feePlanRepo, InvoiceRepo invoiceRepo, PaymentRepo paymentRepo,
            RefundRepo refundRepo, LedgerRepo ledgerRepo, OutboxPublisher outboxPublisher,
            WorkflowOrchestrator orchestrator, AuditService auditService
    ) {
        this.feePlanRepo = feePlanRepo;
        this.invoiceRepo = invoiceRepo;
        this.paymentRepo = paymentRepo;
        this.refundRepo = refundRepo;
        this.ledgerRepo = ledgerRepo;
        this.outboxPublisher = outboxPublisher;
        this.orchestrator = orchestrator;
        this.auditService = auditService;
    }

    public record CreateFeePlanRequest(@NotBlank String name, @NotNull BigDecimal amount, String frequency) {}
    public record CreateInvoiceRequest(@NotNull UUID studentId, UUID feePlanId, BigDecimal amount, LocalDate dueDate) {}
    public record CounterPaymentRequest(@NotNull UUID invoiceId, @NotNull BigDecimal amount, @NotBlank String method, @NotBlank String idempotencyKey) {}
    public record InitiatePaymentRequest(@NotNull UUID invoiceId, @NotNull BigDecimal amount, @NotBlank String idempotencyKey) {}
    public record RefundRequestDto(@NotNull UUID paymentId, @NotNull BigDecimal amount, @NotBlank String reason) {}
    public record RefundDecisionDto(@NotBlank String decision) {}

    @GetMapping("/fee-plans")
    @Transactional(readOnly = true)
    public ApiResponse<List<FeePlanEntity>> listFeePlans() {
        return ApiResponse.success(feePlanRepo.findByTenantId(TenantContext.requireTenantId()));
    }

    @PostMapping("/fee-plans")
    @PreAuthorize("hasAnyRole('OWNER','PRINCIPAL','ACCOUNTANT')")
    @Transactional
    public ApiResponse<FeePlanEntity> createFeePlan(@Valid @RequestBody CreateFeePlanRequest req) {
        FeePlanEntity fp = new FeePlanEntity();
        fp.setId(UUID.randomUUID());
        fp.setTenantId(TenantContext.requireTenantId());
        fp.setName(req.name());
        fp.setAmount(req.amount());
        fp.setFrequency(req.frequency() != null ? req.frequency() : "TERM");
        return ApiResponse.success(feePlanRepo.save(fp));
    }

    @GetMapping("/invoices")
    @Transactional(readOnly = true)
    public ApiResponse<List<InvoiceEntity>> listInvoices(@RequestParam(required = false) UUID studentId) {
        UUID tenantId = TenantContext.requireTenantId();
        if (studentId != null) {
            return ApiResponse.success(invoiceRepo.findByTenantIdAndStudentId(tenantId, studentId));
        }
        return ApiResponse.success(invoiceRepo.findByTenantIdOrderByCreatedAtDesc(tenantId));
    }

    @PostMapping("/invoices")
    @PreAuthorize("hasAnyRole('OWNER','PRINCIPAL','ACCOUNTANT')")
    @Transactional
    public ApiResponse<InvoiceEntity> createInvoice(@Valid @RequestBody CreateInvoiceRequest req) {
        UUID tenantId = TenantContext.requireTenantId();
        BigDecimal serverAmount = req.amount();
        if (req.feePlanId() != null) {
            serverAmount = feePlanRepo.findByIdAndTenantId(req.feePlanId(), tenantId)
                    .map(FeePlanEntity::getAmount)
                    .orElseThrow(() -> new SosException(HttpStatus.NOT_FOUND, "FEE_PLAN_NOT_FOUND", "Fee plan not found"));
        }
        if (serverAmount == null || serverAmount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new SosException(HttpStatus.BAD_REQUEST, "INVALID_AMOUNT", "Invoice amount must be positive");
        }

        InvoiceEntity inv = new InvoiceEntity();
        inv.setId(UUID.randomUUID());
        inv.setTenantId(tenantId);
        inv.setStudentId(req.studentId());
        inv.setFeePlanId(req.feePlanId());
        inv.setInvoiceNo("INV-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        inv.setAmount(serverAmount);
        inv.setDueDate(req.dueDate() != null ? req.dueDate() : LocalDate.now().plusDays(15));
        invoiceRepo.save(inv);

        appendLedger(tenantId, req.studentId(), inv.getId(), "INVOICE_DEBIT", serverAmount, inv.getId(),
                "Invoice generated: " + inv.getInvoiceNo());
        return ApiResponse.success(inv);
    }

    @PostMapping("/payments/initiate")
    @Transactional
    public ApiResponse<PaymentEntity> initiateOnlinePayment(@Valid @RequestBody InitiatePaymentRequest req) {
        UUID tenantId = TenantContext.requireTenantId();
        var existing = paymentRepo.findByTenantIdAndIdempotencyKey(tenantId, req.idempotencyKey());
        if (existing.isPresent()) {
            return ApiResponse.success(existing.get());
        }
        InvoiceEntity inv = invoiceRepo.findByIdAndTenantId(req.invoiceId(), tenantId)
                .orElseThrow(() -> new SosException(HttpStatus.NOT_FOUND, "INVOICE_NOT_FOUND", "Invoice not found"));

        PaymentEntity p = new PaymentEntity();
        p.setId(UUID.randomUUID());
        p.setTenantId(tenantId);
        p.setInvoiceId(inv.getId());
        p.setStudentId(inv.getStudentId());
        p.setAmount(req.amount().min(inv.balanceDue()));
        p.setMethod("UPI_GATEWAY");
        p.setStatus("INITIATED");
        p.setIdempotencyKey(req.idempotencyKey());
        return ApiResponse.success(paymentRepo.save(p));
    }

    @PostMapping("/payments/counter")
    @PreAuthorize("hasAnyRole('OWNER','PRINCIPAL','ACCOUNTANT','FRONT_OFFICE','PARENT')")
    @Transactional
    public ApiResponse<Map<String, Object>> recordCounterPayment(@Valid @RequestBody CounterPaymentRequest req) {
        UUID tenantId = TenantContext.requireTenantId();
        var existing = paymentRepo.findByTenantIdAndIdempotencyKey(tenantId, req.idempotencyKey());
        if (existing.isPresent()) {
            return ApiResponse.success(Map.of("idempotentDuplicate", true, "payment", existing.get()));
        }

        InvoiceEntity inv = invoiceRepo.findByIdAndTenantId(req.invoiceId(), tenantId)
                .orElseThrow(() -> new SosException(HttpStatus.NOT_FOUND, "INVOICE_NOT_FOUND", "Invoice not found"));
        if (req.amount().compareTo(BigDecimal.ZERO) <= 0 || req.amount().compareTo(inv.balanceDue()) > 0) {
            throw new SosException(HttpStatus.BAD_REQUEST, "INVALID_PAYMENT_AMOUNT", "Amount exceeds balance due or is non-positive");
        }

        PaymentEntity p = new PaymentEntity();
        p.setId(UUID.randomUUID());
        p.setTenantId(tenantId);
        p.setInvoiceId(inv.getId());
        p.setStudentId(inv.getStudentId());
        p.setAmount(req.amount());
        p.setMethod(req.method().toUpperCase());
        p.setStatus("SUCCEEDED");
        p.setReceiptNo("RCPT-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        p.setIdempotencyKey(req.idempotencyKey());
        p.setReconciled(!"CHEQUE".equalsIgnoreCase(req.method()));
        paymentRepo.save(p);

        settleInvoiceWithPayment(tenantId, inv, p);
        orchestrator.processPendingOutbox();
        return ApiResponse.success(Map.of("idempotentDuplicate", false, "payment", p, "invoice", inv));
    }

    public void settleInvoiceWithPayment(UUID tenantId, InvoiceEntity inv, PaymentEntity p) {
        inv.setPaidAmount(inv.getPaidAmount().add(p.getAmount()));
        inv.setStatus(inv.balanceDue().compareTo(BigDecimal.ZERO) == 0 ? "PAID" : "PARTIAL");
        invoiceRepo.save(inv);

        appendLedger(tenantId, inv.getStudentId(), inv.getId(), "PAYMENT_CREDIT", p.getAmount(), p.getId(),
                "Payment received (" + p.getReceiptNo() + ")");

        outboxPublisher.publish(tenantId, "payment.succeeded", Map.of(
                "paymentId", p.getId().toString(),
                "invoiceId", inv.getId().toString(),
                "studentId", inv.getStudentId().toString(),
                "amount", p.getAmount().toPlainString(),
                "receiptNo", p.getReceiptNo()
        ));
    }

    @GetMapping("/refunds")
    @PreAuthorize("hasAnyRole('OWNER','PRINCIPAL','ACCOUNTANT')")
    @Transactional(readOnly = true)
    public ApiResponse<List<RefundEntity>> listRefunds() {
        return ApiResponse.success(refundRepo.findByTenantIdOrderByCreatedAtDesc(TenantContext.requireTenantId()));
    }

    @PostMapping("/refunds")
    @PreAuthorize("hasAnyRole('OWNER','PRINCIPAL','ACCOUNTANT')")
    @Transactional
    public ApiResponse<RefundEntity> requestRefund(@Valid @RequestBody RefundRequestDto req) {
        UUID tenantId = TenantContext.requireTenantId();
        PaymentEntity p = paymentRepo.findByIdAndTenantId(req.paymentId(), tenantId)
                .orElseThrow(() -> new SosException(HttpStatus.NOT_FOUND, "PAYMENT_NOT_FOUND", "Payment not found"));
        if (req.amount().compareTo(BigDecimal.ZERO) <= 0 || req.amount().compareTo(p.getAmount()) > 0) {
            throw new SosException(HttpStatus.BAD_REQUEST, "INVALID_REFUND_AMOUNT", "Refund amount must be > 0 and <= payment amount");
        }
        RefundEntity r = new RefundEntity();
        r.setId(UUID.randomUUID());
        r.setTenantId(tenantId);
        r.setPaymentId(p.getId());
        r.setInvoiceId(p.getInvoiceId());
        r.setAmount(req.amount());
        r.setReason(req.reason());
        r.setStatus("REQUESTED");
        r.setRequestedByUserId(TenantContext.requireUserId());
        return ApiResponse.success(refundRepo.save(r));
    }

    @PostMapping("/refunds/{refundId}/decide")
    @PreAuthorize("hasAnyRole('OWNER','PRINCIPAL')")
    @Transactional
    public ApiResponse<RefundEntity> decideRefund(@PathVariable UUID refundId, @Valid @RequestBody RefundDecisionDto req) {
        UUID tenantId = TenantContext.requireTenantId();
        UUID deciderId = TenantContext.requireUserId();
        RefundEntity r = refundRepo.findByIdAndTenantId(refundId, tenantId)
                .orElseThrow(() -> new SosException(HttpStatus.NOT_FOUND, "REFUND_NOT_FOUND", "Refund not found"));
        if (r.getRequestedByUserId().equals(deciderId)) {
            throw new SosException(HttpStatus.FORBIDDEN, "MAKER_CHECKER_VIOLATION",
                    "Maker-checker policy blocks approving your own refund request");
        }

        String decision = req.decision().toUpperCase();
        r.setStatus(decision);
        r.setDecidedByUserId(deciderId);
        r.setDecidedAt(Instant.now());
        refundRepo.save(r);

        if ("APPROVED".equals(decision)) {
            InvoiceEntity inv = invoiceRepo.findByIdAndTenantId(r.getInvoiceId(), tenantId)
                    .orElseThrow(() -> new SosException(HttpStatus.NOT_FOUND, "INVOICE_NOT_FOUND", "Invoice not found"));
            inv.setPaidAmount(inv.getPaidAmount().subtract(r.getAmount()).max(BigDecimal.ZERO));
            inv.setStatus(inv.balanceDue().compareTo(BigDecimal.ZERO) > 0 ? "PARTIAL" : "PAID");
            invoiceRepo.save(inv);

            appendLedger(tenantId, inv.getStudentId(), inv.getId(), "REFUND_DEBIT", r.getAmount(), r.getId(),
                    "Approved refund: " + r.getReason());
            auditService.record(tenantId, "REFUND_APPROVED", "REFUND", r.getId(), null, "{\"amount\":" + r.getAmount() + "}");
        }
        return ApiResponse.success(r);
    }

    @GetMapping("/ledger")
    @PreAuthorize("hasAnyRole('OWNER','PRINCIPAL','ACCOUNTANT','IT_ADMIN')")
    @Transactional(readOnly = true)
    public ApiResponse<List<LedgerEntryEntity>> listLedger(@RequestParam(required = false) UUID studentId) {
        UUID tenantId = TenantContext.requireTenantId();
        if (studentId != null) {
            return ApiResponse.success(ledgerRepo.findByTenantIdAndStudentIdOrderByCreatedAtDesc(tenantId, studentId));
        }
        return ApiResponse.success(ledgerRepo.findByTenantIdOrderByCreatedAtDesc(tenantId));
    }

    @PostMapping("/reconcile")
    @PreAuthorize("hasAnyRole('OWNER','PRINCIPAL','ACCOUNTANT')")
    @Transactional
    public ApiResponse<Map<String, Object>> reconcilePayments() {
        UUID tenantId = TenantContext.requireTenantId();
        int updated = 0;
        for (PaymentEntity p : paymentRepo.findByTenantIdOrderByPaidAtDesc(tenantId)) {
            if (!p.isReconciled() && "SUCCEEDED".equals(p.getStatus())) {
                p.setReconciled(true);
                paymentRepo.save(p);
                updated++;
            }
        }
        return ApiResponse.success(Map.of("reconciledCount", updated));
    }

    @PostMapping("/sweep-overdue")
    @PreAuthorize("hasAnyRole('OWNER','PRINCIPAL','ACCOUNTANT')")
    @Transactional
    public ApiResponse<Map<String, Object>> runOverdueInvoiceSweep() {
        UUID tenantId = TenantContext.requireTenantId();
        List<InvoiceEntity> overdue = invoiceRepo.findByStatusInAndDueDateBefore(
                List.of("PENDING", "PARTIAL", "OVERDUE"), LocalDate.now()).stream()
                .filter(i -> i.getTenantId().equals(tenantId) && i.balanceDue().compareTo(BigDecimal.ZERO) > 0)
                .toList();

        for (InvoiceEntity inv : overdue) {
            int nextStage = Math.min(3, inv.getEscalationStage() + 1);
            inv.setEscalationStage(nextStage);
            inv.setStatus("OVERDUE");
            invoiceRepo.save(inv);
            outboxPublisher.publish(tenantId, "invoice.overdue", Map.of(
                    "invoiceId", inv.getId().toString(),
                    "invoiceNo", inv.getInvoiceNo(),
                    "studentId", inv.getStudentId().toString(),
                    "balanceDue", inv.balanceDue().toPlainString(),
                    "stage", nextStage
            ));
        }
        orchestrator.processPendingOutbox();
        return ApiResponse.success(Map.of("escalatedInvoices", overdue.size()));
    }

    private void appendLedger(UUID tenantId, UUID studentId, UUID invoiceId, String type, BigDecimal amount, UUID refId, String desc) {
        LedgerEntryEntity entry = new LedgerEntryEntity();
        entry.setId(UUID.randomUUID());
        entry.setTenantId(tenantId);
        entry.setStudentId(studentId);
        entry.setInvoiceId(invoiceId);
        entry.setEntryType(type);
        entry.setAmount(amount);
        entry.setReferenceId(refId);
        entry.setDescription(desc);
        ledgerRepo.save(entry);
    }
}
