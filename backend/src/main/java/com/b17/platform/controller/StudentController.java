package com.b17.platform.controller;

import com.b17.platform.entity.Student;
import com.b17.platform.entity.StudentApplication;
import com.b17.platform.service.StudentService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.b17.platform.security.JwtService;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/students")
@CrossOrigin(origins = "*")
public class StudentController {

    private final StudentService studentService;
    private final JwtService jwtService;

    public StudentController(StudentService studentService,JwtService jwtService) {
        this.studentService = studentService;
        this.jwtService = jwtService;
    }

    @PostMapping("/register")
    public Map<String, Object> register(@RequestBody Student student) {
        Student saved = studentService.register(student);
        String token = jwtService.generateToken(saved.getEmail(), "STUDENT", saved.getId());
        return Map.of("token", token, "student", saved);
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> req) {
        return studentService.login(req.get("email"), req.get("password"))
                .<ResponseEntity<?>>map(student -> ResponseEntity.ok(Map.of(
                        "token", jwtService.generateToken(student.getEmail(), "STUDENT", student.getId()),
                        "student", student
                )))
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
