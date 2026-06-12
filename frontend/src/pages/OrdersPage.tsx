import { useEffect, useState } from 'react';
import { create, list, update } from '../api/resources';
import StatusBadge from '../components/ui/StatusBadge';
import type { Client, Order, Product } from '../types';
import { ron } from '../utils/formatters';

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [form, setForm] = useState({ client_id: '', product_id: '', quantity: 1, notes: '' });
  const load = () => { list<Order>('/orders').then(setOrders); list<Client>('/clients').then(setClients); list<Product>('/products').then(setProducts); };
  useEffect(() => { load(); }, []);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    await create('/orders', { client_id: Number(form.client_id), notes: form.notes, items: [{ product_id: Number(form.product_id), quantity: form.quantity }] });
    load();
  }
  return (
    <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
      <form onSubmit={submit} className="card grid content-start gap-2 p-4">
        <select required className="input" value={form.client_id} onChange={(e) => setForm({ ...form, client_id: e.target.value })}><option value="">Client</option>{clients.map((c) => <option key={c.id} value={c.id}>{c.company_name}</option>)}</select>
        <select required className="input" value={form.product_id} onChange={(e) => setForm({ ...form, product_id: e.target.value })}><option value="">Produs</option>{products.map((p) => <option key={p.id} value={p.id}>{p.name} · {ron(p.standard_price)}</option>)}</select>
        <input className="input" type="number" min={1} value={form.quantity} onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })} />
        <textarea className="input" placeholder="Observatii" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
        <button className="btn-primary">Creeaza comanda</button>
      </form>
      <div className="card overflow-hidden">
        {orders.map((order) => <div key={order.id} className="border-b border-line p-4"><div className="flex justify-between gap-2"><div><b>Comanda #{order.id}</b><div className="text-sm text-slate-400">{ron(order.total_value)}</div></div><StatusBadge status={order.status} /></div><select className="input mt-3 max-w-xs" value={order.status} onChange={(e) => update(`/orders/${order.id}/status`, { status: e.target.value }).then(load)}>{['preluata','in_pregatire','in_livrare','livrata','facturata'].map((s) => <option key={s}>{s}</option>)}</select></div>)}
      </div>
    </div>
  );
}

