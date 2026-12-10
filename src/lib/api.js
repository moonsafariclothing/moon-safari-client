export async function api(path, { method = 'GET', body } = {}) {
  const r = await fetch(`/api${path}`, {
    method,
    credentials: 'same-origin',
    headers: { 'X-Requested-With': 'XMLHttpRequest', ...(body ? { 'Content-Type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) {
    const e = new Error(data.error || 'Ocurrió un error. Intenta nuevamente.');
    e.status = r.status; e.field = data.field;
    throw e;
  }
  return data;
}

export const clp = (n) => '$' + Math.round(n || 0).toLocaleString('es-CL');
export const fdate = (s) => new Date(s).toLocaleString('es-CL', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export const storage = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin almacenamiento */ } },
};

/** Ejecuta la acción de pago devuelta por el servidor. */
export function runPaymentAction(action, navigate, orderPath) {
  if (!action) return navigate(orderPath);
  if (action.type === 'redirect') { window.location.href = action.url; return; }
  if (action.type === 'post') {
    const f = document.createElement('form');
    f.method = 'POST'; f.action = action.url;
    for (const [k, v] of Object.entries(action.fields)) {
      const i = document.createElement('input'); i.type = 'hidden'; i.name = k; i.value = v; f.appendChild(i);
    }
    document.body.appendChild(f); f.submit(); return;
  }
  if (action.type === 'demo') return navigate(action.url);
  navigate(orderPath + (action.type === 'error' ? '&pago=error' : ''));
}
