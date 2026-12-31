package com.b17.platform.controller;

import com.b17.platform.service.OtpService;
import com.b17.platform.service.TurnstileService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/otp")
public class OtpController {

    private final OtpService otpService;
    private final TurnstileService turnstileService;

    public OtpController(OtpService otpService, TurnstileService turnstileService) {
        this.otpService = otpService;
        this.turnstileService = turnstileService;
    }

    @PostMapping("/send")
    public ResponseEntity<?> sendOtp(
            @RequestBody Map<String, String> body,
            @RequestHeader(value = "X-Turnstile-Token", required = false) String turnstileToken) {

        if (!turnstileService.verifyToken(turnstileToken)) {
            return ResponseEntity.badRequest().body(Map.of("error", "Captcha verification failed. Please retry."));
        }

        try {
            otpService.sendOtp(body.get("email"));
            return ResponseEntity.ok(Map.of("sent", true, "message", "OTP sent to your email."));
        } catch (IllegalArgumentException | IllegalStateException ex) {
            return ResponseEntity.badRequest().body(Map.of("error", ex.getMessage()));
        }
    }

    @PostMapping("/verify")
    public ResponseEntity<?> verifyOtp(@RequestBody Map<String, String> body) {
        try {
            boolean ok = otpService.verifyOtp(body.get("email"), body.get("otp"));
            if (!ok) {
                return ResponseEntity.badRequest().body(Map.of("verified", false, "error", "Invalid or expired OTP."));
            }
            return ResponseEntity.ok(Map.of("verified", true, "message", "Email verified successfully."));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(Map.of("verified", false, "error", ex.getMessage()));
        }
    }
}
