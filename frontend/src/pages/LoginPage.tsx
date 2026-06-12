import { useState } from 'react';
import { login } from '../api/auth';
import { saveSession } from '../store/authStore';
import type { User } from '../types';

export default function LoginPage({ onLogin }: { onLogin: (user: User) => void }) {
  const [email, setEmail] = useState('admin@inovaclean.ro');
  const [password, setPassword] = useState('Admin123!');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const session = await login(email, password);
      saveSession(session.access_token, session.user);
      onLogin(session.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Autentificare esuata');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4 text-slate-100">
      <form onSubmit={submit} className="card w-full max-w-md p-6">
        <div className="mb-6">
          <div className="text-3xl font-black text-white">InovaClean</div>
          <div className="text-sm text-cyanx">Autentificare locala</div>
        </div>
        <label className="mb-3 block text-sm">
          Email
          <input className="input mt-1" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="mb-4 block text-sm">
          Parola
          <input className="input mt-1" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {error && <div className="mb-3 rounded-lg border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-200">{error}</div>}
        <button className="btn-primary w-full" disabled={loading}>{loading ? 'Se conecteaza...' : 'Intra in aplicatie'}</button>
        <div className="mt-5 grid gap-2 text-xs text-slate-400">
          <button type="button" className="text-left" onClick={() => { setEmail('admin@inovaclean.ro'); setPassword('Admin123!'); }}>Admin: admin@inovaclean.ro / Admin123!</button>
          <button type="button" className="text-left" onClick={() => { setEmail('manager@inovaclean.ro'); setPassword('Manager123!'); }}>Manager: manager@inovaclean.ro / Manager123!</button>
          <button type="button" className="text-left" onClick={() => { setEmail('agent@inovaclean.ro'); setPassword('Agent123!'); }}>Agent: agent@inovaclean.ro / Agent123!</button>
        </div>
      </form>
    </div>
  );
}

