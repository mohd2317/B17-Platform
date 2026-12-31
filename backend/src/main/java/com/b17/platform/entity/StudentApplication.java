package com.b17.platform.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "student_applications")
public class StudentApplication {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long studentId;
    private String serviceSlug;
    private String formName;
    private String trackingCode;
    private String status = "SUBMITTED";
    private String registrationNumber;
    private String notes;
    private LocalDateTime updatedAt = LocalDateTime.now();
    private String handledBy;

    @PrePersist
    public void onCreate() {
        if (this.trackingCode == null || this.trackingCode.isBlank()) {
            this.trackingCode = "B17-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        }
        this.updatedAt = LocalDateTime.now();
    }

    public StudentApplication() {}

    public Long getId() { return id; }
    public Long getStudentId() { return studentId; }
    public void setStudentId(Long studentId) { this.studentId = studentId; }
    public String getServiceSlug() { return serviceSlug; }
    public void setServiceSlug(String serviceSlug) { this.serviceSlug = serviceSlug; }
    public String getFormName() { return formName; }
    public void setFormName(String formName) { this.formName = formName; }
    public String getTrackingCode() { return trackingCode; }
    public String getStatus() { return status; }
    public void setStatus(String status) {
        this.status = status;
        this.updatedAt = LocalDateTime.now();
    }
    public String getRegistrationNumber() { return registrationNumber; }
    public void setRegistrationNumber(String registrationNumber) {
        this.registrationNumber = registrationNumber;
        this.updatedAt = LocalDateTime.now();
    }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public String getHandledBy() { return handledBy; }
    public void setHandledBy(String handledBy) {
        this.handledBy = handledBy;
        this.updatedAt = LocalDateTime.now();
    }
}
