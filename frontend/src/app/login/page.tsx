'use client';

import { FormEvent, useState } from 'react';
import { ThemeToggle } from '@/components/theme-toggle';

type Language = 'ps' | 'fa' | 'en';
export type LoginRole = 'super-admin' | 'admin' | 'school-manager' | 'head-teacher' | 'executive-manager' | 'academic-manager' | 'teacher' | 'student' | 'parent' | 'librarian' | 'finance-officer';

const roleConfig: Record<LoginRole, { apiRole: string; ps: string; fa: string; en: string }> = {
  'super-admin': { apiRole: 'SUPER_ADMIN', ps: '\u0633\u0648\u067e\u0631 \u0627\u0689\u0645\u06cc\u0646', fa: '\u0645\u062f\u06cc\u0631 \u0627\u0631\u0634\u062f', en: 'Super Admin' },
  admin: { apiRole: 'SCHOOL_MANAGER', ps: '\u0645\u062f\u06cc\u0631', fa: '\u0645\u062f\u06cc\u0631 \u0645\u06a9\u062a\u0628', en: 'School Manager' },
  'school-manager': { apiRole: 'SCHOOL_MANAGER', ps: '\u0645\u062f\u06cc\u0631', fa: '\u0645\u062f\u06cc\u0631 \u0645\u06a9\u062a\u0628', en: 'School Manager' },
  'head-teacher': { apiRole: 'HEAD_TEACHER', ps: 'سرښوونکی', fa: 'مدیر تعلیمی', en: 'Head Teacher' },
  'executive-manager': { apiRole: 'EXECUTIVE_MANAGER', ps: '\u0627\u062c\u0631\u0627\u0626\u06cc\u0647 \u0645\u062f\u06cc\u0631', fa: '\u0645\u062f\u06cc\u0631 \u0627\u062c\u0631\u0627\u0626\u06cc\u0647', en: 'Executive Manager' },
  'academic-manager': { apiRole: 'ACADEMIC_MANAGER', ps: '\u062a\u062f\u0631\u06cc\u0633\u064a \u0645\u062f\u06cc\u0631', fa: '\u0645\u062f\u06cc\u0631 \u0622\u0645\u0648\u0632\u0634\u06cc', en: 'Academic Manager' },
  teacher: { apiRole: 'TEACHER', ps: '\u0627\u0633\u062a\u0627\u062f', fa: '\u0627\u0633\u062a\u0627\u062f', en: 'Teacher' },
  student: { apiRole: 'STUDENT', ps: '\u0632\u062f\u0647\u200c\u06a9\u0648\u0648\u0646\u06a9\u06cc', fa: '\u0634\u0627\u06af\u0631\u062f', en: 'Student' },
  parent: { apiRole: 'PARENT', ps: '\u0648\u0627\u0644\u062f\u06cc\u0646', fa: '\u0648\u0627\u0644\u062f\u06cc\u0646', en: 'Parent' },
  librarian: { apiRole: 'LIBRARIAN', ps: 'کتابتون مسؤل', fa: 'مسؤل کتابخانه', en: 'Librarian' },
  'finance-officer': { apiRole: 'FINANCE_OFFICER', ps: '\u0645\u0627\u0644\u064a \u0645\u0633\u0624\u0644', fa: '\u0645\u0633\u0624\u0644 \u0645\u0627\u0644\u06cc', en: 'Finance Officer' },
};

const roleMismatchCopy: Record<Language, string> = {
  ps: '\u062f\u0627 \u06a9\u0627\u0631\u0646 \u067e\u0647 \u062f\u06d0 \u0644\u0627\u0631\u0647 \u06a9\u06d0 \u062f \u0646\u0646\u0648\u062a\u0644\u0648 \u062d\u0642 \u0646\u0647 \u0644\u0631\u064a.',
  fa: '\u0627\u06cc\u0646 \u06a9\u0627\u0631\u0628\u0631 \u0627\u062c\u0627\u0632\u0647 \u0648\u0631\u0648\u062f \u0627\u0632 \u0627\u06cc\u0646 \u0628\u062e\u0634 \u0631\u0627 \u0646\u062f\u0627\u0631\u062f.',
  en: 'This account is not allowed to sign in from this role page.',
};

const rolePromptCopy: Record<Language, string> = {
  ps: 'د خپل مسؤلیت له مخې رول وټاکئ',
  fa: 'برای ورود نقش خود را انتخاب کنید',
  en: 'Choose your role to continue',
};

const roleRequiredCopy: Record<Language, string> = {
  ps: 'مخکې له ننوتلو خپل رول وټاکئ.',
  fa: 'لطفاً قبل از ورود نقش را انتخاب کنید.',
  en: 'Choose a role before signing in.',
};

