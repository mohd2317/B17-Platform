package com.b17.platform.controller;

import com.b17.platform.dto.StudentResponse;
import com.b17.platform.entity.Student;
import com.b17.platform.entity.StudentApplication;
import com.b17.platform.security.JwtService;
import com.b17.platform.service.StudentService;
import com.b17.platform.service.TurnstileService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/students")
public class StudentController {

    private final StudentService studentService;
    private final JwtService jwtService;
    private final TurnstileService turnstileService;

    public StudentController(
            StudentService studentService,
            JwtService jwtService,
            TurnstileService turnstileService
    ) {
        this.studentService = studentService;
        this.jwtService = jwtService;
        this.turnstileService = turnstileService;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(
            @RequestBody Student student,
            @RequestHeader(value = "X-Turnstile-Token", required = false) String turnstileToken
    ) {
        if (!turnstileService.verifyToken(turnstileToken)) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Human verification failed. Please try again."));
        }
        Student saved = studentService.register(student);
        String token = jwtService.generateToken(saved.getEmail(), "STUDENT", saved.getId());
        return ResponseEntity.ok(Map.of("token", token, "student", StudentResponse.from(saved)));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(
            @RequestBody Map<String, String> req,
            @RequestHeader(value = "X-Turnstile-Token", required = false) String turnstileToken
    ) {
        if (!turnstileService.verifyToken(turnstileToken)) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Human verification failed. Please try again."));
        }
        return studentService.login(req.get("email"), req.get("password"))
                .<ResponseEntity<?>>map(student -> ResponseEntity.ok(Map.of(
                        "token", jwtService.generateToken(student.getEmail(), "STUDENT", student.getId()),
                        "student", StudentResponse.from(student)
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
