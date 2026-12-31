<div align="center">

# B-17 Platform

**Student & Campus Services — *"Your Trust, Our Dedication"***

Built by **Boys 17** · Assisted academic form filing & Helping Hand platform for students, schools, and colleges.

<p align="center">
  <a href="https://b17-platform-xi.vercel.app"><img src="https://img.shields.io/badge/Live%20App-Vercel-1F3D2E?style=for-the-badge&logo=vercel&logoColor=white" alt="Live App" /></a>
  <a href="https://b17-backend.onrender.com/api/health"><img src="https://img.shields.io/badge/API-Render%20Docker-4C6A73?style=for-the-badge&logo=render&logoColor=white" alt="Backend API" /></a>
  <a href="https://openjdk.org/"><img src="https://img.shields.io/badge/Java-21-6B7F4E?style=for-the-badge&logo=openjdk&logoColor=white" alt="Java 21" /></a>
  <a href="https://spring.io/projects/spring-boot"><img src="https://img.shields.io/badge/Spring%20Boot-3.4.5-6B7F4E?style=for-the-badge&logo=springboot&logoColor=white" alt="Spring Boot" /></a>
  <a href="https://react.dev/"><img src="https://img.shields.io/badge/React-TypeScript%20+%20Vite-1F3D2E?style=for-the-badge&logo=react&logoColor=white" alt="React" /></a>
  <a href="https://neon.tech/"><img src="https://img.shields.io/badge/PostgreSQL-Neon-4C6A73?style=for-the-badge&logo=postgresql&logoColor=white" alt="Neon PostgreSQL" /></a>
</p>


</div>

---

## Overview

**B-17** simplifies admissions, exam forms, scholarships, and supporting document applications (Bank A/c, Income, Caste, and Domicile certificates) for individual students and partner schools/colleges — paired with a free **Helping Hand** hub for notes and previous years' exam papers.

- **Live Web App:** https://b17-platform-xi.vercel.app
- **Health Check:** https://b17-backend.onrender.com/api/health
- **Theme:** Forest & Sand (`#1F3D2E` · `#4C6A73` · `#6B7F4E` · `#DCC8A3` · `#A2B5A0` · `#F8F7F4`)

---

## System Architecture

```mermaid
flowchart LR
    U["Users (Students, Colleges, B-17 Team)"] --> V["Vercel (React + Vite + TypeScript)"]
    V -->|"HTTPS + JWT + Turnstile"| R["Render Docker (Spring Boot 3.4 · Java 21)"]
    R --> RL["RateLimitFilter (12 req/min/IP)"]
    RL --> SC["Spring Security + JWT"]
    SC --> N["Neon PostgreSQL 18.7"]
    SC --> B["Brevo HTTPS API (OTP & Status Emails)"]
    SC --> CF["Cloudflare Turnstile (Bot Verification)"]
    SC --> POI["Apache POI (.xlsx Backup Export)"]
    UM["UptimeRobot (14m ping)"] -.->|"GET /api/health"| R
```

---

## Core User Flow (Student Registration, OTP & Tracking)

```mermaid
sequenceDiagram
    participant S as Student
    participant FE as Vercel Frontend
    participant BE as Render Backend
    participant CF as Cloudflare Turnstile
    participant BR as Brevo Email API
    participant DB as Neon PostgreSQL

    S->>FE: Enter details, complete Turnstile & click Send OTP
    FE->>BE: POST /api/otp/send (X-Turnstile-Token)
    BE->>CF: Verify token
    CF-->>BE: Valid
    BE->>BR: Send 6-digit OTP (5m TTL)
    BR-->>S: OTP delivered via email
    S->>FE: Enter OTP & click Verify
    FE->>BE: POST /api/otp/verify
    BE-->>FE: Verified
    S->>FE: Complete captcha & click Create Account
    FE->>BE: POST /api/students/register
    BE->>DB: Save BCrypt-hashed student
    BE-->>FE: JWT + StudentResponse DTO
    S->>FE: Submit application
    FE->>BE: POST /api/students/applications
    BE->>DB: Generate & save trackingCode (B17-XXXXXXXX)
    BE->>BR: Send confirmation email with Tracking Code
```

---

## B-17 Team Admin Workflow

```mermaid
flowchart TD
    A["Open Team Admin Desk"] --> B["Enter Member Name + Admin Key (X-Admin-Key)"]
    B --> C["GET /api/admin/overview"]
    C --> D["View Student Applications & College Batches"]
    D --> E["Update Status + Ref / Reg No. + Team Member Name"]
    E --> F["PUT /api/admin/applications/:id/status"]
    F --> G["Save to Neon DB (handledBy audit field)"]
    F --> H["Brevo sends Status Update email to student"]
    D --> I["Download 2-sheet Excel (.xlsx) Backup"]
```