const copy = {
  ps: {
    brand: 'School',
    navOne: 'عمومي',
    navTwo: 'امنیت',
    navThree: 'مرسته',
    status: 'سیستم چمتو دی',
    heroGreeting: 'ښه راغلاست،',
    heroTitle: 'د ښوونځیو مدیریت',
    heroAccent: 'په یوه ځای کې',
    heroText: 'د ښوونځي ورځنی کار، زده‌کوونکي، استادان او معلومات په یوه خوندي او منظم سیستم کې اداره کړئ.',
    secureChip: 'خوندي لاسرسی',
    recordsChip: 'منظم ریکارډونه',
    title: 'خپل حساب ته ننوځئ',
    subtitle: 'د سیستم د کارولو لپاره خپل معلومات دننه کړئ',
    username: 'کارن نوم',
    password: 'پاسورډ',
    usernamePlaceholder: 'خپل کارن نوم ولیکئ',
    passwordPlaceholder: 'خپل پاسورډ ولیکئ',
    remember: 'ما په یاد وساته',
    submit: 'ننوتل',
    forgot: 'پاسورډ مو هېر شوی؟',
    language: 'ژبه',
    error: 'کارن نوم یا پاسورډ ناسم دی.',
    connectionError: 'له سرور سره اړیکه ونه نیول شوه.',
    show: 'پاسورډ ښکاره کړه',
    hide: 'پاسورډ پټ کړه',
    loading: 'د ننوتلو په حال کې...',
    footer: 'ستاسو د ښوونځي معلومات خوندي ساتل کېږي.',
  },
  fa: {
    brand: 'School',
    navOne: 'عمومی',
    navTwo: 'امنیت',
    navThree: 'کمک',
    status: 'سیستم آماده است',
    heroGreeting: 'خوش آمدید،',
    heroTitle: 'مدیریت مکاتب',
    heroAccent: 'در یک مکان',
    heroText: 'کارهای روزمره مکتب، شاگردان، استادان و معلومات خود را در یک سیستم امن و منظم مدیریت کنید.',
    secureChip: 'دسترسی امن',
    recordsChip: 'سوابق منظم',
    title: 'به حساب خود وارد شوید',
    subtitle: 'برای استفاده از سیستم، معلومات خود را وارد کنید',
    username: 'نام کاربری',
    password: 'رمز عبور',
    usernamePlaceholder: 'نام کاربری خود را وارد کنید',
    passwordPlaceholder: 'رمز عبور خود را وارد کنید',
    remember: 'مرا به خاطر بسپار',
    submit: 'ورود',
    forgot: 'رمز عبور را فراموش کرده‌اید؟',
    language: 'زبان',
    error: 'نام کاربری یا رمز عبور نادرست است.',
    connectionError: 'ارتباط با سرور برقرار نشد.',
    show: 'نمایش رمز',
    hide: 'پنهان‌کردن رمز',
    loading: 'در حال ورود...',
    footer: 'معلومات مکتب شما به صورت امن نگهداری می‌شود.',
  },
  en: {
    brand: 'School',
    navOne: 'Overview',
    navTwo: 'Security',
    navThree: 'Support',
    status: 'System is ready',
    heroGreeting: 'Welcome,',
    heroTitle: 'School management',
    heroAccent: 'in one place',
    heroText: 'Manage your daily school operations, students, teachers, and records through one secure and organized system.',
    secureChip: 'Secure access',
    recordsChip: 'Organized records',
    title: 'Sign in to your account',
    subtitle: 'Enter your details to continue to the system',
    username: 'Username',
    password: 'Password',
    usernamePlaceholder: 'Enter your username',
    passwordPlaceholder: 'Enter your password',
    remember: 'Remember me',
    submit: 'Sign in',
    forgot: 'Forgot your password?',
    language: 'Language',
    error: 'Invalid username or password.',
    connectionError: 'Could not connect to the server.',
    show: 'Show password',
    hide: 'Hide password',
    loading: 'Signing in...',
    footer: 'Your school information stays protected.',
  },
} as const;

