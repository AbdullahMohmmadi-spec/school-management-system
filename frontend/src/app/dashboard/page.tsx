'use client';

import { useEffect, useState } from 'react';
import { ThemeToggle } from '@/components/theme-toggle';

type CurrentUser = { username?: string; roles?: string[] };

export default function DashboardPage() {
  const [user, setUser] = useState<CurrentUser | null>(null);

  useEffect(() => {
    const stored = sessionStorage.getItem('currentUser');
    setUser(stored ? (JSON.parse(stored) as CurrentUser) : null);
  }, []);

  return (
    <main className="dashboard-placeholder" dir="rtl">
      <div className="dashboard-card">
        <div className="dashboard-topbar"><span className="brand-mark">S</span><ThemeToggle language="ps" /></div>
        <p className="eyebrow">DASHBOARD</p>
        <h1>ښه راغلاست{user?.username ? `، ${user.username}` : ''}</h1>
        <p>د کاروونکي dashboard به د role او permissions له جوړېدو وروسته بشپړ شي.</p>
        {user?.roles?.length ? <p className="role-badge">{user.roles.join(' • ')}</p> : null}
        <button
          className="submit-button"
          onClick={() => {
            sessionStorage.clear();
            window.location.assign('/login');
          }}
        >
          وتل
        </button>
      </div>
    </main>
  );
}
