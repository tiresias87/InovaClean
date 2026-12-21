import { useState } from 'react';
import { changePassword, logoutAllDevices } from '../api/auth';
import { clearSession, loadUser, saveSession } from '../store/authStore';

export default function ChangePasswordDialog({ onClose }: { onClose: () => void }) {
  const [current, setCurrent] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError('');
    if (password.length < 10) return setError('Parola nouă trebuie să aibă minimum 10 caractere.');
    if (password !== confirm) return setError('Parolele noi nu coincid.');
    setLoading(true);
    try {
      const result = await changePassword(current, password);
      // Sesiunile vechi devin invalide; acest dispozitiv primește o sesiune nouă și rămâne conectat.
      const user = loadUser();
      if (result.access_token && user) saveSession(result.access_token, user);
      setDone(result.detail);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Parola nu a putut fi schimbată.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true" aria-labelledby="change-password-title">
      <form onSubmit={submit} className="card max-h-[92dvh] w-full max-w-md overflow-y-auto p-6">
        <h2 id="change-password-title" className="mb-4 text-lg font-bold">Schimbă parola</h2>
        {done ? (
          <>
            <div className="mb-4 rounded-lg border border-green-600/30 bg-green-600/10 p-3 text-sm text-green-800">{done}</div>
            <button type="button" className="btn-primary w-full" onClick={onClose}>Închide</button>
          </>
        ) : (
          <>
            <label className="mb-3 block text-sm">
              Parola actuală
              <input className="input mt-1" type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} required />
            </label>
            <label className="mb-3 block text-sm">
              Parola nouă (minimum 10 caractere)
              <input className="input mt-1" type="password" autoComplete="new-password" minLength={10} value={password} onChange={(e) => setPassword(e.target.value)} required />
            </label>
            <label className="mb-4 block text-sm">
              Confirmă parola nouă
              <input className="input mt-1" type="password" autoComplete="new-password" minLength={10} value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
            </label>
            {error && <div className="mb-3 rounded-lg border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-700">{error}</div>}
            <div className="flex justify-end gap-2">
              <button type="button" className="btn-ghost" onClick={onClose}>Renunță</button>
              <button className="btn-primary" disabled={loading}>{loading ? 'Se salvează...' : 'Salvează'}</button>
            </div>
            <div className="mt-5 border-t border-line pt-4 text-sm">
              <div className="font-semibold">Ai pierdut un telefon sau ai intrat de pe alt calculator?</div>
              <button type="button" className="mt-1 text-cyanx underline" onClick={async () => {
                if (!window.confirm('Te deconectezi de pe toate dispozitivele, inclusiv acesta. Continui?')) return;
                try { await logoutAllDevices(); } catch { /* sesiunea se închide oricum mai jos */ }
                clearSession();
                window.location.hash = '';
                window.location.reload();
              }}>Deconectează-mă de pe toate dispozitivele</button>
            </div>
          </>
        )}
      </form>
    </div>
  );
}
