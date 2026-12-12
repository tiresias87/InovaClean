import { useEffect, useState } from 'react';
import { create, list, update } from '../api/resources';
import type { User } from '../types';
import { roleLabel, roles } from '../utils/labels';

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [form, setForm] = useState({ full_name: '', email: '', password: '', role: 'agent', is_active: true });
  const load = () => list<User>('/users').then(setUsers).catch(() => setUsers([]));
  useEffect(() => { load(); }, []);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    await create('/users', form);
    load();
  }
  return (
    <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
      <form onSubmit={submit} className="card grid content-start gap-2 p-4">
        <label className="text-sm font-semibold text-[#4A5B54]">Nume complet<input className="input mt-1.5" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} /></label>
        <label className="text-sm font-semibold text-[#4A5B54]">E-mail<input className="input mt-1.5" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
        <label className="text-sm font-semibold text-[#4A5B54]">Parolă temporară (minim 10 caractere)<input className="input mt-1.5" type="password" autoComplete="new-password" minLength={10} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></label>
        <label className="text-sm font-semibold text-[#4A5B54]">Rol<select className="input mt-1.5" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>{roles.map((r) => <option key={r} value={r}>{roleLabel[r]}</option>)}</select></label>
        <button className="btn-primary">Creează utilizatorul</button>
      </form>
      <div className="card overflow-hidden">
        {users.map((u) => <div key={u.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-4"><div><b>{u.full_name}</b><div className="text-sm text-muted">{u.email}</div></div><select className="input max-w-44" value={u.role} onChange={(e) => update(`/users/${u.id}`, { role: e.target.value }).then(load)}>{roles.map((r) => <option key={r} value={r}>{roleLabel[r]}</option>)}</select></div>)}
      </div>
    </div>
  );
}
