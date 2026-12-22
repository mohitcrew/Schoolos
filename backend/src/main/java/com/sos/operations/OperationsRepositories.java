package com.sos.operations;

import com.sos.operations.OperationsEntities.*;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface OperationsRepositories {
    interface TimetableRepo extends JpaRepository<TimetableEntity, UUID> {
        List<TimetableEntity> findByTenantId(UUID tenantId);
    }
    interface ClassSessionRepo extends JpaRepository<ClassSessionEntity, UUID> {
        List<ClassSessionEntity> findByTenantIdOrderBySessionDateDescPeriodNumberAsc(UUID tenantId);
        Optional<ClassSessionEntity> findByIdAndTenantId(UUID id, UUID tenantId);
        long countByTenantIdAndStatus(UUID tenantId, String status);
    }
    interface SubstituteRepo extends JpaRepository<SubstituteAssignmentEntity, UUID> {
        List<SubstituteAssignmentEntity> findByTenantIdOrderByCreatedAtDesc(UUID tenantId);
        Optional<SubstituteAssignmentEntity> findByIdAndTenantId(UUID id, UUID tenantId);
    }
    interface VehicleRepo extends JpaRepository<VehicleEntity, UUID> {
        List<VehicleEntity> findByTenantId(UUID tenantId);
    }
    interface RouteRepo extends JpaRepository<TransportRouteEntity, UUID> {
        List<TransportRouteEntity> findByTenantId(UUID tenantId);
        Optional<TransportRouteEntity> findByIdAndTenantId(UUID id, UUID tenantId);
    }
    interface StudentTransportRepo extends JpaRepository<StudentTransportAssignmentEntity, UUID> {
        List<StudentTransportAssignmentEntity> findByTenantIdAndRouteId(UUID tenantId, UUID routeId);
        List<StudentTransportAssignmentEntity> findByTenantIdAndStudentId(UUID tenantId, UUID studentId);
    }
    interface BoardingRepo extends JpaRepository<TransportBoardingEventEntity, UUID> {
        List<TransportBoardingEventEntity> findByTenantIdOrderByBoardedAtDesc(UUID tenantId);
    }
}