export function LoginScreen({ role }: { role?: LoginRole }) {
  const [language, setLanguage] = useState<Language>('ps');
  const [selectedRole, setSelectedRole] = useState<LoginRole | ''>(role ?? '');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const text = copy[language];
  const direction = language === 'en' ? 'ltr' : 'rtl';
  const activeRole = selectedRole || role || undefined;
  const roleDetails = activeRole ? roleConfig[activeRole] : undefined;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    if (!activeRole) {
      setError(roleRequiredCopy[language]);
      return;
    }
    setLoading(true);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000'}/auth/login`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password, rememberMe, role: roleDetails?.apiRole }),
        },
      );
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(Array.isArray(data.message) ? data.message[0] : data.message ?? text.error);
        return;
      }

      if (roleDetails && !data.user?.roles?.includes(roleDetails.apiRole)) {
        setError(roleMismatchCopy[language]);
        return;
      }

      sessionStorage.setItem('accessToken', data.accessToken);
      sessionStorage.setItem('refreshToken', data.refreshToken);
      sessionStorage.setItem('currentUser', JSON.stringify(data.user));
      window.location.assign(`/dashboard/${activeRole}`);
    } catch {
      setError(text.connectionError);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="portfolio-login" dir={direction}>
      <header className="portfolio-header">
        <div className="portfolio-brand">
          <span>{text.brand}</span><b>.</b>
        </div>
        <nav className="portfolio-nav" aria-label="Main navigation">
          <span className="active">{text.navOne}</span>
          <span>{text.navTwo}</span>
          <span>{text.navThree}</span>
        </nav>
        <div className="header-actions">
          <label className="language-pill" htmlFor="language">
            <span>{text.language}</span>
            <select id="language" value={language} onChange={(event) => setLanguage(event.target.value as Language)}>
              <option value="ps">PS</option>
              <option value="fa">دری</option>
              <option value="en">EN</option>
            </select>
          </label>
          <ThemeToggle language={language} />
        </div>
      </header>

      <div className="portfolio-content">
        <section className="hero-copy">
          <div className="availability-pill"><span className="status-dot" />{text.status}</div>
          <p className="hero-greeting">{text.heroGreeting}</p>
          <h1>{text.heroTitle}<strong>{text.heroAccent}</strong></h1>
          <p className="hero-description">{text.heroText}</p>

          <div className="hero-highlights">
            <span><i>✦</i>{text.secureChip}</span>
            <span><i>✦</i>{text.recordsChip}</span>
          </div>
        </section>

        <section className="login-card-wrap">
          <div className="login-glow" aria-hidden="true" />
          <div className="login-card">
            <div className="card-topline"><span /> <span /> <span /></div>
            <p className="eyebrow">SCHOOL MANAGEMENT SYSTEM</p>
            <h2>{text.title}</h2>
            <p className="login-subtitle">{text.subtitle}</p>
            <div className="role-selector" role="group" aria-label={rolePromptCopy[language]}>
              <p className="role-selector-label">{rolePromptCopy[language]}</p>
              <div className="role-options">
                {(Object.keys(roleConfig) as LoginRole[]).filter((key, index, list) => list.indexOf(key) === index && key !== 'admin').map((roleKey) => (
                  <button
                    key={roleKey}
                    type="button"
                    className={`role-option${activeRole === roleKey ? ' selected' : ''}`}
                    aria-pressed={activeRole === roleKey}
                    onClick={() => setSelectedRole(roleKey)}
                  >
                    {roleConfig[roleKey][language]}
                  </button>
                ))}
              </div>
            </div>
            {roleDetails && <div className="role-badge">{roleDetails[language]}</div>}

            <form onSubmit={handleSubmit} className="login-form">
              <label htmlFor="username">{text.username}</label>
              <input
                id="username"
                name="username"
                type="text"
                autoComplete="username"
                required
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder={text.usernamePlaceholder}
              />

              <label htmlFor="password">{text.password}</label>
              <div className="password-field" dir={direction}>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  dir={direction}
                  minLength={8}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder={text.passwordPlaceholder}
                />
                <button
                  type="button"
                  className="password-toggle"
                  dir={direction}
                  aria-label={showPassword ? text.hide : text.show}
                  title={showPassword ? text.hide : text.show}
                  onClick={() => setShowPassword((value) => !value)}
                >
                  {showPassword ? text.hide : text.show}
                </button>
              </div>

              <div className="form-options">
                <label className="remember-option">
                  <input type="checkbox" checked={rememberMe} onChange={(event) => setRememberMe(event.target.checked)} />
                  <span>{text.remember}</span>
                </label>
                <button type="button" className="forgot-link">{text.forgot}</button>
              </div>

              {error && <p className="form-error" role="alert">{error}</p>}
              <button type="submit" className="submit-button" disabled={loading}>
                <span>{loading ? text.loading : text.submit}</span>
                <b>↗</b>
              </button>
            </form>

            <p className="security-note"><span>✦</span>{text.footer}</p>
          </div>
        </section>
      </div>

      <div className="decorative-ring ring-one" aria-hidden="true" />
      <div className="decorative-ring ring-two" aria-hidden="true" />
    </main>
  );
}

export default function LoginPage() {
  return <LoginScreen />;
}
