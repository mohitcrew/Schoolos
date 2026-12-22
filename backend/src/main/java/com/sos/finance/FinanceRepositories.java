package com.sos.finance;

import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface FinanceRepositories {
    interface FeePlanRepo extends JpaRepository<FeePlanEntity, UUID> {
        List<FeePlanEntity> findByTenantId(UUID tenantId);
        Optional<FeePlanEntity> findByIdAndTenantId(UUID id, UUID tenantId);
    }
    interface InvoiceRepo extends JpaRepository<InvoiceEntity, UUID> {
        List<InvoiceEntity> findByTenantIdOrderByCreatedAtDesc(UUID tenantId);
        List<InvoiceEntity> findByTenantIdAndStudentId(UUID tenantId, UUID studentId);
        Optional<InvoiceEntity> findByIdAndTenantId(UUID id, UUID tenantId);
        List<InvoiceEntity> findByStatusInAndDueDateBefore(List<String> statuses, LocalDate date);
        long countByTenantIdAndStatusInAndDueDateBefore(UUID tenantId, List<String> statuses, LocalDate date);
    }
    interface PaymentRepo extends JpaRepository<PaymentEntity, UUID> {
        Optional<PaymentEntity> findByTenantIdAndIdempotencyKey(UUID tenantId, String idempotencyKey);
        Optional<PaymentEntity> findByIdAndTenantId(UUID id, UUID tenantId);
        List<PaymentEntity> findByTenantIdOrderByPaidAtDesc(UUID tenantId);
    }
    interface RefundRepo extends JpaRepository<RefundEntity, UUID> {
        List<RefundEntity> findByTenantIdOrderByCreatedAtDesc(UUID tenantId);
        Optional<RefundEntity> findByIdAndTenantId(UUID id, UUID tenantId);
    }
    interface LedgerRepo extends JpaRepository<LedgerEntryEntity, UUID> {
        List<LedgerEntryEntity> findByTenantIdOrderByCreatedAtDesc(UUID tenantId);
        List<LedgerEntryEntity> findByTenantIdAndStudentIdOrderByCreatedAtDesc(UUID tenantId, UUID studentId);
    }
}
