package com.b17.platform.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.security.SecureRandom;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class OtpService {

    private static final long OTP_TTL_MS = 5 * 60 * 1000L;          // 5 minutes valid
    private static final long RESEND_COOLDOWN_MS = 45 * 1000L;       // 45 seconds cooldown
    private static final int MAX_ATTEMPTS = 5;

    private final SecureRandom random = new SecureRandom();
    private final RestClient restClient = RestClient.create();
    private final ConcurrentHashMap<String, OtpEntry> otpStore = new ConcurrentHashMap<>();

    @Value("${b17.brevo.api-key:}")
    private String apiKey;

    @Value("${b17.brevo.sender-email:}")
    private String senderEmail;

    @Value("${b17.brevo.sender-name:B-17 Platform}")
    private String senderName;

    private record OtpEntry(String code, long expiresAt, long sentAt, int attempts) {}

    public void sendOtp(String rawEmail) {
        String email = normalizeEmail(rawEmail);
        long now = System.currentTimeMillis();

        OtpEntry existing = otpStore.get(email);
        if (existing != null && (now - existing.sentAt()) < RESEND_COOLDOWN_MS) {
            long waitSec = (RESEND_COOLDOWN_MS - (now - existing.sentAt())) / 1000 + 1;
            throw new IllegalStateException("Please wait " + waitSec + " seconds before requesting another OTP.");
        }

        if (apiKey == null || apiKey.isBlank() || senderEmail == null || senderEmail.isBlank()) {
            throw new IllegalStateException("Email service is not configured on the server.");
        }

        String otp = String.format("%06d", random.nextInt(1_000_000));
        otpStore.put(email, new OtpEntry(otp, now + OTP_TTL_MS, now, 0));

        String html = """
            <div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;background:#F8F7F4;border-radius:12px;border:1px solid #DCC8A3;">
              <h2 style="color:#1F3D2E;margin:0 0 8px;">B-17 Platform</h2>
              <p style="color:#333;font-size:14px;margin:0 0 16px;">Your email verification OTP is:</p>
              <div style="font-size:28px;font-weight:700;letter-spacing:6px;color:#1F3D2E;background:#ffffff;padding:14px 20px;border-radius:8px;text-align:center;border:1px solid #A2B5A0;">
                %s
              </div>
              <p style="color:#5A4A3A;font-size:12px;margin:16px 0 0;">
                This OTP is valid for <b>5 minutes</b>. If you didn't request this, you can safely ignore this email.
              </p>
            </div>
            """.formatted(otp);

        Map<String, Object> payload = Map.of(
                "sender", Map.of("name", senderName, "email", senderEmail),
                "to", List.of(Map.of("email", email)),
                "subject", "Your B-17 Verification OTP: " + otp,
                "htmlContent", html
        );

        try {
            restClient.post()
                    .uri("https://api.brevo.com/v3/smtp/email")
                    .header("api-key", apiKey)
                    .accept(MediaType.APPLICATION_JSON)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(payload)
                    .retrieve()
                    .toBodilessEntity();
        } catch (Exception ex) {
            otpStore.remove(email);
            throw new IllegalStateException("Failed to send OTP email. Please check email address and try again.");
        }
    }

    public boolean verifyOtp(String rawEmail, String submittedOtp) {
        String email = normalizeEmail(rawEmail);
        if (submittedOtp == null || submittedOtp.isBlank()) {
            return false;
        }

        OtpEntry entry = otpStore.get(email);
        if (entry == null) {
            return false;
        }

        long now = System.currentTimeMillis();
        if (now > entry.expiresAt()) {
            otpStore.remove(email);
            return false;
        }

        if (entry.attempts() >= MAX_ATTEMPTS) {
            otpStore.remove(email);
            return false;
        }

        if (entry.code().equals(submittedOtp.trim())) {
            otpStore.remove(email);
            return true;
        }

        otpStore.put(email, new OtpEntry(entry.code(), entry.expiresAt(), entry.sentAt(), entry.attempts() + 1));
        return false;
    }

    private String normalizeEmail(String rawEmail) {
        if (rawEmail == null || rawEmail.isBlank()) {
            throw new IllegalArgumentException("Email is required.");
        }
        String email = rawEmail.trim().toLowerCase();
        if (!email.contains("@") || !email.contains(".")) {
            throw new IllegalArgumentException("Please enter a valid email address.");
        }
        return email;
    }
}
