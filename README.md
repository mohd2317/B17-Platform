<p align="center"> <img src="https://img.shields.io/badge/B--17-Platform%20V3-1F3D2E?style=for-the-badge" alt="B-17 Platform V3" /> <img src="https://img.shields.io/badge/Java%2021-Spring%20Boot%203.4.5-6B7F4E?style=for-the-badge&logo=springboot&logoColor=white" alt="Spring Boot" /> <img src="https://img.shields.io/badge/React-Vite%20%2B%20TypeScript-4C6A73?style=for-the-badge&logo=react&logoColor=white" alt="React + Vite" /> <img src="https://img.shields.io/badge/PostgreSQL-Neon%20Serverless-336791?style=for-the-badge&logo=postgresql&logoColor=white" alt="Neon PostgreSQL" /> <img src="https://img.shields.io/badge/Hosting-%240%2Fmonth%20Free%20Tier-DCC8A3?style=for-the-badge" alt="Zero Budget" /> </p>

<h1 align="center">B-17 Platform (Student &amp; Campus Services)</h1> <p align="center"> <strong>&ldquo;Your Trust, Our Dedication&rdquo;</strong><br /> Assisted academic &amp; certificate form filing for students, schools, and colleges — built on a <strong>strictly \$0/month</strong> production stack. </p>

<p align="center"> <a href="https://b17-platform-xi.vercel.app"><img src="https://img.shields.io/badge/Live%20Frontend-Vercel-1F3D2E?style=flat-square&logo=vercel&logoColor=white" alt="Live Frontend" /></a> <a href="https://b17-backend.onrender.com/api/health"><img src="https://img.shields.io/badge/Health%20Check-Render%20API-4C6A73?style=flat-square&logo=render&logoColor=white" alt="Health Check" /></a> <a href="https://github.com/mohd2317/B17-Platform"><img src="https://img.shields.io/badge/Source%20Code-GitHub-181717?style=flat-square&logo=github&logoColor=white" alt="GitHub" /></a> </p>

---

## What Changed in V3 (Latest Production Release)

* **Student Multi-Select Form Requests:** Pick multiple services in a single submission (e.g., *Income + Caste + Domicile + Scholarship*); the platform creates separate tracked applications with unique `B17-...` codes.
* **Self-Apply vs. Assisted Filing:** Every service's Required Documents modal offers **`Apply Yourself ↗`** (official government/university portal + guidance) alongside **`Apply via B-17`**.
* **Official Status Links & Bank SMS Guidance:** Student dashboard cards, WhatsApp updates, and Brevo status emails automatically attach **e-District UP** / **UP Scholarship** status-check links (or Bank Account SMS confirmation notice).
* **Zero-Cost WhatsApp Operations (`AdminPanel`):** Team members unlock the desk with their name and use 1-click **`Accept & WA`** (pre-filled required documents request via `wa.me`) and **`Send Ref`** (status, reference number, and official portal link) with **\$0 WhatsApp API cost**.
* **College Bulk Excel → Database Portal:** Admins upload department-wise `.xlsx` sheets (`Department | Student Name | Father Name | Reference No | Status`) parsed via **Apache POI** directly into Neon PostgreSQL (`college_batch_records`). Colleges view a **searchable, department-filtered table** and **download `.xlsx` reports** anytime — with zero notifications sent to individual students.
* **Helping Hand Communities (Jobs & Opportunities):** Separate **Boys** and **Girls** WhatsApp Channel/Group cards (Link + QR Code ready) dedicated to fresher vacancies, internships, and career updates.
* **UX Polish & Trusted Partners Marquee:** Click-outside + `Esc` auto-closing opaque navbar dropdowns, clean logged-in dashboard header, and a pause-on-hover infinite marquee of **7 partner institutions** (`MSU`, `IPS`, `RKM`, `KIEM`, `RMIET`, `WCMT`, `AKIC`).

---

## System Architecture

```mermaid
flowchart LR
  Student["Student / College Browser"] --> Vercel["Vercel Frontend\n(React + Vite + TS)"]
  Vercel -->|"REST + JWT / Turnstile"| Render["Render Backend (Docker)\nSpring Boot 3.4.5 · Java 21"]
  Render --> Neon[("Neon Serverless\nPostgreSQL")]
  Render --> Brevo["Brevo HTTPS API\n(OTP + Status Emails)"]
  Render --> CF["Cloudflare Turnstile\n(Bot Protection)"]
  Uptime["UptimeRobot\n(Every 5 min)"] -->|"GET /api/health"| Render
  Admin["B-17 Team Admin Desk"] -->|"X-Admin-Key + .xlsx Upload"| Render
  Admin -->|"1-Click wa.me"| WA["WhatsApp\n(Zero API Cost)"]
```

---

## Bulk College & Department Workflow

```mermaid
sequenceDiagram
  participant C as College / School
  participant B17 as B-17 Team
  participant API as Spring Boot + Apache POI
  participant DB as Neon PostgreSQL

  C->>API: Submit bulk batch request (offline docs handoff)
  Note over C,DB: Zero SMS / Email sent to individual students
  B17->>API: Upload department-wise .xlsx via Admin Panel (X-Admin-Key)
  API->>DB: Replace & store rows in college_batch_records
  C->>API: View searchable department table (JWT protected)
  C->>API: Download latest .xlsx report (1-click)
```

