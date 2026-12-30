package com.b17.platform.controller;

import com.b17.platform.entity.College;
import com.b17.platform.entity.CollegeBatch;
import com.b17.platform.service.CollegeService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.b17.platform.security.JwtService;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/colleges")
@CrossOrigin(origins = "*")
public class CollegeController {

    private final CollegeService collegeService;
    private final JwtService jwtService;

    public CollegeController(CollegeService collegeService,JwtService jwtService) {
        this.collegeService = collegeService;
        this.jwtService = jwtService;
    }

    @PostMapping("/register")
    public Map<String, Object> register(@RequestBody College college) {
        College saved = collegeService.register(college);
        String token = jwtService.generateToken(saved.getEmail(), "COLLEGE", saved.getId());
        return Map.of("token", token, "college", saved);
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> req) {
        return collegeService.login(req.get("email"), req.get("password"))
                .<ResponseEntity<?>>map(college -> ResponseEntity.ok(Map.of(
                        "token", jwtService.generateToken(college.getEmail(), "COLLEGE", college.getId()),
                        "college", college
                )))
                .orElse(ResponseEntity.status(401).body(Map.of("error", "Invalid email or password")));
    }

    @GetMapping("/{collegeId}")
    public ResponseEntity<College> getCollege(@PathVariable Long collegeId) {
        return collegeService.getById(collegeId)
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
