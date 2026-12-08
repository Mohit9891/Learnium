import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { adminApi } from '../../api/admin';
import Logo from '../../components/Logo';

const NAV = [
  { to: '/admin', label: 'Overview', end: true },
  { to: '/admin/users', label: 'Users' },
  { to: '/admin/content', label: 'Content' },
  { to: '/admin/reports', label: 'Reports', badge: true },
  { to: '/admin/import', label: 'CSV Import' },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const [openReports, setOpenReports] = useState(0);

  // Open-report count for the nav badge: fetched once when the admin area
  // opens, then only refreshed when the Reports page changes something.
  useEffect(() => {
    let alive = true;
    const refresh = () =>
      adminApi
        .listReports({ status: 'open', limit: 1 })
        .then((r) => alive && setOpenReports(r.counts?.open || 0))
        .catch(() => {});
    refresh();
    window.addEventListener('learnium:reports-changed', refresh);
    return () => {
      alive = false;
      window.removeEventListener('learnium:reports-changed', refresh);
    };
  }, []);

  return (
    <div className="bg-white min-h-screen">
      <header className="border-b border-hairline-cloud">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/" title="Learnium · Admin" aria-label="Learnium home" className="flex items-center gap-2">
              <Logo className="h-10 w-auto" rounded="rounded-md" />
              <span className="font-brand font-extrabold text-xl text-brand lowercase tracking-tight">
                learnium
              </span>
            </Link>
            <nav className="flex flex-wrap gap-2">
              {NAV.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `px-3 py-1.5 rounded-md text-caption font-medium transition ${
                      isActive ? 'bg-violet/10 text-ink-deep border border-violet' : 'text-ink/60 hover:text-ink'
                    }`
                  }
                >
                  {item.label}
                  {item.badge && openReports > 0 && (
                    <span
                      className="ml-1.5 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-pink text-white text-[10px] font-bold align-middle"
                      aria-label={`${openReports} open reports`}
                    >
                      {openReports > 99 ? '99+' : openReports}
                    </span>
                  )}
                </NavLink>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-caption text-ink/60">{user?.email}</span>
            <button onClick={logout} className="text-caption font-medium text-pink hover:underline">
              Log out
            </button>
          </div>
        </div>
      </header>
      <main className="max-w-5xl mx-auto px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}
