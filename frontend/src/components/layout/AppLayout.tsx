import { useState } from 'react';
import { BarChart3, Calculator, CalendarDays, Car, FileText, KeyRound, LogOut, Package, Settings, Users, WalletCards } from 'lucide-react';
import ChangePasswordDialog from '../ChangePasswordDialog';
import type { ReactNode } from 'react';
import type { User } from '../../types';
import { roleLabel } from '../../utils/labels';

const nav = [
  { id: 'dashboard', label: 'Panou principal', icon: BarChart3, roles: ['admin', 'agent'] },
  { id: 'clients', label: 'Clienți', icon: Users, roles: ['admin', 'agent'] },
  { id: 'opportunities', label: 'Oportunități', icon: WalletCards, roles: ['admin', 'agent'] },
  { id: 'calculator', label: 'Calculator ofertare', icon: Calculator, roles: ['admin', 'manager', 'agent'] },
  { id: 'offers', label: 'Oferte', icon: FileText, roles: ['admin', 'manager', 'agent'] },
  { id: 'orders', label: 'Comenzi', icon: Package, roles: ['admin', 'manager', 'agent'] },
  { id: 'services', label: 'Calendar lucrări', icon: CalendarDays, roles: ['admin', 'manager', 'team_lead', 'employee'] },
  { id: 'fleet', label: 'Flotă', icon: Car, roles: ['admin'] },
  { id: 'users', label: 'Utilizatori', icon: Users, roles: ['admin'] },
  { id: 'settings', label: 'Setări', icon: Settings, roles: ['admin'] },
];

export default function AppLayout({ user, page, setPage, onLogout, children }: { user: User; page: string; setPage: (page: string) => void; onLogout: () => void; children: ReactNode }) {
  const [changingPassword, setChangingPassword] = useState(false);
  const visibleNav = nav.filter((item) => item.roles.includes(user.role));
  return (
    <div className="min-h-screen bg-canvas pb-24 text-ink md:pb-0">
      <aside className="fixed left-0 top-0 hidden h-screen w-64 flex-col gap-7 border-r border-line bg-white px-4 py-7 md:flex">
        <img src="/innova-clean-logo.png" alt="Innova Clean" className="ml-2 h-11 w-auto self-start" />
        <nav className="flex flex-col gap-1" aria-label="Meniu principal">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const active = page === item.id;
            return (
              <button key={item.id} onClick={() => setPage(item.id)} aria-current={active ? 'page' : undefined} className={`flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-semibold transition ${active ? 'bg-mint text-[#0B5F43]' : 'text-[#4A5B54] hover:bg-canvas'}`}>
                <Icon size={18} /> {item.label}
              </button>
            );
          })}
        </nav>
      </aside>
      <main className="mx-auto max-w-[1400px] p-4 md:ml-64 md:px-10 md:py-8">
        <header className="mb-6 flex items-center justify-between gap-4">
          <img src="/innova-clean-logo.png" alt="Innova Clean" className="h-9 w-auto md:hidden" />
          <div className="hidden md:block">
            <div className="text-xs font-bold uppercase tracking-[0.08em] text-cyanx">Innova Clean</div>
            <h1 className="text-3xl font-extrabold tracking-tight text-ink">{nav.find((item) => item.id === page)?.label}</h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <div className="text-sm font-bold">{user.full_name}</div>
              <div className="text-xs text-muted">{roleLabel[user.role] || user.role}</div>
            </div>
            <button className="btn-ghost" onClick={() => setChangingPassword(true)} title="Schimbă parola" aria-label="Schimbă parola">
              <KeyRound size={18} />
            </button>
            <button className="btn-ghost" onClick={onLogout} title="Ieșire" aria-label="Ieșire">
              <LogOut size={18} />
            </button>
          </div>
        </header>
        {children}
      </main>
      {changingPassword && <ChangePasswordDialog onClose={() => setChangingPassword(false)} />}
      <nav className="fixed bottom-0 left-0 right-0 flex gap-1 overflow-x-auto border-t border-line bg-white p-2 pb-[max(.5rem,env(safe-area-inset-bottom))] md:hidden" aria-label="Meniu">
        {visibleNav.map((item) => {
          const Icon = item.icon;
          return (
            <button key={item.id} onClick={() => setPage(item.id)} aria-current={page === item.id ? 'page' : undefined} className={`flex min-w-[76px] flex-none flex-col items-center rounded-xl px-2 py-2 text-[11px] font-semibold leading-tight ${page === item.id ? 'bg-mint text-[#0B5F43]' : 'text-[#4A5B54]'}`}>
              <Icon className="mb-1" size={18} />
              {item.label}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
