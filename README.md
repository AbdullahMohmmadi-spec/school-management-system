# School Management System

A modular multi-school management platform for schools in Afghanistan. The system is designed for web, Android, and iOS, with support for Pashto, Dari, and English.

## Project Structure

```text
SCHOOL-MANAGEMENT-SYSTEM/
├── frontend/
├── backend/
├── mobile/
├── docs/
├── infrastructure/
├── .env.example
├── .gitignore
└── README.md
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
- Notifications and reports

## Technology Stack

- Frontend: Next.js
- Backend: NestJS
- Database: PostgreSQL
- ORM: Prisma
- Mobile: React Native
- API: REST API

## Core Rules

1. Each school has an independent account and isolated data.
2. Access is controlled by role, school, permission, and subscription plan.
3. Financial data is accessible only to authorized staff.
4. Important grade and financial changes must keep an audit history.
5. Secrets, passwords, tokens, and private keys must never be committed to Git.

## Development

Keep frontend, backend, mobile, and infrastructure responsibilities separate. Document important architecture changes and never store production secrets in the repository.