---

## Key Features

- **Public Services & Helping Hand:** Click any service to inspect its Required Documents drawer without logging in; free Notes & Previous Years' Exam Papers hub.
- **Student Portal:** Email OTP-verified signup, application submission with Doc Readiness Check, unique tracking codes (`B17-...`), and automatic confirmation & status update emails.
- **School / College Bulk Portal:** Submit bulk student batches with session, course, and total student count tracking.
- **B-17 Team Admin Desk:** Key-protected management dashboard showing live KPIs, full application/batch tables, **Team Member Name (`handledBy`) + Ref / Reg No. + Status** updates, and 1-click `.xlsx` backup export.
- **Forgot Password Flow:** OTP-verified password reset modal for both Student and College accounts.

---

## Security & Engineering Highlights

| Layer | Implementation |
| --- | --- |
| Authentication | BCrypt password hashing + stateless JWT (`jjwt 0.12.6`) |
| API Contracts | Java 21 `record` DTOs (`StudentResponse`, `CollegeResponse`) — password hashes never serialized |
| Access Control | Status updates strictly isolated to key-protected `/api/admin/**` (`X-Admin-Key`) |
| Bot & Abuse Protection | Cloudflare Turnstile (`siteverify`) + in-memory per-IP rate limiting (`RateLimitFilter`, HTTP `429`) |
| Email Security | Brevo HTTPS REST API (zero SMTP port issues on Render Free tier) |
| Error Hardening | Global `@RestControllerAdvice` (`GlobalExceptionHandler`) + suppressed stack traces |
| Frontend Security | Vercel SPA rewrites + security headers (`vercel.json`: `nosniff`, `DENY`, `strict-origin-when-cross-origin`) |
| Reliability | `GET /api/health` endpoint for zero-cost UptimeRobot keep-alive monitoring |

> **Why no Redis in Phase 1?** Running on a single `$0` Render instance (`512 MB RAM`), in-memory `ConcurrentHashMap` stores for OTPs and rate limiting keep latency minimal with zero extra infrastructure overhead. Redis can be introduced when scaling to multiple backend instances.

---

## Project Structure

```text
B17-Platform/
├── backend/
│   ├── Dockerfile
│   ├── pom.xml
│   └── src/main/java/com/b17/platform/
│       ├── controller/   # Admin, AuthPassword, College, Export, Health, Otp, Service, Student
│       ├── dto/          # Java 21 record DTOs (StudentResponse, CollegeResponse)
│       ├── entity/       # College, CollegeBatch, ServiceItem, Student, StudentApplication
│       ├── exception/    # GlobalExceptionHandler
│       ├── repository/   # Spring Data JPA repositories
│       ├── security/     # JwtService, JwtAuthenticationFilter, RateLimitFilter, SecurityConfig
│       └── service/      # College, Email, Export, Otp, ServiceCatalog, Student, Turnstile
└── frontend/
    ├── vercel.json
    └── src/
        ├── App.tsx                 # Public landing, Auth, Student & College portals
        ├── AdminPanel.tsx          # B-17 Team Admin Desk
        ├── ForgotPasswordModal.tsx # OTP-verified password reset
        ├── TurnstileWidget.tsx     # Cloudflare Turnstile wrapper
        └── api.ts                  # Typed API client + JWT storage
```

---

## Environment Variables

| Scope | Variables |
| --- | --- |
| **Backend (`Render` / IntelliJ)** | `NEON_DB_URL`, `NEON_DB_USERNAME`, `NEON_DB_PASSWORD`, `EXPORT_SECRET`, `TURNSTILE_SECRET`, `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`, `ALLOWED_ORIGINS` |
| **Frontend (`Vercel` / `.env`)** | `VITE_API_BASE`, `VITE_TURNSTILE_SITE_KEY` |

---

## Local Development

```bash
# Backend (JDK 21 required; add -Djava.net.preferIPv6Addresses=true on IPv6 networks for Neon)
cd backend
./mvnw spring-boot:run

# Frontend
cd frontend
npm install
npm run dev
```

---

## Roadmap

- **Phase 1 (Live):** Assisted academic forms, supporting docs, Helping Hand hub, Email OTP, Team Admin Desk, `.xlsx` backups.
- **Phase 2 (Planned):** Custom campus apparel (tracksuits, hoodies, sweatshirts with partner institution logos) + downloadable Notes & PYQ PDF library.

---

<div align="center">

**Trusted Partners:** IPS (Gangoh) · MSU (Saharanpur) · RKM Inter College (Gangoh) · NSR (Gangoh)

*Made with dedication by **Boys 17***

</div>
