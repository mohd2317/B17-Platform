package com.b17.platform.entity;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;

@Entity
@Table(name = "college_batches")
public class CollegeBatch {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "college_id", nullable = false)
    @JsonBackReference
    private College college;

    private String serviceType;  // Admission Form, Scholarship Form, Exam Form, Supporting Docs
    private String sessionYear;  // e.g. 2026-27
    private String courseName;   // e.g. BCA 1st Sem
    private Integer studentCount;
    private String extraOption;  // Fresh / Renewal / Semester
    private String notes;

    public CollegeBatch() {}

    public Long getId() { return id; }
    public College getCollege() { return college; }
    public void setCollege(College college) { this.college = college; }
    public String getServiceType() { return serviceType; }
    public void setServiceType(String serviceType) { this.serviceType = serviceType; }
    public String getSessionYear() { return sessionYear; }
    public void setSessionYear(String sessionYear) { this.sessionYear = sessionYear; }
    public String getCourseName() { return courseName; }
    public void setCourseName(String courseName) { this.courseName = courseName; }
    public Integer getStudentCount() { return studentCount; }
    public void setStudentCount(Integer studentCount) { this.studentCount = studentCount; }
    public String getExtraOption() { return extraOption; }
    public void setExtraOption(String extraOption) { this.extraOption = extraOption; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
