package com.sos;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.sos.admissions.AdmissionsRepositories.LeadRepo;
import com.sos.communication.CommunicationRepositories.NotificationRepo;
import com.sos.workflow.WorkflowRepositories.TaskRepo;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class SchoolOsE2eTests {

    @Autowired MockMvc mvc;
    @Autowired ObjectMapper om;
    @Autowired LeadRepo leadRepo;
    @Autowired NotificationRepo notificationRepo;
    @Autowired TaskRepo taskRepo;

    private JsonNode bootstrap(String tenantCode) throws Exception {
        MvcResult res = mvc.perform(post("/api/v1/auth/bootstrap")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(om.writeValueAsString(Map.of("tenantCode", tenantCode))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.ok").value(true))
                .andReturn();
        return om.readTree(res.getResponse().getContentAsString()).get("data");
    }

    private String loginAs(String tenantCode, String phone, String role) throws Exception {
        mvc.perform(post("/api/v1/auth/otp/request")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(om.writeValueAsString(Map.of("tenantCode", tenantCode, "identifier", phone))))
                .andExpect(status().isOk());

        MvcResult res = mvc.perform(post("/api/v1/auth/otp/verify")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(om.writeValueAsString(Map.of(
                                "tenantCode", tenantCode,
                                "identifier", phone,
                                "otpCode", "123456",
                                "role", role
                        ))))
                .andExpect(status().isOk())
                .andReturn();
        return om.readTree(res.getResponse().getContentAsString()).get("data").get("token").asText();
    }

    @Test
    void testJourney1_PublicEnquiryToEnrollmentConversionAndSlaEscalation() throws Exception {
        JsonNode boot = bootstrap("E2E-ADM-01");
        String code = boot.get("tenantCode").asText();
        String principalToken = boot.get("principalToken").asText();

        // 1. Submit public enquiry
        MvcResult enqRes = mvc.perform(post("/api/v1/admissions/public/enquiry")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(om.writeValueAsString(Map.of(
                                "tenantCode", code,
                                "parentName", "Sita Verma",
                                "studentName", "Rohan Verma",
                                "phone", "+919111111111",
                                "gradeInterest", "Grade 8"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.duplicate").value(false))
                .andReturn();
        UUID leadId = UUID.fromString(om.readTree(enqRes.getResponse().getContentAsString()).get("data").get("lead").get("id").asText());

        // 2. Duplicate check
        mvc.perform(post("/api/v1/admissions/public/enquiry")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(om.writeValueAsString(Map.of(
                                "tenantCode", code,
                                "parentName", "Sita Verma",
                                "studentName", "Rohan Verma",
                                "phone", "+919111111111",
                                "gradeInterest", "Grade 8"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.duplicate").value(true));

        // 3. Simulate 48h SLA breach & sweep
        var lead = leadRepo.findById(leadId).orElseThrow();
        lead.setNextFollowUpAt(Instant.now().minus(1, ChronoUnit.HOURS));
        leadRepo.save(lead);

        mvc.perform(post("/api/v1/workflows/sweep")
                        .header("Authorization", "Bearer " + principalToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.escalatedLeads").value(1));

        // 4. Convert lead -> Student + Guardian + Enrollment + Invoice + Ledger
        mvc.perform(post("/api/v1/admissions/leads/" + leadId + "/convert")
                        .header("Authorization", "Bearer " + principalToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(om.writeValueAsString(Map.of(
                                "academicYearId", boot.get("academicYearId").asText(),
                                "gradeId", boot.get("gradeId").asText(),
                                "sectionId", boot.get("sectionId").asText(),
                                "feePlanId", boot.get("feePlanId").asText()
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.student.id").exists())
                .andExpect(jsonPath("$.data.invoice.invoiceNo").exists())
                .andExpect(jsonPath("$.data.ledgerEntry.entryType").value("INVOICE_DEBIT"));
    }

    @Test
    void testJourney2And3_OfflineAttendanceRiskAndConflictAudit() throws Exception {
        JsonNode boot = bootstrap("E2E-ATT-01");
        String code = boot.get("tenantCode").asText();
        String teacherToken = loginAs(code, "+919000000002", "TEACHER");
        String parentToken = loginAs(code, "+919000000006", "PARENT");
        String principalToken = boot.get("principalToken").asText();

        String studentId = boot.get("sampleStudentId").asText();
        String sectionId = boot.get("sectionId").asText();
        LocalDate today = LocalDate.now();

        // Sync 3 offline ABSENT events over last 3 days
        var batch = Map.of("events", List.of(
                Map.of("studentId", studentId, "sectionId", sectionId, "attendanceDate", today.minusDays(2).toString(), "status", "ABSENT", "clientEventId", "evt-1", "clientUpdatedAt", Instant.now().toString()),
                Map.of("studentId", studentId, "sectionId", sectionId, "attendanceDate", today.minusDays(1).toString(), "status", "ABSENT", "clientEventId", "evt-2", "clientUpdatedAt", Instant.now().toString()),
                Map.of("studentId", studentId, "sectionId", sectionId, "attendanceDate", today.toString(), "status", "ABSENT", "clientEventId", "evt-3", "clientUpdatedAt", Instant.now().toString())
        ));

        mvc.perform(post("/api/v1/attendance/sync-batch")
                        .header("Authorization", "Bearer " + teacherToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(om.writeValueAsString(batch)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.processedCount").value(3));

        // Verify Parent received ACTION_REQUIRED alert
        mvc.perform(get("/api/v1/communication/notifications")
                        .header("Authorization", "Bearer " + parentToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.actionRequired[0].bucket").value("ACTION_REQUIRED"));

        // Verify Risk Score = 75 (HIGH)
        mvc.perform(get("/api/v1/workflows/risk-scores")
                        .header("Authorization", "Bearer " + principalToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].score").value(75))
                .andExpect(jsonPath("$.data[0].riskLevel").value("HIGH"));

        // Verify Stale Offline Edit Conflict
        mvc.perform(post("/api/v1/attendance/mark")
                        .header("Authorization", "Bearer " + teacherToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(om.writeValueAsString(Map.of(
                                "studentId", studentId,
                                "sectionId", sectionId,
                                "attendanceDate", today.toString(),
                                "status", "PRESENT",
                                "clientEventId", "evt-stale",
                                "clientUpdatedAt", Instant.now().minus(1, ChronoUnit.HOURS).toString()
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.conflictResolution").value("STALE_OFFLINE_EDIT_IGNORED"));

        mvc.perform(get("/api/v1/attendance/conflicts")
                        .header("Authorization", "Bearer " + teacherToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].resolution").value("STALE_OFFLINE_EDIT_IGNORED"));
    }

    @Test
    void testJourney4_FeePaymentIdempotencyAndMakerCheckerRefund() throws Exception {
        JsonNode boot = bootstrap("E2E-FIN-01");
        String code = boot.get("tenantCode").asText();
        String acctToken = loginAs(code, "+919000000003", "ACCOUNTANT");
        String principalToken = boot.get("principalToken").asText();
        String studentId = boot.get("sampleStudentId").asText();

        // Create invoice
        MvcResult invRes = mvc.perform(post("/api/v1/finance/invoices")
                        .header("Authorization", "Bearer " + acctToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(om.writeValueAsString(Map.of("studentId", studentId, "feePlanId", boot.get("feePlanId").asText()))))
                .andExpect(status().isOk())
                .andReturn();
        String invoiceId = om.readTree(invRes.getResponse().getContentAsString()).get("data").get("id").asText();

        // Counter payment with idempotency
        MvcResult payRes = mvc.perform(post("/api/v1/finance/payments/counter")
                        .header("Authorization", "Bearer " + acctToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(om.writeValueAsString(Map.of(
                                "invoiceId", invoiceId,
                                "amount", 25000,
                                "method", "UPI",
                                "idempotencyKey", "idem-pay-1"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.invoice.status").value("PAID"))
                .andReturn();
        String paymentId = om.readTree(payRes.getResponse().getContentAsString()).get("data").get("payment").get("id").asText();

        // Accountant requests refund
        MvcResult refRes = mvc.perform(post("/api/v1/finance/refunds")
                        .header("Authorization", "Bearer " + acctToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(om.writeValueAsString(Map.of(
                                "paymentId", paymentId,
                                "amount", 5000,
                                "reason", "Scholarship adjustment"
                        ))))
                .andExpect(status().isOk())
                .andReturn();
        String refundId = om.readTree(refRes.getResponse().getContentAsString()).get("data").get("id").asText();

        // Principal approves refund (different user -> succeeds, appends REFUND_DEBIT)
        mvc.perform(post("/api/v1/finance/refunds/" + refundId + "/decide")
                        .header("Authorization", "Bearer " + principalToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(om.writeValueAsString(Map.of("decision", "APPROVED"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("APPROVED"));

        // Verify Maker-Checker 403 when Principal requests and tries to self-approve
        MvcResult selfRef = mvc.perform(post("/api/v1/finance/refunds")
                        .header("Authorization", "Bearer " + principalToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(om.writeValueAsString(Map.of("paymentId", paymentId, "amount", 1000, "reason", "Self test"))))
                .andExpect(status().isOk())
                .andReturn();
        String selfRefundId = om.readTree(selfRef.getResponse().getContentAsString()).get("data").get("id").asText();

        mvc.perform(post("/api/v1/finance/refunds/" + selfRefundId + "/decide")
                        .header("Authorization", "Bearer " + principalToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(om.writeValueAsString(Map.of("decision", "APPROVED"))))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.error.code").value("MAKER_CHECKER_VIOLATION"));
    }

    @Test
    void testJourney5To9_SafetyRedactionAiKillSwitchReportCardTransportAndTenantIsolation() throws Exception {
        JsonNode bootA = bootstrap("E2E-ALPHA");
        JsonNode bootB = bootstrap("E2E-BETA");

        String codeA = bootA.get("tenantCode").asText();
        String principalA = bootA.get("principalToken").asText();
        String teacherA = loginAs(codeA, "+919000000002", "TEACHER");
        String parentA = loginAs(codeA, "+919000000006", "PARENT");
        String opsA = loginAs(codeA, "+919000000005", "OPERATIONS");

        String studentA = bootA.get("sampleStudentId").asText();
        String studentB = bootB.get("sampleStudentId").asText();

        // Cross-tenant isolation: Principal A cannot access Student B
        mvc.perform(get("/api/v1/students/" + studentB)
                        .header("Authorization", "Bearer " + principalA))
                .andExpect(status().isNotFound());

        // Field-level privacy redaction: Teacher sees [REDACTED], Principal sees actual health note
        mvc.perform(get("/api/v1/students/" + studentA)
                        .header("Authorization", "Bearer " + teacherA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.healthNotesRestricted").value("[REDACTED]"));

        mvc.perform(get("/api/v1/students/" + studentA)
                        .header("Authorization", "Bearer " + principalA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.healthNotesRestricted").value("Mild peanut allergy (carry EpiPen)"));

        // AI Kill-Switch: 403 when aiEnabled=false
        mvc.perform(post("/api/v1/leadership/ai-jobs")
                        .header("Authorization", "Bearer " + teacherA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(om.writeValueAsString(Map.of("jobType", "REPORT_CARD_NARRATIVE", "inputSummary", "Aarav Term 1"))))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.error.code").value("AI_DISABLED_FOR_SCHOOL"));

        // Enable AI -> draft succeeds -> Principal approves
        mvc.perform(patch("/api/v1/tenancy/schools/" + bootA.get("schoolId").asText() + "/ai")
                        .header("Authorization", "Bearer " + principalA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(om.writeValueAsString(Map.of("aiEnabled", true))))
                .andExpect(status().isOk());

        mvc.perform(post("/api/v1/leadership/ai-jobs")
                        .header("Authorization", "Bearer " + teacherA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(om.writeValueAsString(Map.of("jobType", "REPORT_CARD_NARRATIVE", "inputSummary", "Aarav Term 1"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("PENDING_APPROVAL"));

        // Report Card hidden from Parent until Principal publishes
        MvcResult rcRes = mvc.perform(post("/api/v1/academics/report-cards")
                        .header("Authorization", "Bearer " + teacherA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(om.writeValueAsString(Map.of(
                                "studentId", studentA,
                                "academicYearId", bootA.get("academicYearId").asText(),
                                "termName", "Term 1",
                                "totalPercentage", 91.5,
                                "narrativeDraft", "Strong analytical progress",
                                "aiAssisted", true
                        ))))
                .andExpect(status().isOk())
                .andReturn();
        String rcId = om.readTree(rcRes.getResponse().getContentAsString()).get("data").get("id").asText();

        mvc.perform(get("/api/v1/academics/report-cards?studentId=" + studentA)
                        .header("Authorization", "Bearer " + parentA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").isEmpty());

        mvc.perform(post("/api/v1/academics/report-cards/" + rcId + "/publish")
                        .header("Authorization", "Bearer " + principalA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("PUBLISHED"));

        mvc.perform(get("/api/v1/academics/report-cards?studentId=" + studentA)
                        .header("Authorization", "Bearer " + parentA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].status").value("PUBLISHED"));

        // Transport route-scoped delay
        String routeId = bootA.get("sampleRouteId").asText();
        mvc.perform(post("/api/v1/operations/transport/assign")
                        .header("Authorization", "Bearer " + opsA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(om.writeValueAsString(Map.of("studentId", studentA, "routeId", routeId, "stopName", "Checkpost", "pickupTime", "07:30"))))
                .andExpect(status().isOk());

        mvc.perform(post("/api/v1/operations/routes/" + routeId + "/delay")
                        .header("Authorization", "Bearer " + opsA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(om.writeValueAsString(Map.of("delayMinutes", 20, "reason", "Rain traffic"))))
                .andExpect(status().isOk());

        // Leadership Today Health Score endpoint
        mvc.perform(get("/api/v1/leadership/today")
                        .header("Authorization", "Bearer " + principalA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.healthScore").isNumber());
    }
}
