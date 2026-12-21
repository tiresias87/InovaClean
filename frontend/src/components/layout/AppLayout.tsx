import { useEffect, useState } from 'react';
import { Calculator, CalendarDays, Car, Ellipsis, FileText, House, KeyRound, LogOut, Package, Settings, Users, WalletCards, X } from 'lucide-react';
import ChangePasswordDialog from '../ChangePasswordDialog';
import type { ReactNode } from 'react';
import type { User } from '../../types';
import { roleLabel } from '../../utils/labels';

const nav = [
  { id: 'dashboard', label: 'Panou principal', shortLabel: 'Panou', icon: House, roles: ['admin', 'agent'] },
  { id: 'clients', label: 'Clienți', shortLabel: 'Clienți', icon: Users, roles: ['admin', 'agent'] },
  { id: 'opportunities', label: 'Oportunități', shortLabel: 'Oportunități', icon: WalletCards, roles: ['admin', 'agent'] },
  { id: 'calculator', label: 'Calculator ofertare', shortLabel: 'Calculator', icon: Calculator, roles: ['admin', 'manager', 'agent'] },
  { id: 'offers', label: 'Oferte', shortLabel: 'Oferte', icon: FileText, roles: ['admin', 'manager', 'agent'] },
  { id: 'orders', label: 'Comenzi', shortLabel: 'Comenzi', icon: Package, roles: ['admin', 'manager', 'agent'] },
  { id: 'services', label: 'Calendar lucrări', shortLabel: 'Calendar', icon: CalendarDays, roles: ['admin', 'manager', 'team_lead', 'employee'] },
  { id: 'fleet', label: 'Flotă', shortLabel: 'Flotă', icon: Car, roles: ['admin'] },
  { id: 'users', label: 'Utilizatori', shortLabel: 'Utilizatori', icon: Users, roles: ['admin'] },
  { id: 'settings', label: 'Setări', shortLabel: 'Setări', icon: Settings, roles: ['admin'] },
];

const mobilePriority = ['dashboard', 'offers', 'services', 'fleet', 'calculator', 'clients', 'orders', 'opportunities', 'users', 'settings'];

