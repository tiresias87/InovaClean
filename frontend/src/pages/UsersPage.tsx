import { useEffect, useState } from 'react';
import { create, list, update } from '../api/resources';
import type { User } from '../types';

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
        <input className="input" placeholder="Nume complet" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
        <input className="input" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input className="input" type="password" placeholder="Parola temporara" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <select className="input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>{['admin','manager','agent','team_lead','employee'].map((r) => <option key={r}>{r}</option>)}</select>
        <button className="btn-primary">Creeaza utilizator</button>
      </form>
      <div className="card overflow-hidden">
        {users.map((u) => <div key={u.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-4"><div><b>{u.full_name}</b><div className="text-sm text-slate-400">{u.email}</div></div><select className="input max-w-44" value={u.role} onChange={(e) => update(`/users/${u.id}`, { role: e.target.value }).then(load)}>{['admin','manager','agent','team_lead','employee'].map((r) => <option key={r}>{r}</option>)}</select></div>)}
      </div>
    </div>
  );
}
