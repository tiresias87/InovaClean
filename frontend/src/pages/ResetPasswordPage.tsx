import { useState } from 'react';
import { resetPassword } from '../api/auth';

// Pagina deschisa din linkul primit pe e-mail: #/resetare-parola/<cod>
export default function ResetPasswordPage({ token, onDone }: { token: string; onDone: () => void }) {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError('');
    if (password.length < 10) return setError('Parola trebuie să aibă minimum 10 caractere.');
    if (password !== confirm) return setError('Parolele nu coincid.');
    setLoading(true);
    try {
      const result = await resetPassword(token, password);
      setDone(result.detail);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Parola nu a putut fi schimbată.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas p-4 text-ink">
      <form onSubmit={submit} className="card w-full max-w-md p-6">
        <img src="/innova-clean-logo.png" alt="Innova Clean" className="mb-3 h-12 w-auto" />
        <div className="mb-4 text-sm font-semibold text-cyanx">Alege o parolă nouă</div>
        {done ? (
          <>
            <div className="mb-4 rounded-lg border border-green-600/30 bg-green-600/10 p-3 text-sm text-green-800">{done}</div>
            <button type="button" className="btn-primary w-full" onClick={onDone}>Mergi la autentificare</button>
          </>
        ) : (
          <>
            <label className="mb-3 block text-sm">
              Parola nouă (minimum 10 caractere)
              <input className="input mt-1" type="password" autoComplete="new-password" minLength={10} value={password} onChange={(e) => setPassword(e.target.value)} required />
            </label>
            <label className="mb-4 block text-sm">
              Confirmă parola nouă
              <input className="input mt-1" type="password" autoComplete="new-password" minLength={10} value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
            </label>
            {error && <div className="mb-3 rounded-lg border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-700">{error}</div>}
            <button className="btn-primary w-full" disabled={loading}>{loading ? 'Se salvează...' : 'Salvează parola nouă'}</button>
            <button type="button" className="mt-3 w-full text-sm text-muted underline" onClick={onDone}>Înapoi la autentificare</button>
          </>
        )}
      </form>
    </div>
  );
}