export default function AppLayout({ user, page, setPage, onLogout, children }: { user: User; page: string; setPage: (page: string) => void; onLogout: () => void; children: ReactNode }) {
  const [changingPassword, setChangingPassword] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const visibleNav = nav.filter((item) => item.roles.includes(user.role));
  const mobileNav = [...visibleNav].sort((a, b) => mobilePriority.indexOf(a.id) - mobilePriority.indexOf(b.id));
  const hasMore = mobileNav.length > 5;
  const primaryNav = hasMore ? mobileNav.slice(0, 4) : mobileNav;
  const moreNav = hasMore ? mobileNav.slice(4) : [];
  const isDashboard = page === 'dashboard';
  const initials = user.full_name.trim().split(/\s+/).slice(0, 2).map((part) => part[0] || '').join('').toUpperCase();
  useEffect(() => { setMoreOpen(false); }, [page]);

  function selectPage(id: string) {
    setMoreOpen(false);
    setPage(id);
  }

  return (
    <div className="min-h-screen bg-[#F5F7F9] pb-24 text-ink md:pb-0">
      <aside className="fixed inset-y-0 left-0 hidden w-56 flex-col gap-6 overflow-y-auto bg-[#102638] px-4 py-6 text-white md:flex xl:w-60">
        <div className="rounded-xl bg-white px-3 py-3.5">
          <img src="/innova-clean-logo.png" alt="Innova Clean" className="h-auto w-full max-w-[174px] object-contain" />
        </div>
        <nav className="flex flex-col gap-1" aria-label="Meniu principal">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const active = page === item.id;
            return (
              <button key={item.id} onClick={() => selectPage(item.id)} aria-current={active ? 'page' : undefined} className={`flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-semibold transition ${active ? 'bg-[#087C52] text-white shadow-sm' : 'text-slate-200 hover:bg-white/10'}`}>
                <Icon size={19} className="shrink-0" /> {item.label}
              </button>
            );
          })}
        </nav>
      </aside>
      <main className="mx-auto min-w-0 max-w-[1600px] p-3 sm:p-5 md:ml-56 md:px-6 md:py-6 xl:ml-60 xl:px-8">
        <header className={`mb-5 flex min-w-0 items-center justify-between gap-2 ${isDashboard ? 'md:justify-end' : ''}`}>
          <img src="/innova-clean-logo.png" alt="Innova Clean" className="h-auto max-h-10 w-auto max-w-[44%] object-contain md:hidden" />
          {!isDashboard && <div className="hidden min-w-0 md:block"><div className="text-xs font-bold uppercase tracking-[0.08em] text-cyanx">Innova Clean</div><h1 className="text-3xl font-extrabold tracking-tight text-ink">{nav.find((item) => item.id === page)?.label}</h1></div>}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
            <div className="hidden text-right sm:block"><div className="text-sm font-bold">{user.full_name}</div><div className="text-xs text-muted">{roleLabel[user.role] || user.role}</div></div>
            <div aria-hidden="true" className="hidden h-10 w-10 items-center justify-center rounded-full bg-[#E3EAF1] text-sm font-extrabold text-[#102638] sm:flex">{initials}</div>
            <button className="btn-ghost px-2.5 sm:px-3" onClick={() => setChangingPassword(true)} title="Schimbă parola" aria-label="Schimbă parola"><KeyRound size={18} /></button>
            <button className="btn-ghost px-2.5 sm:px-3" onClick={onLogout} title="Ieșire" aria-label="Ieșire"><LogOut size={18} /></button>
          </div>
        </header>
        {children}
      </main>
      {changingPassword && <ChangePasswordDialog onClose={() => setChangingPassword(false)} />}
      <div className="fixed inset-x-0 bottom-0 z-30 md:hidden" onKeyDown={(event) => { if (event.key === 'Escape') setMoreOpen(false); }}>
        {moreOpen && <section id="mobile-more-menu" className="mx-2 mb-2 max-h-[60dvh] overflow-y-auto rounded-2xl border border-line bg-white p-3 shadow-xl" aria-label="Mai multe opțiuni">
          <div className="mb-2 flex items-center justify-between px-1"><h2 className="font-extrabold">Mai mult</h2><button onClick={() => setMoreOpen(false)} aria-label="Închide meniul" className="btn-ghost p-2"><X size={20} /></button></div>
          <div className="grid grid-cols-2 gap-2">
            {moreNav.map((item) => {
              const Icon = item.icon;
              return <button key={item.id} onClick={() => selectPage(item.id)} aria-current={page === item.id ? 'page' : undefined} className={`flex min-h-12 items-center gap-2 rounded-xl p-2 text-left text-xs font-bold ${page === item.id ? 'bg-mint text-[#0B5F43]' : 'bg-slate-50 text-slate-700'}`}><Icon size={19} className="shrink-0" />{item.label}</button>;
            })}
          </div>
        </section>}
        <nav className="flex gap-0.5 border-t border-line bg-white px-1 pt-1.5 pb-[max(.5rem,env(safe-area-inset-bottom))] shadow-[0_-4px_18px_rgba(16,38,56,.05)]" aria-label="Meniu">
          {primaryNav.map((item) => {
            const Icon = item.icon;
            return <button key={item.id} onClick={() => selectPage(item.id)} aria-current={page === item.id ? 'page' : undefined} className={`flex min-h-12 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-0.5 py-1 text-[10px] font-bold leading-tight ${page === item.id ? 'bg-mint text-[#0B5F43]' : 'text-slate-600'}`}><Icon size={21} />{item.shortLabel}</button>;
          })}
          {hasMore && <button aria-expanded={moreOpen} aria-controls={moreOpen ? 'mobile-more-menu' : undefined} onClick={() => setMoreOpen((open) => !open)} className={`flex min-h-12 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-0.5 py-1 text-[10px] font-bold leading-tight ${moreOpen || moreNav.some((item) => item.id === page) ? 'bg-mint text-[#0B5F43]' : 'text-slate-600'}`}><Ellipsis size={21} />Mai mult</button>}
        </nav>
      </div>
    </div>
  );
}
