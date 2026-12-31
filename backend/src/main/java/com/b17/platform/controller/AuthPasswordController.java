package com.b17.platform.controller;

import com.b17.platform.service.CollegeService;
import com.b17.platform.service.OtpService;
import com.b17.platform.service.StudentService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthPasswordController {

    private final OtpService otpService;
    private final StudentService studentService;
    private final CollegeService collegeService;

    public AuthPasswordController(
            OtpService otpService,
            StudentService studentService,
            CollegeService collegeService) {
        this.otpService = otpService;
        this.studentService = studentService;
        this.collegeService = collegeService;
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody Map<String, String> body) {
        String role = body.getOrDefault("role", "student").trim().toLowerCase();
        String email = body.get("email");
        String otp = body.get("otp");
        String newPassword = body.get("newPassword");

        if (email == null || email.isBlank() || otp == null || otp.isBlank()
                || newPassword == null || newPassword.length() < 6) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Email, OTP, and password (min 6 chars) are required."));
        }

        boolean otpOk = otpService.verifyOtp(email, otp);
        if (!otpOk) {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid or expired OTP."));
        }

        boolean updated = "college".equals(role)
                ? collegeService.resetPassword(email, newPassword)
                : studentService.resetPassword(email, newPassword);

        if (!updated) {
            return ResponseEntity.badRequest().body(Map.of("error", "No account found with this email."));
        }

        return ResponseEntity.ok(Map.of("reset", true, "message", "Password updated! You can login now."));
    }
}
