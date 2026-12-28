package com.b17.platform.controller;

import com.b17.platform.entity.College;
import com.b17.platform.entity.CollegeBatch;
import com.b17.platform.service.CollegeService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/colleges")
@CrossOrigin(origins = "*")
public class CollegeController {

    private final CollegeService collegeService;

    public CollegeController(CollegeService collegeService) {
        this.collegeService = collegeService;
    }

    @PostMapping("/register")
    public College register(@RequestBody College college) {
        return collegeService.register(college);
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> req) {
        return collegeService.login(req.get("email"), req.get("password"))
                .<ResponseEntity<?>>map(ResponseEntity::ok)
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
