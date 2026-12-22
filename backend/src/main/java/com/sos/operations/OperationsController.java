package com.sos.operations;

import com.sos.operations.OperationsEntities.*;
import com.sos.operations.OperationsRepositories.*;
import com.sos.shared.domain.ApiResponse;
import com.sos.shared.domain.SosException;
import com.sos.shared.tenant.TenantContext;
import com.sos.workflow.OutboxPublisher;
import com.sos.workflow.WorkflowOrchestrator;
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
@RequestMapping("/api/v1/operations")
public class OperationsController {

    private final TimetableRepo timetableRepo;
    private final ClassSessionRepo sessionRepo;
    private final SubstituteRepo substituteRepo;
    private final VehicleRepo vehicleRepo;
    private final RouteRepo routeRepo;
    private final StudentTransportRepo studentTransportRepo;
    private final BoardingRepo boardingRepo;
    private final OutboxPublisher outboxPublisher;
    private final WorkflowOrchestrator orchestrator;

    public OperationsController(
            TimetableRepo timetableRepo, ClassSessionRepo sessionRepo, SubstituteRepo substituteRepo,
            VehicleRepo vehicleRepo, RouteRepo routeRepo, StudentTransportRepo studentTransportRepo,
            BoardingRepo boardingRepo, OutboxPublisher outboxPublisher, WorkflowOrchestrator orchestrator
    ) {
        this.timetableRepo = timetableRepo;
        this.sessionRepo = sessionRepo;
        this.substituteRepo = substituteRepo;
        this.vehicleRepo = vehicleRepo;
        this.routeRepo = routeRepo;
        this.studentTransportRepo = studentTransportRepo;
        this.boardingRepo = boardingRepo;
        this.outboxPublisher = outboxPublisher;
        this.orchestrator = orchestrator;
    }

    public record CreateTimetableRequest(@NotNull UUID sectionId, int dayOfWeek, int periodNumber, UUID subjectId, UUID teacherStaffId, String roomName) {}
    public record CreateSessionRequest(@NotNull UUID sectionId, LocalDate sessionDate, int periodNumber, @NotBlank String subjectName, UUID assignedStaffId) {}
    public record AssignSubstituteRequest(@NotNull UUID classSessionId, UUID leaveRequestId, @NotNull UUID substituteStaffId, String handoverNotes) {}
    public record AssignTransportRequest(@NotNull UUID studentId, @NotNull UUID routeId, @NotBlank String stopName, String pickupTime) {}
    public record BoardingRequest(@NotNull UUID studentId, @NotNull UUID routeId, @NotBlank String direction, @NotBlank String stopName) {}
    public record RouteDelayRequest(int delayMinutes, @NotBlank String reason) {}

    @GetMapping("/timetables")
    @Transactional(readOnly = true)
    public ApiResponse<List<TimetableEntity>> listTimetables() {
        return ApiResponse.success(timetableRepo.findByTenantId(TenantContext.requireTenantId()));
    }

    @PostMapping("/timetables")
    @PreAuthorize("hasAnyRole('OWNER','PRINCIPAL','ACADEMIC_COORDINATOR','IT_ADMIN')")
    @Transactional
    public ApiResponse<TimetableEntity> createTimetable(@Valid @RequestBody CreateTimetableRequest req) {
        TimetableEntity t = new TimetableEntity();
        t.setId(UUID.randomUUID());
        t.setTenantId(TenantContext.requireTenantId());
        t.setSectionId(req.sectionId());
        t.setDayOfWeek(req.dayOfWeek() > 0 ? req.dayOfWeek() : 1);
        t.setPeriodNumber(req.periodNumber() > 0 ? req.periodNumber() : 1);
        t.setSubjectId(req.subjectId());
        t.setTeacherStaffId(req.teacherStaffId());
        t.setRoomName(req.roomName());
        return ApiResponse.success(timetableRepo.save(t));
    }

    @GetMapping("/sessions")
    @Transactional(readOnly = true)
    public ApiResponse<List<ClassSessionEntity>> listSessions() {
        return ApiResponse.success(sessionRepo.findByTenantIdOrderBySessionDateDescPeriodNumberAsc(TenantContext.requireTenantId()));
    }

    @PostMapping("/sessions")
    @PreAuthorize("hasAnyRole('OWNER','PRINCIPAL','ACADEMIC_COORDINATOR','TEACHER','IT_ADMIN')")
    @Transactional
    public ApiResponse<ClassSessionEntity> createSession(@Valid @RequestBody CreateSessionRequest req) {
        ClassSessionEntity cs = new ClassSessionEntity();
        cs.setId(UUID.randomUUID());
        cs.setTenantId(TenantContext.requireTenantId());
        cs.setSectionId(req.sectionId());
        cs.setSessionDate(req.sessionDate() != null ? req.sessionDate() : LocalDate.now());
        cs.setPeriodNumber(req.periodNumber() > 0 ? req.periodNumber() : 1);
        cs.setSubjectName(req.subjectName());
        cs.setAssignedStaffId(req.assignedStaffId());
        return ApiResponse.success(sessionRepo.save(cs));
    }

    @GetMapping("/substitutes")
    @Transactional(readOnly = true)
    public ApiResponse<List<SubstituteAssignmentEntity>> listSubstitutes() {
        return ApiResponse.success(substituteRepo.findByTenantIdOrderByCreatedAtDesc(TenantContext.requireTenantId()));
    }

