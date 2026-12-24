# Security

- Passwordونه باید hash شي؛ plain text password منع دی.
- د هر endpoint لپاره authentication او authorization باید په backend کې enforce شي.
- secrets، tokens او private keys په Git کې نه ساتل کېږي.
- مهم login، مالي او نمرو فعالیتونه باید audit log ولري.
- د معلوماتو حذف منع دی؛ soft-disable، archival یا reversal وکاروئ.
