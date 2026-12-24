'use client';

import { FormEvent, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { ThemeToggle } from '@/components/theme-toggle';
import { apiRequest } from '@/lib/api-client';
import { ManagerCreationPanel } from '@/components/manager-creation-panel';

const roleViews: Record<string, { apiRole: string; ps: string; en: string; capabilities: string[] }> = {
  'super-admin': { apiRole: 'SUPER_ADMIN', ps: 'سوپر اډمین', en: 'Super Admin', capabilities: ['ښوونځي جوړول', 'د پلانونو اداره', 'عمومي تنظیمات', 'امنیت'] },
  'school-manager': { apiRole: 'SCHOOL_MANAGER', ps: 'د ښوونځي مدیر', en: 'School Manager', capabilities: ['زده‌کوونکي', 'استادان', 'ټولګي او مضامین', 'کارکوونکي'] },
  admin: { apiRole: 'SCHOOL_MANAGER', ps: 'د ښوونځي مدیر', en: 'School Manager', capabilities: ['زده‌کوونکي', 'استادان', 'ټولګي او مضامین', 'کارکوونکي'] },
  'head-teacher': { apiRole: 'HEAD_TEACHER', ps: 'سرښوونکی', en: 'Head Teacher', capabilities: ['حاضري', 'د استادانو څارنه', 'نمرې', 'مهال‌وېش'] },
  'executive-manager': { apiRole: 'EXECUTIVE_MANAGER', ps: 'اجرائیه مدیر', en: 'Executive Manager', capabilities: ['کارکوونکي', 'اداري چارې', 'خبرتیاوې', 'ورځني فعالیتونه'] },
  'academic-manager': { apiRole: 'ACADEMIC_MANAGER', ps: 'تدریسي مدیر', en: 'Academic Manager', capabilities: ['د نمرو تأیید', 'حاضري', 'مهال‌وېش', 'نظم او انضباط'] },
  teacher: { apiRole: 'TEACHER', ps: 'استاد', en: 'Teacher', capabilities: ['ټاکل شوي ټولګي', 'کورنۍ دنده', 'نمرې', 'حاضري'] },
  student: { apiRole: 'STUDENT', ps: 'زده‌کوونکی', en: 'Student', capabilities: ['نمرې', 'حاضري', 'کورنۍ دنده', 'خبرتیاوې'] },
  parent: { apiRole: 'PARENT', ps: 'والدین', en: 'Parent', capabilities: ['د اولادونو معلومات', 'نمرې', 'حاضري', 'مالي خبرتیاوې'] },
  librarian: { apiRole: 'LIBRARIAN', ps: 'کتابتون مسؤول', en: 'Librarian', capabilities: ['کتابونه', 'سپارل او بېرته راوړل', 'تاریخچه', 'ناوخته کتابونه'] },
  'finance-officer': { apiRole: 'FINANCE_OFFICER', ps: 'مالي مسؤول', en: 'Finance Officer', capabilities: ['فیسونه', 'تخفیفونه او پاتې پیسې', 'رسیدونه', 'مالي راپورونه'] },
};

const ui = {
  menu: 'عمومي Dashboard', schools: 'ښوونځي', students: 'زده‌کوونکي', settings: 'تنظیمات', logout: 'وتل',
  welcome: 'ښه راغلاست،', subtitle: 'ستاسو د مسؤلیتونو لپاره چمتو Dashboard', formTitle: 'نوی ښوونځی ثبتول',
  formDescription: 'د ښوونځي بنسټیز معلومات ثبت کړئ.', schoolName: 'د ښوونځي نوم', schoolNamePlaceholder: 'لکه: د رڼا عالي لېسه',
  slug: 'د سیستم لنډ نوم', province: 'ولایت', district: 'ولسوالي', responsible: 'د مسؤول شخص نوم', phone: 'د اړیکې شمېره',
  optional: 'اختیاري', email: 'ایمیل', plan: 'د ګډون پلان', choosePlan: 'پلان وټاکئ (اختیاري)', address: 'بشپړ ادرس',
  addressPlaceholder: 'د ښوونځي بشپړ ادرس', submit: 'ښوونځی ثبتول', saving: 'ثبتېږي...', error: 'ښوونځی ثبت نه شو.',
};

type CurrentUser = { username?: string; roles?: string[] };
type SubscriptionPlan = { id: string; name: string; description?: string | null };
type SchoolSummary = { school: { id: string; name: string; slug: string; province?: string | null; district?: string | null; status: string; plan?: { name: string } | null }; counts: { students: number; teachers: number; classes: number } };
type SchoolForm = { name: string; slug: string; address: string; province: string; district: string; phone: string; email: string; responsibleName: string; planId: string };
const emptySchool: SchoolForm = { name: '', slug: '', address: '', province: '', district: '', phone: '', email: '', responsibleName: '', planId: '' };

function SchoolCreationForm({ onCreated }: { onCreated: (school: { id: string; name: string }) => void }) {
  const [form, setForm] = useState<SchoolForm>(emptySchool);
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [saving, setSaving] = useState(false);
  useEffect(() => { void apiRequest('/management/plans').then(async (response) => { if (response.ok) setPlans((await response.json()) as SubscriptionPlan[]); }); }, []);
  const update = (field: keyof SchoolForm, value: string) => setForm((current) => ({ ...current, [field]: value }));
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setStatus(null);
    try {
      const response = await apiRequest('/management/schools', { method: 'POST', body: JSON.stringify({ ...form, planId: form.planId || undefined }) });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(Array.isArray(data?.message) ? data.message.join(' ') : data?.message || ui.error);
      setForm(emptySchool); onCreated({ id: data.id, name: data.name }); setStatus({ type: 'success', text: `${data.name}: ثبت شو.` });
    } catch (error) { setStatus({ type: 'error', text: error instanceof Error ? error.message : ui.error }); }
    finally { setSaving(false); }
  }
  const fields: Array<[keyof SchoolForm, string, string, boolean]> = [
    ['name', ui.schoolName, ui.schoolNamePlaceholder, true], ['slug', ui.slug, 'rana-high-school', true],
    ['province', ui.province, 'لکه: کابل', false], ['district', ui.district, 'لکه: پنځمه ناحیه', false],
    ['responsibleName', ui.responsible, 'بشپړ نوم', false], ['phone', ui.phone, ui.optional, false], ['email', ui.email, ui.optional, false],
  ];
  return <section className="dashboard-panel" aria-labelledby="school-form-title">
    <div className="panel-heading"><div><p className="eyebrow">SCHOOL REGISTRATION</p><h2 id="school-form-title">{ui.formTitle}</h2></div><span className="panel-icon" aria-hidden="true">＋</span></div>
    <p className="panel-description">{ui.formDescription}</p>
    <form className="school-form" onSubmit={submit}><div className="school-form-grid">
      {fields.map(([key, label, placeholder, required]) => <label key={key}><span>{label}{required ? ' *' : ''}</span><input required={required} value={form[key]} placeholder={placeholder} onChange={(event) => update(key, event.target.value)} /></label>)}
      <label><span>{ui.plan}</span><select value={form.planId} onChange={(event) => update('planId', event.target.value)}><option value="">{ui.choosePlan}</option>{plans.map((plan) => <option key={plan.id} value={plan.id}>{plan.name}{plan.description ? ` — ${plan.description}` : ''}</option>)}</select></label>
      <label className="field-wide"><span>{ui.address}</span><textarea rows={2} value={form.address} placeholder={ui.addressPlaceholder} onChange={(event) => update('address', event.target.value)} /></label>
    </div>{status && <p className={`panel-status ${status.type}`} role="status">{status.text}</p>}<button className="submit-button school-submit" type="submit" disabled={saving}><span>{saving ? ui.saving : ui.submit}</span><b>↗</b></button></form>
  </section>;
}

