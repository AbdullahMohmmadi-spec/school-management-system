'use client';

import { useEffect, useState } from 'react';

type Language = 'ps' | 'fa' | 'en';
const labels = { ps: { dark: 'ډارک موډ فعال کړه', light: 'لایټ موډ فعال کړه' }, fa: { dark: 'فعال‌کردن حالت تاریک', light: 'فعال‌کردن حالت روشن' }, en: { dark: 'Enable dark mode', light: 'Enable light mode' } } as const;

export function ThemeToggle({ language }: { language: Language }) {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  useEffect(() => { const saved = window.localStorage.getItem('school-theme'); const nextTheme = saved === 'light' ? 'light' : 'dark'; setTheme(nextTheme); document.documentElement.dataset.theme = nextTheme; }, []);
  function toggleTheme() { const nextTheme = theme === 'dark' ? 'light' : 'dark'; setTheme(nextTheme); document.documentElement.dataset.theme = nextTheme; window.localStorage.setItem('school-theme', nextTheme); }
  const isDark = theme === 'dark';
  return <button type="button" className="theme-toggle" onClick={toggleTheme} aria-label={isDark ? labels[language].light : labels[language].dark} title={isDark ? labels[language].light : labels[language].dark}><span aria-hidden="true">{isDark ? '☀' : '☾'}</span></button>;
}
