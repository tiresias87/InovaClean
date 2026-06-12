import { BarChart3, Calculator, CalendarDays, Car, LogOut, Package, Settings, Users, WalletCards } from 'lucide-react';
import type { ReactNode } from 'react';
import type { User } from '../../types';

const nav = [
  { id: 'dashboard', label: 'Dashboard', icon: BarChart3, roles: ['admin', 'agent'] },
  { id: 'clients', label: 'Clienti', icon: Users, roles: ['admin', 'agent'] },
  { id: 'opportunities', label: 'Oportunitati', icon: WalletCards, roles: ['admin', 'agent'] },
  { id: 'calculator', label: 'Calculator', icon: Calculator, roles: ['admin', 'manager', 'agent'] },
  { id: 'orders', label: 'Comenzi', icon: Package, roles: ['admin', 'manager', 'agent'] },
  { id: 'services', label: 'Calendar lucrari', icon: CalendarDays, roles: ['admin', 'manager', 'team_lead', 'employee'] },
  { id: 'fleet', label: 'Parc auto', icon: Car, roles: ['admin'] },
  { id: 'users', label: 'Utilizatori', icon: Users, roles: ['admin', 'manager'] },
  { id: 'settings', label: 'Setari', icon: Settings, roles: ['admin'] },
];

export default function AppLayout({ user, page, setPage, onLogout, children }: { user: User; page: string; setPage: (page: string) => void; onLogout: () => void; children: ReactNode }) {
  const visibleNav = nav.filter((item) => item.roles.includes(user.role));
  return (
    <div className="min-h-screen pb-24 text-slate-100 md:pb-0">
      <aside className="fixed left-0 top-0 hidden h-screen w-72 border-r border-line bg-black/30 p-4 backdrop-blur-xl md:block">
        <div className="mb-6 rounded-lg border border-cyanx/20 bg-cyanx/10 p-4">
          <div className="text-xl font-black text-white">InovaClean</div>
          <div className="text-xs text-cyanx">Operations Console</div>
        </div>
        <nav className="space-y-1">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            return (
              <button key={item.id} onClick={() => setPage(item.id)} className={`btn w-full justify-start ${page === item.id ? 'bg-cyanx text-slate-950' : 'text-slate-300 hover:bg-white/[.06]'}`}>
                <Icon size={18} /> {item.label}
              </button>
            );
          })}
        </nav>
      </aside>
      <main className="mx-auto max-w-7xl p-4 md:ml-72 md:p-6">
        <header className="mb-5 flex items-center justify-between">
          <div>
            <div className="text-xs uppercase text-cyanx">InovaClean</div>
            <h1 className="text-2xl font-bold text-white">{nav.find((item) => item.id === page)?.label}</h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <div className="text-sm font-semibold">{user.full_name}</div>
              <div className="text-xs text-slate-400">{user.role}</div>
            </div>
            <button className="btn-ghost" onClick={onLogout} title="Iesire">
              <LogOut size={18} />
            </button>
          </div>
        </header>
        {children}
      </main>
      <nav className="fixed bottom-0 left-0 right-0 grid grid-cols-5 gap-1 border-t border-line bg-black/80 p-2 backdrop-blur-xl md:hidden">
        {visibleNav.slice(0, 5).map((item) => {
          const Icon = item.icon;
          return (
            <button key={item.id} onClick={() => setPage(item.id)} className={`rounded-lg p-2 text-xs ${page === item.id ? 'bg-cyanx text-slate-950' : 'text-slate-300'}`}>
              <Icon className="mx-auto mb-1" size={18} />
              {item.label}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