function ManagerSchoolSummary({ summary, loading, error }: { summary: SchoolSummary | null; loading: boolean; error: string | null }) {
  if (loading) return <section className="school-summary dashboard-panel" aria-live="polite"><p className="panel-description">د ښوونځي معلومات لوډ کېږي...</p></section>;
  if (error) return <section className="school-summary dashboard-panel"><p className="panel-status error" role="alert">{error}</p></section>;
  if (!summary) return null;
  const cards = [['زده‌کوونکي', summary.counts.students], ['استادان', summary.counts.teachers], ['ټولګي', summary.counts.classes]];
  return <section className="school-summary dashboard-panel" aria-labelledby="school-summary-title"><div className="panel-heading"><div><p className="eyebrow">MY SCHOOL</p><h2 id="school-summary-title">{summary.school.name}</h2><p className="panel-description">{[summary.school.province, summary.school.district].filter(Boolean).join('، ') || 'د ښوونځي عمومي معلومات'}</p></div><span className="role-badge">{summary.school.plan?.name ?? 'بې پلان'}</span></div><div className="summary-cards">{cards.map(([label, value]) => <div className="summary-card" key={label}><span>{label}</span><strong>{value}</strong></div>)}</div></section>;
}

export default function RoleDashboardPage() {
  const params = useParams<{ role: string }>();
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [createdSchool, setCreatedSchool] = useState<{ id: string; name: string } | null>(null);
  const [schoolSummary, setSchoolSummary] = useState<SchoolSummary | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaryError, setSummaryError] = useState<string | null>(null);
  const view = params?.role ? roleViews[params.role] : undefined;
  useEffect(() => {
    const stored = sessionStorage.getItem('currentUser');
    const currentUser = stored ? (JSON.parse(stored) as CurrentUser) : null;
    if (!view || !currentUser?.roles?.includes(view.apiRole)) { window.location.assign('/login'); return; }
    setUser(currentUser);
    if (view.apiRole !== 'SCHOOL_MANAGER') return;
    setSummaryLoading(true); setSummaryError(null);
    void apiRequest('/management/my-school/summary').then(async (response) => {
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(Array.isArray(data?.message) ? data.message.join(' ') : data?.message || 'د ښوونځي معلومات ونه لوډ شول.');
      setSchoolSummary(data as SchoolSummary);
    }).catch((error) => setSummaryError(error instanceof Error ? error.message : 'د ښوونځي معلومات ونه لوډ شول.')).finally(() => setSummaryLoading(false));
  }, [view]);
  if (!view || !user) return <main className="dashboard-placeholder" dir="rtl" />;
  const isSuperAdmin = view.apiRole === 'SUPER_ADMIN';
  return <main className="dashboard-shell" dir="rtl"><header className="dashboard-header"><div><span className="brand-mark">S</span><span className="dashboard-brand">School Management</span></div><div className="dashboard-actions"><span className="dashboard-user">{user.username}</span><ThemeToggle language="ps" /></div></header><div className="dashboard-layout"><aside className="dashboard-sidebar"><p className="eyebrow">MAIN MENU</p><button className="side-link active">▦ <span>{ui.menu}</span></button><button className="side-link">＋ <span>{isSuperAdmin ? ui.schools : ui.students}</span></button><button className="side-link">⚙ <span>{ui.settings}</span></button><button className="side-link logout" onClick={() => { sessionStorage.clear(); window.location.assign('/login'); }}>↪ <span>{ui.logout}</span></button></aside><section className="dashboard-main"><div className="dashboard-welcome"><div><p className="eyebrow">SCHOOL MANAGEMENT SYSTEM</p><h1>{ui.welcome} {user.username}</h1><p>{view.ps} · {ui.subtitle}</p></div><span className="role-badge">{view.en}</span></div>{view.apiRole === 'SCHOOL_MANAGER' && <ManagerSchoolSummary summary={schoolSummary} loading={summaryLoading} error={summaryError} />}<div className="role-dashboard-grid">{view.capabilities.map((capability) => <div className="role-dashboard-item" key={capability}>{capability}</div>)}</div>{isSuperAdmin && <SchoolCreationForm onCreated={setCreatedSchool} />}{isSuperAdmin && createdSchool && <ManagerCreationPanel school={createdSchool} />}</section></div></main>;
}