---

## Security & Reliability Controls

| Layer | Implementation |
| --- | --- |
| Authentication | Spring Security + BCrypt + JWT (`jjwt 0.12.6`) |
| Email Verification | 6-digit `SecureRandom` OTP via Brevo HTTPS API (5-min TTL, 45s cooldown, max 5 attempts) |
| Bot Protection | Cloudflare Turnstile server-side verification (`X-Turnstile-Token`) |
| Rate Limiting | In-memory per-IP filter (12 req/min → HTTP `429`) on sensitive POST endpoints |
| Admin Isolation | `X-Admin-Key` header reusing `EXPORT_SECRET`; duplicate student status PATCH route removed |
| Data Integrity | Java 21 `record` DTOs (`StudentResponse`, `CollegeResponse`), global `@RestControllerAdvice`, stack traces suppressed |
| Uptime Monitoring | `/api/health` monitored every 5 minutes via UptimeRobot (keeps free Render instance awake) |
| Hosting Headers | `vercel.json` SPA rewrites + security headers |

---

## Key Engineering Decisions (\$0 Budget)

1. **Brevo HTTPS API over SMTP:** Render free tier blocks outbound SMTP ports; calling `https://api.brevo.com/v3/smtp/email` via Spring `RestClient` works reliably with **zero extra Maven dependencies** (`300 emails/day` free).
2. **In-Memory `ConcurrentHashMap` over Redis (Phase 1):** On a single `512 MB RAM` Render instance, `ConcurrentHashMap` for OTPs and rate limiting is zero-cost and fastest. Redis is intentionally deferred until horizontal scaling.
3. **Zero-Cost WhatsApp (`wa.me`):** Pre-filled deep links give team members 1-click document requests and ref-number delivery without paying for WhatsApp Business API templates.
4. **Hybrid Bulk Storage (PostgreSQL + Excel):** Apache POI parses uploaded `.xlsx` sheets into `college_batch_records` for live search/filtering while preserving 1-click `.xlsx` export for college offices.

---

## Project Structure

```text
B17-Platform/
├── backend/
│   ├── Dockerfile
│   ├── pom.xml
│   └── src/main/java/com/b17/platform/
│       ├── controller/     # AdminController, AuthPasswordController, CollegeBatchExcelController, HealthController, OtpController, ...
│       ├── dto/            # StudentResponse, CollegeResponse (Java 21 records)
│       ├── entity/         # Student, StudentApplication, College, CollegeBatch, CollegeBatchRecord
│       ├── exception/      # GlobalExceptionHandler
│       ├── repository/     # Spring Data JPA repositories
│       ├── security/       # SecurityConfig, RateLimitFilter, JWT helpers
│       └── service/        # StudentService, CollegeService, OtpService, EmailService, TurnstileService
└── frontend/
    ├── vercel.json
    ├── public/
    │   ├── partners/       # Optional logo PNGs: msu.png, ips.png, rkm.png, kiem.png, rmiet.png, wcmt.png, akic.png
    │   └── community/      # Optional QR PNGs: boys-qr.png, girls-qr.png
    └── src/
        ├── App.tsx                     # Landing, Auth, Student/College Dashboards, Partner Marquee, WhatsApp Modals
        ├── AdminPanel.tsx              # Team Desk, Accept & WA, Send Ref, .xlsx Upload & Backup Export
        ├── CollegeRecordsSection.tsx   # Searchable department table + 1-click .xlsx download
        ├── ForgotPasswordModal.tsx     # Email OTP password reset
        ├── TurnstileWidget.tsx         # Cloudflare Turnstile wrapper
        └── api.ts                      # Typed REST API client
```

---

## Environment Variables

**Backend (Render):**

* `NEON_DB_URL`, `NEON_DB_USERNAME`, `NEON_DB_PASSWORD`
* `JWT_SECRET`, `EXPORT_SECRET` *(also used as `X-Admin-Key`)*
* `TURNSTILE_SECRET_KEY`
* `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`

**Frontend (Vercel):**

* `VITE_API_BASE` → `https://b17-backend.onrender.com/api`
* `VITE_TURNSTILE_SITE_KEY`

---

## Roadmap

* \[x\] **V1:** Student & College portals, JWT Auth, Turnstile, Excel backup export
* \[x\] **V2:** Brevo OTP, Admin Desk, Forgot Password, Rate Limiter, DTOs, Health Check + UptimeRobot
* \[x\] **V3:** Multi-select services, `Apply Yourself ↗`, 7-partner marquee, Boys/Girls WhatsApp communities, `Accept & WA` / `Send Ref`, College Bulk `.xlsx` → DB Portal
* \[ \] **Assets:** Add real PNG partner logos (`public/partners/`) & WhatsApp Channel links + QRs (`public/community/`)
* \[ \] **Phase 2:** Partner-branded campus apparel module (tracksuits, hoodies, sweatshirts) & Redis on horizontal scale

---

<p align="center">Built by <strong>Mohd Bilal</strong> &amp; <strong>Boys 17</strong> · <a href="https://mohd2317.github.io/mohd-bilal-portfolio/">Portfolio</a> · <a href="https://www.linkedin.com/in/mohd-bilal-149319325/">LinkedIn</a></p>
