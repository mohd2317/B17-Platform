package com.b17.platform.controller;

import com.b17.platform.entity.Student;
import com.b17.platform.entity.StudentApplication;
import com.b17.platform.service.StudentService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/students")
@CrossOrigin(origins = "*")
public class StudentController {

    private final StudentService studentService;

    public StudentController(StudentService studentService) {
        this.studentService = studentService;
    }

    @PostMapping("/register")
    public Student register(@RequestBody Student student) {
        return studentService.register(student);
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> req) {
        return studentService.login(req.get("email"), req.get("password"))
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElse(ResponseEntity.status(401).body(Map.of("error", "Invalid email or password")));
    }

    @PostMapping("/applications")
    public StudentApplication submitApplication(@RequestBody StudentApplication app) {
        return studentService.submitApplication(app);
    }

    @GetMapping("/{studentId}/applications")
    public List<StudentApplication> getApplications(@PathVariable Long studentId) {
        return studentService.getApplications(studentId);
    }

    @GetMapping("/applications/track/{trackingCode}")
    public ResponseEntity<StudentApplication> track(@PathVariable String trackingCode) {
        return studentService.track(trackingCode)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PatchMapping("/applications/{id}/status")
    public ResponseEntity<StudentApplication> updateStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        return studentService.updateStatus(id, body.get("status"), body.get("registrationNumber"))
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
}
