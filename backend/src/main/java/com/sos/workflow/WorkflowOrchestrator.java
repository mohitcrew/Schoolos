package com.sos.workflow;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.sos.admissions.AdmissionLeadEntity;
import com.sos.admissions.AdmissionsRepositories.LeadRepo;
import com.sos.attendance.AttendanceRepositories.AttendanceRepo;
import com.sos.communication.CommunicationEntities.NotificationEntity;
import com.sos.communication.CommunicationRepositories.NotificationRepo;
import com.sos.operations.OperationsRepositories.StudentTransportRepo;
import com.sos.shared.tenant.TenantContext;
import com.sos.student.StudentRepositories.GuardianRepo;
import com.sos.student.StudentRepositories.StudentGuardianRepo;
import com.sos.workflow.WorkflowEntities.OutboxEventEntity;
import com.sos.workflow.WorkflowEntities.StudentRiskScoreEntity;
import com.sos.workflow.WorkflowEntities.WorkflowTaskEntity;
import com.sos.workflow.WorkflowRepositories.OutboxRepo;
import com.sos.workflow.WorkflowRepositories.RiskScoreRepo;
import com.sos.workflow.WorkflowRepositories.TaskRepo;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class WorkflowOrchestrator {

    private final OutboxRepo outboxRepo;
    private final TaskRepo taskRepo;
    private final RiskScoreRepo riskScoreRepo;
    private final NotificationRepo notificationRepo;
    private final StudentGuardianRepo studentGuardianRepo;
    private final GuardianRepo guardianRepo;
    private final AttendanceRepo attendanceRepo;
    private final LeadRepo leadRepo;
    private final StudentTransportRepo studentTransportRepo;
    private final ObjectMapper objectMapper;

    public WorkflowOrchestrator(
            OutboxRepo outboxRepo,
            TaskRepo taskRepo,
            RiskScoreRepo riskScoreRepo,
            NotificationRepo notificationRepo,
            StudentGuardianRepo studentGuardianRepo,
            GuardianRepo guardianRepo,
            AttendanceRepo attendanceRepo,
            LeadRepo leadRepo,
            StudentTransportRepo studentTransportRepo,
            ObjectMapper objectMapper
    ) {
        this.outboxRepo = outboxRepo;
        this.taskRepo = taskRepo;
        this.riskScoreRepo = riskScoreRepo;
        this.notificationRepo = notificationRepo;
        this.studentGuardianRepo = studentGuardianRepo;
        this.guardianRepo = guardianRepo;
        this.attendanceRepo = attendanceRepo;
        this.leadRepo = leadRepo;
        this.studentTransportRepo = studentTransportRepo;
        this.objectMapper = objectMapper;
    }

    @Scheduled(fixedDelay = 60000)
    @Transactional
    public void sweepOutboxAndLeadSlas() {
        TenantContext.setBypass(true);
        try {
            processPendingOutbox();
            sweepOverdueAdmissionsLeads();
        } finally {
            TenantContext.clear();
        }
    }

    @Transactional
    public void processPendingOutbox() {
        List<OutboxEventEntity> pending = outboxRepo.findByProcessedFalseOrderByCreatedAtAsc();
        for (OutboxEventEntity evt : pending) {
            handleEvent(evt);
            evt.setProcessed(true);
            evt.setProcessedAt(Instant.now());
            outboxRepo.save(evt);
        }
    }

    @Transactional
    public int sweepOverdueAdmissionsLeads() {
        List<AdmissionLeadEntity> overdue = leadRepo.findByStatusAndEscalatedFalseAndNextFollowUpAtBefore("NEW", Instant.now());
        for (AdmissionLeadEntity lead : overdue) {
            lead.setEscalated(true);
            leadRepo.save(lead);
            createTask(
                    lead.getTenantId(),
                    "LEAD_SLA_ESCALATION",
                    "48h SLA breached: follow up lead for " + lead.getStudentName(),
                    "PRINCIPAL",
                    "HIGH",
                    "ADMISSION_LEAD",
                    lead.getId(),
                    Instant.now().plus(12, ChronoUnit.HOURS)
            );
        }
        return overdue.size();
    }

    private void handleEvent(OutboxEventEntity evt) {
        Map<String, Object> payload = parsePayload(evt.getPayloadJson());
        UUID tenantId = evt.getTenantId();
        switch (evt.getEventType()) {
            case "attendance.marked" -> onAttendanceMarked(tenantId, payload);
            case "lead.created" -> onLeadCreated(tenantId, payload);
            case "staff.leave.approved" -> onStaffLeaveApproved(tenantId, payload);
            case "incident.reported" -> onIncidentReported(tenantId, payload);
            case "incident.parent_approved" -> onIncidentParentApproved(tenantId, payload);
            case "payment.succeeded" -> onPaymentSucceeded(tenantId, payload);
            case "invoice.overdue" -> onInvoiceOverdue(tenantId, payload);
            case "transport.delayed" -> onTransportDelayed(tenantId, payload);
            default -> { /* Custom webhook / audit-only event */ }
        }
    }

    private void onAttendanceMarked(UUID tenantId, Map<String, Object> p) {
        String status = String.valueOf(p.get("status"));
        if (!"ABSENT".equals(status) && !"LATE".equals(status)) {
            return;
        }
        UUID studentId = UUID.fromString(String.valueOf(p.get("studentId")));
        String dateStr = String.valueOf(p.get("attendanceDate"));
        notifyStudentGuardians(
                tenantId,
                studentId,
                "ACTION_REQUIRED",
                "WHATSAPP_PUSH",
                "Attendance Alert (" + status + ")",
                "Your child was marked " + status + " on " + dateStr + ". Tap to submit reason or leave.",
                "/parent/attendance/leave"
        );

        if ("ABSENT".equals(status)) {
            LocalDate end = LocalDate.parse(dateStr);
            LocalDate start = end.minusDays(9);
            int absences10d = (int) attendanceRepo.countByTenantIdAndStudentIdAndStatusAndAttendanceDateBetween(
                    tenantId, studentId, "ABSENT", start, end);
            int score = Math.min(100, absences10d * 25);
            String riskLevel = absences10d >= 3 ? "HIGH" : (absences10d == 2 ? "MEDIUM" : "LOW");

            StudentRiskScoreEntity risk = riskScoreRepo.findByTenantIdAndStudentId(tenantId, studentId)
                    .orElseGet(() -> {
                        StudentRiskScoreEntity r = new StudentRiskScoreEntity();
                        r.setId(UUID.randomUUID());
                        r.setTenantId(tenantId);
                        r.setStudentId(studentId);
                        return r;
                    });
            risk.setAbsences10d(absences10d);
            risk.setScore(score);
            risk.setRiskLevel(riskLevel);
            risk.setUpdatedAt(Instant.now());
            riskScoreRepo.save(risk);

            if (absences10d >= 3) {
                createTask(
                        tenantId,
                        "ATTENDANCE_FOLLOW_UP",
                        "3+ absences in 10 days — parent outreach required",
                        "ACADEMIC_COORDINATOR",
                        "HIGH",
                        "STUDENT",
                        studentId,
                        Instant.now().plus(24, ChronoUnit.HOURS)
                );
            }
        }
    }

    private void onLeadCreated(UUID tenantId, Map<String, Object> p) {
        UUID leadId = UUID.fromString(String.valueOf(p.get("leadId")));
        String studentName = String.valueOf(p.getOrDefault("studentName", "Prospective Student"));
        createTask(
                tenantId,
                "ADMISSION_FOLLOW_UP",
                "Follow up new enquiry: " + studentName,
                "ADMISSIONS_COUNSELOR",
                "MEDIUM",
                "ADMISSION_LEAD",
                leadId,
                Instant.now().plus(48, ChronoUnit.HOURS)
        );
    }

    private void onStaffLeaveApproved(UUID tenantId, Map<String, Object> p) {
        UUID leaveId = UUID.fromString(String.valueOf(p.get("leaveId")));
        createTask(
                tenantId,
                "SUBSTITUTE_COVERAGE",
                "Assign substitute teacher for approved leave (" + p.get("startDate") + " to " + p.get("endDate") + ")",
                "ACADEMIC_COORDINATOR",
                "HIGH",
                "LEAVE_REQUEST",
                leaveId,
                Instant.now().plus(4, ChronoUnit.HOURS)
        );
    }

    private void onIncidentReported(UUID tenantId, Map<String, Object> p) {
        String severity = String.valueOf(p.get("severity"));
        if ("HIGH".equals(severity) || "CRITICAL".equals(severity)) {
            UUID incidentId = UUID.fromString(String.valueOf(p.get("incidentId")));
            createTask(
                    tenantId,
                    "SAFEGUARDING_REVIEW",
                    "Review " + severity + " safeguarding incident: " + p.getOrDefault("title", "Incident"),
                    "PRINCIPAL",
                    "CRITICAL",
                    "INCIDENT",
                    incidentId,
                    Instant.now().plus(2, ChronoUnit.HOURS)
            );
        }
    }

    private void onIncidentParentApproved(UUID tenantId, Map<String, Object> p) {
        if (p.get("studentId") == null) return;
        UUID studentId = UUID.fromString(String.valueOf(p.get("studentId")));
        notifyStudentGuardians(
                tenantId,
                studentId,
                "ACTION_REQUIRED",
                "IN_APP_PUSH",
                "Campus Incident Update",
                "Leadership approved an update regarding: " + p.getOrDefault("title", "Campus Incident"),
                "/parent"
        );
    }

    private void onPaymentSucceeded(UUID tenantId, Map<String, Object> p) {
        UUID studentId = UUID.fromString(String.valueOf(p.get("studentId")));
        notifyStudentGuardians(
                tenantId,
                studentId,
                "COMPLETED",
                "WHATSAPP_PUSH",
                "Fee Receipt Issued (" + p.get("receiptNo") + ")",
                "Payment of INR " + p.get("amount") + " received. Download receipt anytime.",
                "/parent/fees/receipts"
        );
    }

    private void onInvoiceOverdue(UUID tenantId, Map<String, Object> p) {
        UUID studentId = UUID.fromString(String.valueOf(p.get("studentId")));
        UUID invoiceId = UUID.fromString(String.valueOf(p.get("invoiceId")));
        notifyStudentGuardians(
                tenantId,
                studentId,
                "ACTION_REQUIRED",
                "WHATSAPP_SMS",
                "Fee Reminder — Stage " + p.get("stage"),
                "Invoice " + p.get("invoiceNo") + " has an overdue balance of INR " + p.get("balanceDue"),
                "/parent/fees/pay"
        );
        createTask(
                tenantId,
                "FEE_OVERDUE_FOLLOW_UP",
                "Follow up overdue invoice " + p.get("invoiceNo"),
                "ACCOUNTANT",
                "HIGH",
                "INVOICE",
                invoiceId,
                Instant.now().plus(24, ChronoUnit.HOURS)
        );
    }

    private void onTransportDelayed(UUID tenantId, Map<String, Object> p) {
        UUID routeId = UUID.fromString(String.valueOf(p.get("routeId")));
        String routeName = String.valueOf(p.getOrDefault("routeName", "Bus Route"));
        String delayMinutes = String.valueOf(p.getOrDefault("delayMinutes", "15"));
        String reason = String.valueOf(p.getOrDefault("reason", "Traffic"));

        var assignments = studentTransportRepo.findByTenantIdAndRouteId(tenantId, routeId);
        for (var a : assignments) {
            notifyStudentGuardians(
                    tenantId,
                    a.getStudentId(),
                    "INFORMATIONAL",
                    "PUSH_SMS",
                    routeName + " Delayed (~" + delayMinutes + " min)",
                    "Reason: " + reason + ". Stop: " + a.getStopName(),
                    "/parent/transport"
            );
        }

        createTask(
                tenantId,
                "TRANSPORT_DELAY_REVIEW",
                "Post-trip review for delayed route " + routeName,
                "OPERATIONS",
                "MEDIUM",
                "TRANSPORT_ROUTE",
                routeId,
                Instant.now().plus(4, ChronoUnit.HOURS)
        );
    }

    private void notifyStudentGuardians(UUID tenantId, UUID studentId, String bucket, String channel,
                                        String title, String body, String actionUrl) {
        var links = studentGuardianRepo.findByTenantIdAndStudentId(tenantId, studentId);
        for (var link : links) {
            guardianRepo.findByIdAndTenantId(link.getGuardianId(), tenantId).ifPresent(g -> {
                if (g.getUserId() != null) {
                    NotificationEntity n = new NotificationEntity();
                    n.setId(UUID.randomUUID());
                    n.setTenantId(tenantId);
                    n.setRecipientUserId(g.getUserId());
                    n.setBucket(bucket);
                    n.setChannel(channel);
                    n.setTitle(title);
                    n.setBody(body);
                    n.setActionUrl(actionUrl);
                    notificationRepo.save(n);
                }
            });
        }
    }

    private void createTask(UUID tenantId, String taskType, String title, String assignedRole,
                            String priority, String entityType, UUID entityId, Instant dueAt) {
        WorkflowTaskEntity t = new WorkflowTaskEntity();
        t.setId(UUID.randomUUID());
        t.setTenantId(tenantId);
        t.setTaskType(taskType);
        t.setTitle(title);
        t.setAssignedRole(assignedRole);
        t.setPriority(priority);
        t.setStatus("OPEN");
        t.setEntityType(entityType);
        t.setEntityId(entityId);
        t.setDueAt(dueAt);
        taskRepo.save(t);
    }

    private Map<String, Object> parsePayload(String json) {
        try {
            return objectMapper.readValue(json, new TypeReference<>() {});
        } catch (Exception ex) {
            return Map.of();
        }
    }
}
