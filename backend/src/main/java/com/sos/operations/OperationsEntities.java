package com.sos.operations;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public class OperationsEntities {

    @Entity @Table(name = "timetables")
    public static class TimetableEntity {
        @Id private UUID id;
        @Column(name = "tenant_id", nullable = false) private UUID tenantId;
        @Column(name = "section_id", nullable = false) private UUID sectionId;
        @Column(name = "day_of_week", nullable = false) private int dayOfWeek;
        @Column(name = "period_number", nullable = false) private int periodNumber;
        @Column(name = "subject_id") private UUID subjectId;
        @Column(name = "teacher_staff_id") private UUID teacherStaffId;
        @Column(name = "room_name") private String roomName;

        public UUID getId() { return id; } public void setId(UUID id) { this.id = id; }
        public UUID getTenantId() { return tenantId; } public void setTenantId(UUID tenantId) { this.tenantId = tenantId; }
        public UUID getSectionId() { return sectionId; } public void setSectionId(UUID sectionId) { this.sectionId = sectionId; }
        public int getDayOfWeek() { return dayOfWeek; } public void setDayOfWeek(int dayOfWeek) { this.dayOfWeek = dayOfWeek; }
        public int getPeriodNumber() { return periodNumber; } public void setPeriodNumber(int periodNumber) { this.periodNumber = periodNumber; }
        public UUID getSubjectId() { return subjectId; } public void setSubjectId(UUID subjectId) { this.subjectId = subjectId; }
        public UUID getTeacherStaffId() { return teacherStaffId; } public void setTeacherStaffId(UUID teacherStaffId) { this.teacherStaffId = teacherStaffId; }
        public String getRoomName() { return roomName; } public void setRoomName(String roomName) { this.roomName = roomName; }
    }

    @Entity @Table(name = "class_sessions")
    public static class ClassSessionEntity {
        @Id private UUID id;
        @Column(name = "tenant_id", nullable = false) private UUID tenantId;
        @Column(name = "timetable_id") private UUID timetableId;
        @Column(name = "section_id", nullable = false) private UUID sectionId;
        @Column(name = "session_date", nullable = false) private LocalDate sessionDate;
        @Column(name = "period_number", nullable = false) private int periodNumber;
        @Column(name = "subject_name", nullable = false) private String subjectName;
        @Column(name = "assigned_staff_id") private UUID assignedStaffId;
        @Column(nullable = false) private String status = "SCHEDULED";

        public UUID getId() { return id; } public void setId(UUID id) { this.id = id; }
        public UUID getTenantId() { return tenantId; } public void setTenantId(UUID tenantId) { this.tenantId = tenantId; }
        public UUID getTimetableId() { return timetableId; } public void setTimetableId(UUID timetableId) { this.timetableId = timetableId; }
        public UUID getSectionId() { return sectionId; } public void setSectionId(UUID sectionId) { this.sectionId = sectionId; }
        public LocalDate getSessionDate() { return sessionDate; } public void setSessionDate(LocalDate sessionDate) { this.sessionDate = sessionDate; }
        public int getPeriodNumber() { return periodNumber; } public void setPeriodNumber(int periodNumber) { this.periodNumber = periodNumber; }
        public String getSubjectName() { return subjectName; } public void setSubjectName(String subjectName) { this.subjectName = subjectName; }
        public UUID getAssignedStaffId() { return assignedStaffId; } public void setAssignedStaffId(UUID assignedStaffId) { this.assignedStaffId = assignedStaffId; }
        public String getStatus() { return status; } public void setStatus(String status) { this.status = status; }
    }

    @Entity @Table(name = "substitute_assignments")
    public static class SubstituteAssignmentEntity {
        @Id private UUID id;
        @Column(name = "tenant_id", nullable = false) private UUID tenantId;
        @Column(name = "class_session_id", nullable = false) private UUID classSessionId;
        @Column(name = "leave_request_id") private UUID leaveRequestId;
        @Column(name = "substitute_staff_id", nullable = false) private UUID substituteStaffId;
        @Column(name = "handover_notes") private String handoverNotes;
        @Column(nullable = false) private String status = "ASSIGNED";
        @Column(name = "created_at", nullable = false) private Instant createdAt = Instant.now();

        public UUID getId() { return id; } public void setId(UUID id) { this.id = id; }
        public UUID getTenantId() { return tenantId; } public void setTenantId(UUID tenantId) { this.tenantId = tenantId; }
        public UUID getClassSessionId() { return classSessionId; } public void setClassSessionId(UUID classSessionId) { this.classSessionId = classSessionId; }
        public UUID getLeaveRequestId() { return leaveRequestId; } public void setLeaveRequestId(UUID leaveRequestId) { this.leaveRequestId = leaveRequestId; }
        public UUID getSubstituteStaffId() { return substituteStaffId; } public void setSubstituteStaffId(UUID substituteStaffId) { this.substituteStaffId = substituteStaffId; }
        public String getHandoverNotes() { return handoverNotes; } public void setHandoverNotes(String handoverNotes) { this.handoverNotes = handoverNotes; }
        public String getStatus() { return status; } public void setStatus(String status) { this.status = status; }
        public Instant getCreatedAt() { return createdAt; } public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    }

    @Entity @Table(name = "vehicles")
    public static class VehicleEntity {
        @Id private UUID id;
        @Column(name = "tenant_id", nullable = false) private UUID tenantId;
        @Column(name = "campus_id") private UUID campusId;
        @Column(name = "registration_no", nullable = false) private String registrationNo;
        @Column(name = "driver_name", nullable = false) private String driverName;
        @Column(name = "driver_phone") private String driverPhone;
        @Column(nullable = false) private int capacity = 40;
        @Column(name = "gps_status", nullable = false) private String gpsStatus = "ONLINE";

        public UUID getId() { return id; } public void setId(UUID id) { this.id = id; }
        public UUID getTenantId() { return tenantId; } public void setTenantId(UUID tenantId) { this.tenantId = tenantId; }
        public UUID getCampusId() { return campusId; } public void setCampusId(UUID campusId) { this.campusId = campusId; }
        public String getRegistrationNo() { return registrationNo; } public void setRegistrationNo(String registrationNo) { this.registrationNo = registrationNo; }
        public String getDriverName() { return driverName; } public void setDriverName(String driverName) { this.driverName = driverName; }
        public String getDriverPhone() { return driverPhone; } public void setDriverPhone(String driverPhone) { this.driverPhone = driverPhone; }
        public int getCapacity() { return capacity; } public void setCapacity(int capacity) { this.capacity = capacity; }
        public String getGpsStatus() { return gpsStatus; } public void setGpsStatus(String gpsStatus) { this.gpsStatus = gpsStatus; }
    }

    @Entity @Table(name = "transport_routes")
    public static class TransportRouteEntity {
        @Id private UUID id;
        @Column(name = "tenant_id", nullable = false) private UUID tenantId;
        @Column(name = "vehicle_id") private UUID vehicleId;
        @Column(name = "route_code", nullable = false) private String routeCode;
        @Column(nullable = false) private String name;
        @Column(name = "stops_json", nullable = false) private String stopsJson = "[]";
        @Column(name = "delay_minutes", nullable = false) private int delayMinutes = 0;
        @Column(name = "delay_reason") private String delayReason;

        public UUID getId() { return id; } public void setId(UUID id) { this.id = id; }
        public UUID getTenantId() { return tenantId; } public void setTenantId(UUID tenantId) { this.tenantId = tenantId; }
        public UUID getVehicleId() { return vehicleId; } public void setVehicleId(UUID vehicleId) { this.vehicleId = vehicleId; }
        public String getRouteCode() { return routeCode; } public void setRouteCode(String routeCode) { this.routeCode = routeCode; }
        public String getName() { return name; } public void setName(String name) { this.name = name; }
        public String getStopsJson() { return stopsJson; } public void setStopsJson(String stopsJson) { this.stopsJson = stopsJson; }
        public int getDelayMinutes() { return delayMinutes; } public void setDelayMinutes(int delayMinutes) { this.delayMinutes = delayMinutes; }
        public String getDelayReason() { return delayReason; } public void setDelayReason(String delayReason) { this.delayReason = delayReason; }
    }

    @Entity @Table(name = "student_transport_assignments")
    public static class StudentTransportAssignmentEntity {
        @Id private UUID id;
        @Column(name = "tenant_id", nullable = false) private UUID tenantId;
        @Column(name = "student_id", nullable = false) private UUID studentId;
        @Column(name = "route_id", nullable = false) private UUID routeId;
        @Column(name = "stop_name", nullable = false) private String stopName;
        @Column(name = "pickup_time") private String pickupTime;

        public UUID getId() { return id; } public void setId(UUID id) { this.id = id; }
        public UUID getTenantId() { return tenantId; } public void setTenantId(UUID tenantId) { this.tenantId = tenantId; }
        public UUID getStudentId() { return studentId; } public void setStudentId(UUID studentId) { this.studentId = studentId; }
        public UUID getRouteId() { return routeId; } public void setRouteId(UUID routeId) { this.routeId = routeId; }
        public String getStopName() { return stopName; } public void setStopName(String stopName) { this.stopName = stopName; }
        public String getPickupTime() { return pickupTime; } public void setPickupTime(String pickupTime) { this.pickupTime = pickupTime; }
    }

    @Entity @Table(name = "transport_boarding_events")
    public static class TransportBoardingEventEntity {
        @Id private UUID id;
        @Column(name = "tenant_id", nullable = false) private UUID tenantId;
        @Column(name = "student_id", nullable = false) private UUID studentId;
        @Column(name = "route_id", nullable = false) private UUID routeId;
        @Column(nullable = false) private String direction;
        @Column(name = "stop_name", nullable = false) private String stopName;
        @Column(name = "boarded_at", nullable = false) private Instant boardedAt = Instant.now();

        public UUID getId() { return id; } public void setId(UUID id) { this.id = id; }
        public UUID getTenantId() { return tenantId; } public void setTenantId(UUID tenantId) { this.tenantId = tenantId; }
        public UUID getStudentId() { return studentId; } public void setStudentId(UUID studentId) { this.studentId = studentId; }
        public UUID getRouteId() { return routeId; } public void setRouteId(UUID routeId) { this.routeId = routeId; }
        public String getDirection() { return direction; } public void setDirection(String direction) { this.direction = direction; }
        public String getStopName() { return stopName; } public void setStopName(String stopName) { this.stopName = stopName; }
        public Instant getBoardedAt() { return boardedAt; } public void setBoardedAt(Instant boardedAt) { this.boardedAt = boardedAt; }
    }
}
