package com.sos.finance;

import com.sos.finance.FinanceRepositories.InvoiceRepo;
import com.sos.finance.FinanceRepositories.PaymentRepo;
import com.sos.shared.domain.ApiResponse;
import com.sos.shared.domain.SosException;
import com.sos.shared.tenant.TenantContext;
import com.sos.workflow.WorkflowOrchestrator;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.util.HexFormat;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/webhooks/payment-gateway")
public class PaymentGatewayWebhookController {

    private final PaymentRepo paymentRepo;
    private final InvoiceRepo invoiceRepo;
    private final FinanceController financeController;
    private final WorkflowOrchestrator orchestrator;
    private final String webhookSecret;

    public PaymentGatewayWebhookController(
            PaymentRepo paymentRepo, InvoiceRepo invoiceRepo,
            FinanceController financeController, WorkflowOrchestrator orchestrator,
            @Value("${sos.webhook.payment-secret}") String webhookSecret
    ) {
        this.paymentRepo = paymentRepo;
        this.invoiceRepo = invoiceRepo;
        this.financeController = financeController;
        this.orchestrator = orchestrator;
        this.webhookSecret = webhookSecret;
    }

    @PostMapping("/{provider}")
    @Transactional
    public ApiResponse<Map<String, Object>> handleWebhook(
            @PathVariable String provider,
            @RequestHeader(value = "X-Webhook-Signature", required = false) String signature,
            @RequestBody Map<String, String> payload
    ) {
        TenantContext.setBypass(true);
        try {
            String paymentIdStr = payload.get("paymentId");
            String tenantIdStr = payload.get("tenantId");
            String gatewayRef = payload.getOrDefault("gatewayRef", "GW-" + UUID.randomUUID().toString().substring(0, 8));
            if (paymentIdStr == null || tenantIdStr == null) {
                throw new SosException(HttpStatus.BAD_REQUEST, "INVALID_WEBHOOK_PAYLOAD", "Missing paymentId or tenantId");
            }

            if (signature != null && !signature.isBlank()) {
                String expected = hmacSha256(tenantIdStr + ":" + paymentIdStr, webhookSecret);
                if (!expected.equalsIgnoreCase(signature)) {
                    throw new SosException(HttpStatus.FORBIDDEN, "INVALID_SIGNATURE", "Invalid webhook HMAC signature");
                }
            }

            UUID tenantId = UUID.fromString(tenantIdStr);
            UUID paymentId = UUID.fromString(paymentIdStr);
            PaymentEntity p = paymentRepo.findByIdAndTenantId(paymentId, tenantId)
                    .orElseThrow(() -> new SosException(HttpStatus.NOT_FOUND, "PAYMENT_NOT_FOUND", "Payment not found"));

            if (!"SUCCEEDED".equals(p.getStatus())) {
                p.setStatus("SUCCEEDED");
                p.setGatewayRef(gatewayRef);
                p.setReceiptNo("RCPT-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
                p.setReconciled(true);
                paymentRepo.save(p);

                InvoiceEntity inv = invoiceRepo.findByIdAndTenantId(p.getInvoiceId(), tenantId)
                        .orElseThrow(() -> new SosException(HttpStatus.NOT_FOUND, "INVOICE_NOT_FOUND", "Invoice not found"));
                financeController.settleInvoiceWithPayment(tenantId, inv, p);
                orchestrator.processPendingOutbox();
            }
            return ApiResponse.success(Map.of("provider", provider, "status", p.getStatus(), "receiptNo", p.getReceiptNo()));
        } finally {
            TenantContext.clear();
        }
    }

    private String hmacSha256(String data, String secret) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            return HexFormat.of().formatHex(mac.doFinal(data.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception ex) {
            throw new IllegalStateException("HMAC calculation failed", ex);
        }
    }
}
