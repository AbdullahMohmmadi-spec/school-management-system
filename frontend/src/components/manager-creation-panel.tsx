'use client';

import { FormEvent, useState } from 'react';
import { apiRequest } from '@/lib/api-client';

type Props = { school: { id: string; name: string } };
const labels = { title: 'د ښوونځي مدیر جوړول', description: 'د مدیر حساب جوړ کړئ. پاسورډ باید لږ تر لږه ۱۲ توري وي.', username: 'کارن نوم', password: 'پاسورډ', email: 'ایمیل', phone: 'د اړیکې شمېره', optional: 'اختیاري', submit: 'مدیر جوړول', saving: 'ثبتېږي...', error: 'مدیر ثبت نه شو.', success: 'مدیر په بریالیتوب جوړ شو.' };

export function ManagerCreationPanel({ school }: Props) {
  const [form, setForm] = useState({ username: '', password: '', email: '', phone: '' });
  const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const update = (field: keyof typeof form, value: string) => setForm((current) => ({ ...current, [field]: value }));
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setStatus(null);
    try {
      const response = await apiRequest(`/management/schools/${school.id}/managers`, { method: 'POST', body: JSON.stringify({ ...form, email: form.email || undefined, phone: form.phone || undefined }) });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(Array.isArray(data?.message) ? data.message.join(' ') : data?.message || labels.error);
      setForm({ username: '', password: '', email: '', phone: '' }); setStatus({ type: 'success', text: `${school.name}: ${labels.success}` });
    } catch (error) { setStatus({ type: 'error', text: error instanceof Error ? error.message : labels.error }); }
    finally { setSaving(false); }
  }
  return <section className="dashboard-panel manager-panel" aria-labelledby="manager-form-title"><div className="panel-heading"><div><p className="eyebrow">MANAGER ACCOUNT</p><h2 id="manager-form-title">{labels.title}</h2></div><span className="panel-icon" aria-hidden="true">♙</span></div><p className="panel-description">{school.name} — {labels.description}</p><form className="school-form" onSubmit={submit}><div className="school-form-grid"><label><span>{labels.username} *</span><input required value={form.username} placeholder="manager-username" onChange={(event) => update('username', event.target.value)} /></label><label><span>{labels.password} *</span><input required minLength={12} type="password" value={form.password} placeholder="12+ characters" onChange={(event) => update('password', event.target.value)} /></label><label><span>{labels.email}</span><input type="email" value={form.email} placeholder="manager@school.local" onChange={(event) => update('email', event.target.value)} /></label><label><span>{labels.phone}</span><input value={form.phone} placeholder={labels.optional} onChange={(event) => update('phone', event.target.value)} /></label></div>{status && <p className={`panel-status ${status.type}`} role="status">{status.text}</p>}<button className="submit-button school-submit" type="submit" disabled={saving}><span>{saving ? labels.saving : labels.submit}</span><b>↗</b></button></form></section>;
}
