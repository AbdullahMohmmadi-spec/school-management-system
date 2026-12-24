# School Management System - Complete Implementation Plan

## 1. Working method

Every development task will be explained before it is started:

- **Why:** the reason the task is needed.
- **Benefit:** what it improves for the school, users, or future maintenance.
- **Risks and problems:** what can go wrong and how it will be controlled.
- **Time estimate:** the expected focused development time, excluding long pauses or external approvals.
- **Verification:** the test that proves the task works.

Each completed feature must be tested before the next dependent feature begins. Database changes must use migrations, and business data must never be hard-deleted.

## 2. Overall time estimate

For one developer working consistently with daily testing:

- **Foundation and secure MVP:** approximately 6-10 weeks.
- **Full web system from the requirements:** approximately 4-6 months.
- **Mobile applications, production deployment, backup testing, and hardening:** approximately 1-2 additional months.

The exact time depends on the number of daily working hours, changes to requirements, SMS/WhatsApp provider approval, hosting, and acceptance testing by real school users.

## 3. Technology and architecture

- **Web frontend:** Next.js, React, TypeScript, responsive UI, and RTL support.
- **Backend:** NestJS, TypeScript, REST API, validation, authorization, and audit logging.
- **Database:** PostgreSQL with Prisma migrations.
- **Mobile:** React Native using the same secure REST API.
- **Languages:** Pashto, Dari, and English from the beginning.
- **Deployment:** Docker-ready services, environment-based secrets, backups, monitoring, and HTTPS.

## 4. Phased roadmap

### Phase 0 - Foundation and project rules

**Estimated time:** 2-4 days.

**Work:**

- Keep frontend, backend, mobile, documentation, and infrastructure separated.
- Configure environment files and secret handling.
- Configure PostgreSQL, Prisma, migrations, and development seed data.
- Add TypeScript, formatting, linting, common errors, logging, and validation.
- Establish Pashto, Dari, English, RTL, and date/number formatting foundations.

**Why:** A stable foundation prevents duplicated code and confusing changes later.

**Benefits:** Faster development, easier debugging, consistent code, and safer collaboration.

**Risks:** Incorrect configuration can block all later work. We control this with health checks and a documented setup process.

**Verification:** The project installs, the API starts, the database connects, migrations run, and all three languages render a test page.

### Phase 1 - Authentication, schools, and permissions

**Estimated time:** 1-2 weeks.

**Work:**

- Super administrator account and dashboard.
- School creation, activation, disabling, and subscription plans.
- Users, roles, permissions, sessions, password reset, OTP, and login history.
- Tenant isolation so one school cannot read another school's records.
- Permission matrix for every required role.
- Soft-disable rules instead of hard deletion.

**Why:** Security and school separation are required before any sensitive feature is built.

**Benefits:** Protects student, finance, grade, and staff data and gives each role only the access it needs.

**Risks:** Permission mistakes can expose data. We control this with backend authorization tests for every role and school.

**Verification:** Login, logout, refresh session, password reset, role checks, and cross-school access tests pass.

### Phase 2 - School and academic foundation

**Estimated time:** 1-2 weeks.

**Work:**

- School profile, logo, colors, address, contacts, and settings.
- Academic years, calendars, holidays, and school rules.
- Classes, sections, subjects, teacher assignments, and timetable.
- Permanent global student base number and school-specific internal ID.
- Student transfer workflow with approval and preserved history.

**Why:** All academic, attendance, fee, and report features depend on these records.

**Benefits:** Creates a reliable structure for multiple schools and prevents student identity problems during transfers.

**Risks:** Poor relationships between classes, subjects, and academic years cause incorrect reports. We control this with database constraints and relationship tests.

**Verification:** Create a school, academic year, class, subject, assignment, student, and approved transfer successfully.

### Phase 3 - People and daily school operations

**Estimated time:** 2-3 weeks.

**Work:**

- Student registration, Excel import, parent linking, and education history.
- Teacher and non-login staff records.
- Parent accounts with multiple children.
- Student, teacher, and staff attendance.
- Homework, submissions, reminders, and discipline history.

**Why:** These are the daily operations used by schools most frequently.

**Benefits:** Reduces paper work, improves attendance visibility, and gives parents and teachers useful daily information.

**Risks:** Import errors and duplicate people can damage records. We control this with validation, preview-before-import, unique identifiers, and audit logs.

**Verification:** Register people, import sample data, record attendance, submit homework, and view permitted parent/teacher screens.

