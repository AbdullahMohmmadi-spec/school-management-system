# Architecture

سیستم به modular multi-tenant architecture ولري. هر request باید د ښوونځي context، کاروونکي رول او permission له مخې تصدیق شي.

- `frontend/` — Web UI او role-based dashboards
- `backend/` — REST API، authentication، authorization او business rules
- `mobile/` — Android او iOS client
- `docs/` — requirements او معماري پرېکړې
- `infrastructure/` — deployment، reverse proxy، backup او monitoring

Frontend د login screens، session state او route guards مسؤل دی. Backend د password hashing، OTP، sessions، roles، permissions او audit logs اصلي مسؤلیت لري.

د حذف پر ځای soft-disable، archival او reversal کارول کېږي. د مهمو بدلونونو لپاره immutable audit trail او اتومات backup ساتل کېږي.
