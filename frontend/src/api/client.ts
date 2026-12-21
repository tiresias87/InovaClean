// Online (Vercel) serverul ruleaza pe acelasi domeniu, sub /api (vezi vercel.json).
// localhost:8000 se foloseste doar cand aplicatia ruleaza local, in modul de dezvoltare.
const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:8000/api' : '/api');
const SESSION_EXPIRED_EVENT = 'inovaclean:session-expired';

export function getToken() {
  return localStorage.getItem('inovaclean_token');
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
      },
    });
  } catch {
    throw new Error(`Serverul nu raspunde (${API_URL}). Verifica conexiunea sau adresa serverului.`);
  }
  if (!response.ok) {
    const detail = await response.json().catch(() => ({}));
    if (response.status === 401) {
      localStorage.removeItem('inovaclean_token');
      localStorage.removeItem('inovaclean_user');
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
    }
    throw new Error(errorMessage(detail.detail, response.status));
  }
  return response.json();
}

// Serverul valideaza datele si, la campuri gresite, raspunde cu o lista de erori in engleza.
// Utilizatorul vede un mesaj in romana care spune ce camp trebuie corectat.
const fieldNames: Record<string, string> = {
  company_name: 'Nume companie', cui: 'CUI', phone: 'Telefon', email: 'E-mail', contact_person: 'Persoană de contact',
  billing_address: 'Adresă de facturare', full_name: 'Nume complet', password: 'Parolă', role: 'Rol', name: 'Denumire',
  license_plate: 'Nr. de înmatriculare', brand: 'Marcă', model: 'Model', current_km: 'Kilometraj', itp_expiry_date: 'ITP expiră pe',
  title: 'Titlu', client_id: 'Client', estimated_value: 'Valoare estimată', value_estimate: 'Valoare estimată',
  quantity: 'Cantitate', unit_price: 'Preț unitar', items: 'Produse', status: 'Stare', new_password: 'Parola nouă', current_password: 'Parola actuală',
  zile_facturabile_luna: 'Zile facturabile / lună', ani_amortizare: 'Ani amortizare', zile_utilizare_an: 'Zile utilizare / an',
  photo_url: 'Poza mașinii', photo_thumb: 'Poza mașinii',
};

function errorMessage(detail: unknown, status: number): string {
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail)) {
    // Mesajele scrise de noi pe server (validări de business) sunt deja în română: le arătăm direct.
    const custom = detail
      .filter((item) => item?.type === 'value_error' && typeof item?.msg === 'string')
      .map((item) => String(item.msg).replace(/^Value error,\s*/, ''));
    if (custom.length) return Array.from(new Set(custom)).join(' ');
    const fields = detail
      .map((item) => (Array.isArray(item?.loc) ? String(item.loc[item.loc.length - 1]) : ''))
      .filter(Boolean)
      .map((field) => fieldNames[field] || field);
    const unique = Array.from(new Set(fields));
    return unique.length ? `Verifică câmpurile: ${unique.join(', ')}.` : 'Unele câmpuri nu sunt completate corect.';
  }
  if (status === 404) return 'Informația cerută nu a fost găsită.';
  if (status >= 500) return `A apărut o eroare pe server (cod ${status}). Încearcă din nou.`;
  return `A apărut o eroare (cod ${status}).`;
}