    @PostMapping("/substitutes")
    @PreAuthorize("hasAnyRole('OWNER','PRINCIPAL','ACADEMIC_COORDINATOR')")
    @Transactional
    public ApiResponse<SubstituteAssignmentEntity> assignSubstitute(@Valid @RequestBody AssignSubstituteRequest req) {
        UUID tenantId = TenantContext.requireTenantId();
        ClassSessionEntity cs = sessionRepo.findByIdAndTenantId(req.classSessionId(), tenantId)
                .orElseThrow(() -> new SosException(HttpStatus.NOT_FOUND, "SESSION_NOT_FOUND", "Class session not found"));
        cs.setAssignedStaffId(req.substituteStaffId());
        cs.setStatus("COVERED");
        sessionRepo.save(cs);

        SubstituteAssignmentEntity sub = new SubstituteAssignmentEntity();
        sub.setId(UUID.randomUUID());
        sub.setTenantId(tenantId);
        sub.setClassSessionId(cs.getId());
        sub.setLeaveRequestId(req.leaveRequestId());
        sub.setSubstituteStaffId(req.substituteStaffId());
        sub.setHandoverNotes(req.handoverNotes());
        sub.setStatus("ASSIGNED");
        return ApiResponse.success(substituteRepo.save(sub));
    }

    @PostMapping("/substitutes/{subId}/accept")
    @PreAuthorize("hasAnyRole('OWNER','PRINCIPAL','ACADEMIC_COORDINATOR','TEACHER')")
    @Transactional
    public ApiResponse<SubstituteAssignmentEntity> acceptSubstitute(@PathVariable UUID subId) {
        SubstituteAssignmentEntity sub = substituteRepo.findByIdAndTenantId(subId, TenantContext.requireTenantId())
                .orElseThrow(() -> new SosException(HttpStatus.NOT_FOUND, "SUBSTITUTE_NOT_FOUND", "Substitute assignment not found"));
        sub.setStatus("ACCEPTED");
        return ApiResponse.success(substituteRepo.save(sub));
    }

    @GetMapping("/routes")
    @Transactional(readOnly = true)
    public ApiResponse<Map<String, Object>> listTransport() {
        UUID tenantId = TenantContext.requireTenantId();
        return ApiResponse.success(Map.of(
                "vehicles", vehicleRepo.findByTenantId(tenantId),
                "routes", routeRepo.findByTenantId(tenantId),
                "boardingEvents", boardingRepo.findByTenantIdOrderByBoardedAtDesc(tenantId)
        ));
    }

    @PostMapping("/transport/assign")
    @PreAuthorize("hasAnyRole('OWNER','PRINCIPAL','OPERATIONS','FRONT_OFFICE','IT_ADMIN')")
    @Transactional
    public ApiResponse<StudentTransportAssignmentEntity> assignStudentTransport(@Valid @RequestBody AssignTransportRequest req) {
        StudentTransportAssignmentEntity sta = new StudentTransportAssignmentEntity();
        sta.setId(UUID.randomUUID());
        sta.setTenantId(TenantContext.requireTenantId());
        sta.setStudentId(req.studentId());
        sta.setRouteId(req.routeId());
        sta.setStopName(req.stopName());
        sta.setPickupTime(req.pickupTime());
        return ApiResponse.success(studentTransportRepo.save(sta));
    }

    @PostMapping("/transport/boarding")
    @PreAuthorize("hasAnyRole('OWNER','PRINCIPAL','OPERATIONS','TEACHER','FRONT_OFFICE')")
    @Transactional
    public ApiResponse<TransportBoardingEventEntity> recordBoarding(@Valid @RequestBody BoardingRequest req) {
        TransportBoardingEventEntity ev = new TransportBoardingEventEntity();
        ev.setId(UUID.randomUUID());
        ev.setTenantId(TenantContext.requireTenantId());
        ev.setStudentId(req.studentId());
        ev.setRouteId(req.routeId());
        ev.setDirection(req.direction().toUpperCase());
        ev.setStopName(req.stopName());
        return ApiResponse.success(boardingRepo.save(ev));
    }

    @PostMapping("/routes/{routeId}/delay")
    @PreAuthorize("hasAnyRole('OWNER','PRINCIPAL','OPERATIONS','FRONT_OFFICE')")
    @Transactional
    public ApiResponse<TransportRouteEntity> reportRouteDelay(@PathVariable UUID routeId, @Valid @RequestBody RouteDelayRequest req) {
        UUID tenantId = TenantContext.requireTenantId();
        TransportRouteEntity route = routeRepo.findByIdAndTenantId(routeId, tenantId)
                .orElseThrow(() -> new SosException(HttpStatus.NOT_FOUND, "ROUTE_NOT_FOUND", "Transport route not found"));
        route.setDelayMinutes(req.delayMinutes());
        route.setDelayReason(req.reason());
        routeRepo.save(route);

        outboxPublisher.publish(tenantId, "transport.delayed", Map.of(
                "routeId", route.getId().toString(),
                "routeName", route.getName(),
                "delayMinutes", req.delayMinutes(),
                "reason", req.reason()
        ));
        orchestrator.processPendingOutbox();
        return ApiResponse.success(route);
    }
}
