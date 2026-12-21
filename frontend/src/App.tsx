import { useEffect, useState } from 'react';
import AppLayout from './components/layout/AppLayout';
import DashboardPage from './pages/DashboardPage';
import ClientsPage from './pages/ClientsPage';
import ClientDetailsPage from './pages/ClientDetailsPage';
import OpportunitiesPage from './pages/OpportunitiesPage';
import QuoteCalculatorPage from './pages/QuoteCalculatorPage';
import OffersPage from './pages/OffersPage';
import OfferDocumentPage from './pages/OfferDocumentPage';
import OrdersPage from './pages/OrdersPage';
import ServicesCalendarPage from './pages/ServicesCalendarPage';
import FleetPage from './pages/FleetPage';
import VehicleDetailPage from './pages/VehicleDetailPage';
import UsersPage from './pages/UsersPage';
import SettingsPage from './pages/SettingsPage';
import LoginPage from './pages/LoginPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import { NavProvider, type Route } from './nav';
import { clearSession, loadUser } from './store/authStore';
import type { User } from './types';

function renderPage(route: Route) {
  switch (route.page) {
    case 'clients': return route.id ? <ClientDetailsPage key={route.id} clientId={route.id} /> : <ClientsPage />;
    case 'opportunities': return <OpportunitiesPage />;
    case 'calculator': return <QuoteCalculatorPage key={route.id ?? 'nou'} quoteId={route.id} justSaved={route.sub === 'salvat'} />;
    case 'offers': return route.id && route.sub === 'document' ? <OfferDocumentPage key={route.id} quoteId={route.id} /> : <OffersPage />;
    case 'orders': return <OrdersPage />;
    case 'services': return <ServicesCalendarPage />;
    case 'fleet': return route.id ? <VehicleDetailPage key={route.id} vehicleId={route.id} /> : <FleetPage />;
    case 'users': return <UsersPage />;
    case 'settings': return <SettingsPage />;
    default: return <DashboardPage />;
  }
}

// Linkul din e-mailul de resetare: #/resetare-parola/<cod>
function resetTokenFromHash(hash: string) {
  const match = hash.match(/^#\/resetare-parola\/([A-Za-z0-9_-]{20,200})$/);
  return match ? match[1] : null;
}

export default function App() {
  const [user, setUser] = useState<User | null>(() => loadUser());
  const [resetToken, setResetToken] = useState<string | null>(() => resetTokenFromHash(window.location.hash));
  useEffect(() => {
    const expireSession = () => setUser(null);
    const onHash = () => setResetToken(resetTokenFromHash(window.location.hash));
    window.addEventListener('inovaclean:session-expired', expireSession);
    window.addEventListener('hashchange', onHash);
    return () => {
      window.removeEventListener('inovaclean:session-expired', expireSession);
      window.removeEventListener('hashchange', onHash);
    };
  }, []);
  if (resetToken) {
    return <ResetPasswordPage token={resetToken} onDone={() => { clearSession(); setUser(null); setResetToken(null); window.history.replaceState(null, '', window.location.pathname); }} />;
  }
  if (!user) return <LoginPage onLogin={setUser} />;
  const startPage = ['employee', 'manager', 'team_lead'].includes(user.role) ? 'services' : 'dashboard';
  return (
    <NavProvider>
      {({ route, navigate }) => {
        const current = route.page ? route : { page: startPage };
        return (
          <AppLayout user={user} page={current.page} setPage={(page) => navigate({ page })} onLogout={() => { clearSession(); setUser(null); window.location.hash = ''; }}>
            {renderPage(current)}
          </AppLayout>
        );
      }}
    </NavProvider>
  );
}