### Phase 4 - Exams, grades, and academic results

**Estimated time:** 2-3 weeks.

**Work:**

- Exam types, marks, approvals, grade history, and correction history.
- Mid-year and annual grading rules.
- Second-exam workflow.
- Promotion, conditional promotion, and class repetition.
- Parent visibility only after result approval.

**Why:** Grades are sensitive official records and require controlled approval.

**Benefits:** Prevents unauthorized changes, gives consistent results, and supports official report cards.

**Risks:** A grading formula may differ by school or grade. We control this with configurable rules and sample calculations approved before release.

**Verification:** Enter marks, calculate results, approve them, correct one result with an audit trail, and generate a sample report.

### Phase 5 - Finance and payroll

**Estimated time:** 2-3 weeks.

**Work:**

- Fee structures, discounts, free education, charges, balances, payments, and receipts.
- Income, expenses, and financial reports.
- Teacher and staff payroll by days or teaching hours.
- Finance-only access, approval rules, and complete audit history.

**Why:** Financial data needs stricter controls than ordinary records.

**Benefits:** Clear balances, fewer calculation errors, traceable payments, and better management reports.

**Risks:** Money and payroll mistakes are high impact. We control this with decimal-safe calculations, immutable receipts, approval states, and finance tests.

**Verification:** Create a fee, apply a discount, record a payment, print a receipt, run a balance report, and calculate a sample payroll.

### Phase 6 - Library and transport

**Estimated time:** 1-2 weeks.

**Work:**

- Book catalogue, lending, return history, and overdue reports without fines unless later approved.
- Vehicles, drivers, routes, route students, and transport fees.

**Why:** These are separate operational modules with their own records and permissions.

**Benefits:** Centralizes resources and gives schools better tracking of books and transport users.

**Risks:** Availability and return data can become inconsistent. We control this with status rules and transaction history.

**Verification:** Add a book, lend and return it, assign a student to a route, and produce overdue/transport reports.

### Phase 7 - Notifications, reports, and exports

**Estimated time:** 2-3 weeks.

**Work:**

- In-app notifications first.
- SMS, WhatsApp, push, and email provider adapters after provider credentials are available.
- PDF, print, Excel, Word, and CSV exports according to permissions.
- Scheduled and event-driven notifications.

**Why:** Schools need to communicate and use their data outside the system.

**Benefits:** Faster parent communication and useful official documents.

**Risks:** External providers can fail or charge money. We use adapters, retries, delivery logs, and keep in-app notifications independent.

**Verification:** Send a test notification, retry a failed delivery, export a report, and confirm that unauthorized users cannot export restricted data.

### Phase 8 - Mobile applications and production readiness

**Estimated time:** 4-8 weeks after the web MVP.

**Work:**

- React Native Android and iOS clients using the same API.
- Secure device sessions and push notifications.
- Automated backups and restore testing.
- HTTPS, deployment, monitoring, rate limiting, security review, and performance testing.

**Why:** Mobile and production reliability should be built on a tested API, not before the core web workflows are stable.

**Benefits:** Reliable access on phones and safer operation in real schools.

**Risks:** Mobile stores, Apple builds, hosting, and external services introduce delays. We control this by keeping the API platform-independent and testing Android first.

**Verification:** Install a test build, log in, view permitted data, receive a push notification, restore a backup, and complete a security checklist.

## 5. First coding sequence

1. Create the backend application shell and configuration validation.
2. Add health check and database connection endpoints.
3. Add seed strategy for a development super administrator.
4. Build authentication and session handling.
5. Build schools, users, roles, permissions, and audit logs.
6. Add frontend login and the first protected dashboard.
7. Add automated tests for authentication and school isolation.

**First coding sprint estimate:** 3-5 working days.

## 6. Non-negotiable data and security rules

- No hard deletion of business data.
- Every school-owned record must have tenant context.
- Financial and grade changes must be auditable.
- Permanent student base numbers are globally unique and immutable.
- Backend authorization is mandatory; frontend hiding is not security.
- Passwords are stored only as secure hashes, never as plain text.
- Secrets stay in `.env` files and are never committed to Git or sent in chat.
- Database changes use Prisma migrations and are tested before release.

## 7. How progress will be reported

Before each task, the update will include:

1. The exact task.
2. Why it is needed.
3. Its benefits.
4. Its risks or limitations.
5. The estimated time.
6. The test used to verify it.

After each task, the result will state what was completed, what was tested, and what remains.
