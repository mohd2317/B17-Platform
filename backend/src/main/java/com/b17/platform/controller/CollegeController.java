package com.b17.platform.controller;

import com.b17.platform.dto.CollegeResponse;
import com.b17.platform.entity.College;
import com.b17.platform.entity.CollegeBatch;
import com.b17.platform.security.JwtService;
import com.b17.platform.service.CollegeService;
import com.b17.platform.service.TurnstileService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/colleges")
public class CollegeController {

    private final CollegeService collegeService;
    private final JwtService jwtService;
    private final TurnstileService turnstileService;

    public CollegeController(
            CollegeService collegeService,
            JwtService jwtService,
            TurnstileService turnstileService
    ) {
        this.collegeService = collegeService;
        this.jwtService = jwtService;
        this.turnstileService = turnstileService;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(
            @RequestBody College college,
            @RequestHeader(value = "X-Turnstile-Token", required = false) String turnstileToken
    ) {
        if (!turnstileService.verifyToken(turnstileToken)) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Human verification failed. Please try again."));
        }
        College saved = collegeService.register(college);
        String token = jwtService.generateToken(saved.getEmail(), "COLLEGE", saved.getId());
        return ResponseEntity.ok(Map.of("token", token, "college", CollegeResponse.from(saved)));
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
        return collegeService.login(req.get("email"), req.get("password"))
                .<ResponseEntity<?>>map(college -> ResponseEntity.ok(Map.of(
                        "token", jwtService.generateToken(college.getEmail(), "COLLEGE", college.getId()),
                        "college", CollegeResponse.from(college)
                )))
                .orElse(ResponseEntity.status(401).body(Map.of("error", "Invalid email or password")));
    }

    @GetMapping("/{collegeId}")
    public ResponseEntity<CollegeResponse> getCollege(@PathVariable Long collegeId) {
        return collegeService.getById(collegeId)
                .map(CollegeResponse::from)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/{collegeId}/batches")
    public ResponseEntity<CollegeBatch> addBatch(
            @PathVariable Long collegeId,
            @RequestBody CollegeBatch batch) {
        return collegeService.addBatch(collegeId, batch)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/{collegeId}/batches")
    public List<CollegeBatch> getBatches(@PathVariable Long collegeId) {
        return collegeService.getBatches(collegeId);
    }
}
