import { useEffect, useState } from 'react';
import { api } from '../api/client';

export default function SettingsPage() {
  const [settings, setSettings] = useState<Record<string, number>>({});
  useEffect(() => { api<Record<string, number>>('/settings/pricing').then(setSettings).catch(console.error); }, []);
  async function save() {
    const next = await api<Record<string, number>>('/settings/pricing', { method: 'PUT', body: JSON.stringify(settings) });
    setSettings(next);
    alert('Setari salvate.');
  }
  const keys = Object.keys(settings).filter((key) => key.startsWith('default_'));
  return (
    <div className="card p-4">
      <div className="grid gap-3 md:grid-cols-3">
        {keys.map((key) => <label key={key} className="text-xs text-slate-400">{key.replaceAll('_', ' ')}<input className="input mt-1" type="number" value={settings[key] ?? 0} onChange={(e) => setSettings({ ...settings, [key]: Number(e.target.value) })} /></label>)}
      </div>
      <button className="btn-primary mt-4" onClick={save}>Salveaza setari</button>
    </div>
  );
}

