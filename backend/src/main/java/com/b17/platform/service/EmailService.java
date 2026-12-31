package com.b17.platform.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;

@Service
public class EmailService {

    private final RestClient restClient = RestClient.create();

    @Value("${b17.brevo.api-key:}")
    private String apiKey;

    @Value("${b17.brevo.sender-email:}")
    private String senderEmail;

    @Value("${b17.brevo.sender-name:B-17 Platform}")
    private String senderName;

    public void sendApplicationSubmitted(String toEmail, String studentName, String formName, String trackingCode) {
        if (!isConfigured() || toEmail == null || toEmail.isBlank()) return;

        String safeName = (studentName == null || studentName.isBlank()) ? "Student" : studentName;
        String safeForm = (formName == null || formName.isBlank()) ? "Application" : formName;
        String safeCode = (trackingCode == null || trackingCode.isBlank()) ? "Pending" : trackingCode;

        String html = """
            <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;padding:24px;background:#F8F7F4;border-radius:12px;border:1px solid #DCC8A3;">
              <h2 style="color:#1F3D2E;margin:0 0 8px;">B-17 Platform</h2>
              <p style="color:#333;font-size:14px;">Hi <b>%s</b>,</p>
              <p style="color:#333;font-size:14px;">Your request for <b>%s</b> has been received successfully.</p>
              <div style="background:#fff;border:1px solid #A2B5A0;border-radius:8px;padding:14px;text-align:center;margin:16px 0;">
                <span style="font-size:12px;color:#5A4A3A;display:block;">Your Tracking Code</span>
                <span style="font-size:22px;font-weight:700;color:#1F3D2E;letter-spacing:1px;">%s</span>
              </div>
              <p style="color:#5A4A3A;font-size:13px;">You can track your status anytime on the B-17 homepage using this code.</p>
              <p style="color:#6B7F4E;font-size:12px;margin-top:16px;">Your Trust, Our Dedication — Team B-17</p>
            </div>
            """.formatted(safeName, safeForm, safeCode);

        sendHtml(toEmail, "Application Received — " + safeCode + " | B-17", html);
    }

    public void sendStatusUpdated(
            String toEmail,
            String studentName,
            String formName,
            String trackingCode,
            String status,
            String registrationNumber) {
        if (!isConfigured() || toEmail == null || toEmail.isBlank()) return;

        String safeName = (studentName == null || studentName.isBlank()) ? "Student" : studentName;
        String safeForm = (formName == null || formName.isBlank()) ? "Application" : formName;
        String safeCode = (trackingCode == null || trackingCode.isBlank()) ? "" : trackingCode;
        String regLine = (registrationNumber != null && !registrationNumber.isBlank())
                ? "<p style=\"color:#1F3D2E;font-size:14px;\"><b>Ref / Registration Number:</b> " + registrationNumber + "</p>"
                : "";

        String lowerForm = safeForm.toLowerCase();
        String portalBlock = "";
        if (lowerForm.contains("income") || lowerForm.contains("caste") || lowerForm.contains("domicile")) {
            portalBlock = """
                <p style="margin-top:14px;">
                  <a href="https://edistrict.up.gov.in" style="display:inline-block;background:#4C6A73;color:#fff;text-decoration:none;padding:10px 16px;border-radius:8px;font-size:13px;font-weight:700;">
                    Check Status on e-District UP ↗
                  </a>
                </p>
                """;
        } else if (lowerForm.contains("scholarship")) {
            portalBlock = """
                <p style="margin-top:14px;">
                  <a href="https://scholarship.up.gov.in" style="display:inline-block;background:#4C6A73;color:#fff;text-decoration:none;padding:10px 16px;border-radius:8px;font-size:13px;font-weight:700;">
                    Check Status on UP Scholarship ↗
                  </a>
                </p>
                """;
        } else if (lowerForm.contains("bank")) {
            portalBlock = """
                <p style="background:#DCC8A3;color:#1F3D2E;padding:10px 12px;border-radius:8px;font-size:13px;margin-top:14px;">
                  Aapke registered mobile number par Bank Account No. ka SMS/message aa jayega.
                </p>
                """;
        }

        String html = """
            <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;padding:24px;background:#F8F7F4;border-radius:12px;border:1px solid #DCC8A3;">
              <h2 style="color:#1F3D2E;margin:0 0 8px;">B-17 Status Update</h2>
              <p style="color:#333;font-size:14px;">Hi <b>%s</b>,</p>
              <p style="color:#333;font-size:14px;">There is an update on your <b>%s</b> (%s):</p>
              <div style="background:#fff;border:1px solid #A2B5A0;border-radius:8px;padding:14px;text-align:center;margin:16px 0;">
                <span style="font-size:12px;color:#5A4A3A;display:block;">Current Status</span>
                <span style="font-size:20px;font-weight:700;color:#1F3D2E;">%s</span>
              </div>
              %s
              %s
              <p style="color:#6B7F4E;font-size:12px;margin-top:16px;">Your Trust, Our Dedication — Team B-17</p>
            </div>
            """.formatted(safeName, safeForm, safeCode, status, regLine, portalBlock);

        sendHtml(toEmail, "Status Update: " + status + " (" + safeCode + ") | B-17", html);
    }

    private boolean isConfigured() {
        return apiKey != null && !apiKey.isBlank() && senderEmail != null && !senderEmail.isBlank();
    }

    private void sendHtml(String toEmail, String subject, String html) {
        Map<String, Object> payload = Map.of(
                "sender", Map.of("name", senderName, "email", senderEmail),
                "to", List.of(Map.of("email", toEmail.trim().toLowerCase())),
                "subject", subject,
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
        } catch (Exception ignored) {
            // Never block database save if email delivery fails
        }
    }
}