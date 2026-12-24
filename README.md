# School Management System

A modular multi-school management platform for schools in Afghanistan. The system is designed for web, Android, and iOS, with support for Pashto, Dari, and English.

## Project Structure

```text
SCHOOL-MANAGEMENT-SYSTEM/
├── frontend/          # Web application and role-based dashboards
├── backend/           # REST API, authentication, authorization, and business logic
├── mobile/            # Android and iOS application
├── docs/              # Requirements, architecture, security, and project roadmap
├── infrastructure/    # Deployment, Docker, Nginx, backups, and monitoring
├── .env.example       # Example environment variables
├── .gitignore         # Ignored files and folders
├── AGENTS.md          # Project development rules
└── README.md         # This document
```

## Main Modules

- Super administrator and multi-school management
- School accounts, subscription plans, and module permissions
- School managers, teachers, students, parents, and staff
- Classes, subjects, academic years, and calendars
- Student, teacher, and staff attendance
- Homework, exams, grades, approvals, and grade history
- Fees, discounts, expenses, income, payroll, and receipts
- Library and transportation management
- Notifications through SMS, WhatsApp, push notifications, and in-app messages
- Reports, printing, PDF generation, and permission-based exports

## Recommended Technology Stack

- Frontend: React / Next.js
- Backend: NestJS
- Database: PostgreSQL
- ORM: Prisma
- Mobile: React Native
- API: REST API

## Core Rules

1. Each school has an independent account and isolated data.
2. Access is controlled by role, school, permission, and subscription plan.
3. Financial data is accessible only to authorized financial staff.
4. A student's permanent base number must never change or be duplicated.
5. Disabling a school, class, user, or record must never delete its data.
6. Important grade and financial changes must keep an audit history.
7. Corrections and reversals must be used instead of deleting financial transactions.
8. Secrets, passwords, tokens, and private keys must never be committed to Git.

## Current Status

The repository currently contains the organized project structure, core documentation, requirements, and infrastructure placeholders. Application features will be implemented module by module according to the documentation in `docs/`.

## Documentation

- `docs/requirements.md` — complete product requirements
- `docs/architecture.md` — system architecture and data protection rules
- `docs/security.md` — security requirements
- `docs/api.md` — API documentation guidelines
- `docs/setup.md` — setup instructions
- `docs/roadmap.md` — planned development phases

## Development Principles

- Keep frontend, backend, mobile, and infrastructure responsibilities separate.
- Use small, focused modules with clear names.
- Document important architecture changes.
- Never store real user data or production secrets in the repository.
