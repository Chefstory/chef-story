import { NavLink, Outlet } from 'react-router-dom';
import { ClipboardList, LogOut, QrCode } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/constants';

const NAV = [
  { to: ROUTES.admin, label: 'Orders', icon: ClipboardList, end: true },
  { to: ROUTES.adminQr, label: 'QR codes', icon: QrCode, end: false },
];

export function AdminLayout() {
  const { profile, signOut } = useAuth();
  return (
    <div className="min-h-dvh bg-paper">
      <header className="sticky top-0 z-20 border-b border-line bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted">Admin</p>
            <h1 className="font-display text-lg font-extrabold text-ink">Chef Story Café</h1>
          </div>
          <button
            onClick={() => void signOut()}
            className="flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-1.5 text-sm font-semibold text-ink hover:bg-line/40"
          >
            <LogOut className="h-4 w-4" aria-hidden />
            <span className="hidden sm:inline">{profile?.fullName ? 'Sign out' : 'Sign out'}</span>
          </button>
        </div>
        <nav className="qr-hide mx-auto flex max-w-3xl gap-1 px-4 pb-2">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold transition',
                  isActive ? 'bg-ink text-paper' : 'text-ink hover:bg-line/40',
                )
              }
            >
              <Icon className="h-4 w-4" aria-hidden />
              {label}
            </NavLink>
          ))}
        </nav>
      </header>
      <div className="mx-auto max-w-3xl px-4 py-4">
        <Outlet />
      </div>
    </div>
  );
}
