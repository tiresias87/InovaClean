import { useEffect, useState } from 'react';
import { forgotPassword, login, runSetup, setupStatus } from '../api/auth';
import { saveSession } from '../store/authStore';
import type { User } from '../types';

// Conturile demo (cu parole publice) apar doar cand aplicatia ruleaza local.
const showDemoAccounts = import.meta.env.DEV;

export default function LoginPage({ onLogin }: { onLogin: (user: User) => void }) {
  const [email, setEmail] = useState(showDemoAccounts ? 'admin@inovaclean.ro' : '');
  const [password, setPassword] = useState(showDemoAccounts ? 'Admin123!' : '');
  const [fullName, setFullName] = useState('');
  const [confirm, setConfirm] = useState('');
  const [needsSetup, setNeedsSetup] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    setupStatus().then((status) => setNeedsSetup(status.needs_setup)).catch(() => setNeedsSetup(false));
  }, []);

  async function signIn() {
    const session = await login(email, password);
    saveSession(session.access_token, session.user);
    onLogin(session.user);
  }

  async function requestReset(event: React.FormEvent) {
    event.preventDefault();
    setError('');
    setNotice('');
    setLoading(true);
    try {
      const result = await forgotPassword(email);
      setNotice(result.detail);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Cererea nu a putut fi trimisă.');
    } finally {
      setLoading(false);
    }
  }

  if (forgotMode) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas p-4 text-ink">
        <form onSubmit={requestReset} className="card w-full max-w-md p-6">
          <img src="/innova-clean-logo.png" alt="Innova Clean" className="mb-3 h-12 w-auto" />
          <div className="mb-2 text-sm font-semibold text-cyanx">Resetarea parolei</div>
          <p className="mb-4 text-sm text-muted">Scrie adresa de e-mail a contului. Îți trimitem un link valabil 60 de minute, de unde îți alegi o parolă nouă.</p>
          <label className="mb-4 block text-sm">
            E-mail
            <input className="input mt-1" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          {notice && <div className="mb-3 rounded-lg border border-green-600/30 bg-green-600/10 p-3 text-sm text-green-800">{notice}</div>}
          {error && <div className="mb-3 rounded-lg border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-700">{error}</div>}
          <button className="btn-primary w-full" disabled={loading || !!notice}>{loading ? 'Se trimite...' : 'Trimite linkul de resetare'}</button>
          <button type="button" className="mt-3 w-full text-sm text-muted underline" onClick={() => { setForgotMode(false); setNotice(''); setError(''); }}>Înapoi la autentificare</button>
        </form>
      </div>
    );
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError('');
    if (needsSetup) {
      if (password.length < 8) return setError('Parola trebuie să aibă minimum 8 caractere.');
      if (password !== confirm) return setError('Parolele nu coincid.');
    }
    setLoading(true);
    try {
      if (needsSetup) await runSetup(fullName, email, password);
      await signIn();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Autentificare eșuată');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas p-4 text-ink">
      <form onSubmit={submit} className="card w-full max-w-md p-6">
        <div className="mb-6">
          <img src="/innova-clean-logo.png" alt="Innova Clean" className="mb-3 h-12 w-auto" />
          <div className="text-sm font-semibold text-cyanx">{needsSetup ? 'Configurare inițială – creează contul de administrator' : 'Autentificare'}</div>
        </div>
        {needsSetup && <p className="mb-4 text-xs text-muted">Aplicația nu are încă niciun cont. Contul creat acum va fi administratorul. Acest formular apare o singură dată.</p>}
        {needsSetup && <label className="mb-3 block text-sm">
          Nume complet
          <input className="input mt-1" value={fullName} onChange={(e) => setFullName(e.target.value)} required minLength={2} />
        </label>}
        <label className="mb-3 block text-sm">
          E-mail
          <input className="input mt-1" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label className="mb-4 block text-sm">
          Parola
          <input className="input mt-1" type="password" autoComplete={needsSetup ? 'new-password' : 'current-password'} value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        {needsSetup && <label className="mb-4 block text-sm">
          Confirmă parola
          <input className="input mt-1" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
        </label>}
        {error && <div className="mb-3 rounded-lg border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-700">{error}</div>}
        <button className="btn-primary w-full" disabled={loading}>{loading ? 'Se conectează...' : needsSetup ? 'Creează contul și intră' : 'Intră în aplicație'}</button>
        {!needsSetup && <button type="button" className="mt-3 w-full text-sm font-semibold text-cyanx underline" onClick={() => { setForgotMode(true); setError(''); }}>Ai uitat parola?</button>}
        {showDemoAccounts && !needsSetup && <div className="mt-5 grid gap-2 text-xs text-muted">
          <button type="button" className="text-left" onClick={() => { setEmail('admin@inovaclean.ro'); setPassword('Admin123!'); }}>Admin: admin@inovaclean.ro / Admin123!</button>
          <button type="button" className="text-left" onClick={() => { setEmail('manager@inovaclean.ro'); setPassword('Manager123!'); }}>Manager: manager@inovaclean.ro / Manager123!</button>
          <button type="button" className="text-left" onClick={() => { setEmail('agent@inovaclean.ro'); setPassword('Agent123!'); }}>Agent: agent@inovaclean.ro / Agent123!</button>
        </div>}
      </form>
    </div>
  );
}
