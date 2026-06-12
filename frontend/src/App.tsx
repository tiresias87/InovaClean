import { useEffect, useState } from 'react';
import type React from 'react';
import AppLayout from './components/layout/AppLayout';
import DashboardPage from './pages/DashboardPage';
import ClientsPage from './pages/ClientsPage';
import OpportunitiesPage from './pages/OpportunitiesPage';
import QuoteCalculatorPage from './pages/QuoteCalculatorPage';
import OrdersPage from './pages/OrdersPage';
import ServicesCalendarPage from './pages/ServicesCalendarPage';
import FleetPage from './pages/FleetPage';
import UsersPage from './pages/UsersPage';
import SettingsPage from './pages/SettingsPage';
import LoginPage from './pages/LoginPage';
import { clearSession, loadUser } from './store/authStore';
import type { User } from './types';

const pages: Record<string, React.ReactElement> = {
  dashboard: <DashboardPage />,
  clients: <ClientsPage />,
  opportunities: <OpportunitiesPage />,
  calculator: <QuoteCalculatorPage />,
  orders: <OrdersPage />,
  services: <ServicesCalendarPage />,
  fleet: <FleetPage />,
  users: <UsersPage />,
  settings: <SettingsPage />,
};

export default function App() {
  const [user, setUser] = useState<User | null>(() => loadUser());
  const [page, setPage] = useState(() => loadUser()?.role === 'employee' || loadUser()?.role === 'manager' ? 'services' : 'dashboard');
  useEffect(() => {
    const expireSession = () => setUser(null);
    window.addEventListener('inovaclean:session-expired', expireSession);
    return () => window.removeEventListener('inovaclean:session-expired', expireSession);
  }, []);
  useEffect(() => {
    if (user?.role === 'employee' || user?.role === 'manager') setPage('services');
  }, [user?.role]);
  if (!user) return <LoginPage onLogin={setUser} />;
  return (
    <AppLayout user={user} page={page} setPage={setPage} onLogout={() => { clearSession(); setUser(null); }}>
      {pages[page] || pages.dashboard}
    </AppLayout>
  );
}
