package com.b17.platform.controller;

import com.b17.platform.entity.College;
import com.b17.platform.entity.CollegeBatch;
import com.b17.platform.entity.Student;
import com.b17.platform.entity.StudentApplication;
import com.b17.platform.repository.CollegeBatchRepository;
import com.b17.platform.repository.StudentApplicationRepository;
import com.b17.platform.repository.StudentRepository;
import com.b17.platform.service.StudentService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    @Value("${b17.export.secret:}")
    private String adminSecret;

    private final StudentRepository studentRepo;
    private final StudentApplicationRepository appRepo;
    private final CollegeBatchRepository batchRepo;
    private final StudentService studentService;

    public AdminController(
            StudentRepository studentRepo,
            StudentApplicationRepository appRepo,
            CollegeBatchRepository batchRepo,
            StudentService studentService) {
        this.studentRepo = studentRepo;
        this.appRepo = appRepo;
        this.batchRepo = batchRepo;
        this.studentService = studentService;
    }

    private boolean isAuthorized(String key) {
        return adminSecret != null && !adminSecret.isBlank() && adminSecret.equals(key);
    }

    @GetMapping("/overview")
    public ResponseEntity<?> overview(
            @RequestHeader(value = "X-Admin-Key", required = false) String adminKey) {
        if (!isAuthorized(adminKey)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", "Invalid admin key."));
        }

        Map<Long, Student> studentMap = new HashMap<>();
        for (Student s : studentRepo.findAll()) {
            studentMap.put(s.getId(), s);
        }

        List<Map<String,Object>> applications = new ArrayList<>();
        for (StudentApplication app : appRepo.findAll()) {
            Student s = studentMap.get(app.getStudentId());
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("id", app.getId());
            row.put("trackingCode", app.getTrackingCode());
            row.put("formName", app.getFormName());
            row.put("serviceSlug", app.getServiceSlug());
            row.put("status", app.getStatus());
            row.put("registrationNumber", app.getRegistrationNumber() == null ? "" : app.getRegistrationNumber());
            row.put("notes", app.getNotes() == null ? "" : app.getNotes());
            row.put("studentName", s == null ? "Unknown" : s.getFullName());
            row.put("studentEmail", s == null ? "" : s.getEmail());
            row.put("studentMobile", s == null ? "" : s.getMobile());
            applications.add(row);
        }

        List<Map<String,Object>> batches = new ArrayList<>();

        int totalBatchStudents = 0;
        for (CollegeBatch b : batchRepo.findAll()) {
            College c = b.getCollege();
            totalBatchStudents += (b.getStudentCount() == null ? 0 : b.getStudentCount());
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("id", b.getId());
            row.put("institutionName", c == null ? "Unknown" : c.getInstitutionName());
            row.put("institutionType", c == null ? "" : c.getType());
            row.put("udiseAisheCode", c == null || c.getUdiseAisheCode() == null ? "" : c.getUdiseAisheCode());
            row.put("collegeEmail", c == null ? "" : c.getEmail());
            row.put("collegeMobile", c == null ? "" : c.getMobile());
            row.put("serviceType", b.getServiceType());
            row.put("sessionYear", b.getSessionYear());
            row.put("courseName", b.getCourseName());
            row.put("studentCount", b.getStudentCount());
            row.put("extraOption", b.getExtraOption() == null ? "" : b.getExtraOption());
            row.put("notes", b.getNotes() == null ? "" : b.getNotes());
            batches.add(row);
        }

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("totalStudents", studentMap.size());
        result.put("totalApplications", applications.size());
        result.put("totalBatches", batches.size());
        result.put("totalBatchStudents", totalBatchStudents);
        result.put("applications", applications);
        result.put("batches", batches);
        return ResponseEntity.ok(result);
    }

    @PutMapping("/applications/{id}/status")
    public ResponseEntity<?> updateApplicationStatus(
            @PathVariable Long id,
            @RequestHeader(value = "X-Admin-Key", required = false) String adminKey,
            @RequestBody Map<String, String> body) {
        if (!isAuthorized(adminKey)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", "Invalid admin key."));
        }

        Optional<StudentApplication> updated = studentService.updateStatus(
                id,
                body.get("status"),
                body.get("registrationNumber")
        );

        if (updated.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Application not found."));
        }

        return ResponseEntity.ok(updated.get());
    }
}
