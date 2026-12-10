import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, clp, fdate } from '../../lib/api.js';
import CapSVG from '../../components/CapSVG.jsx';

const TABS = [['dash', 'Resumen'], ['orders', 'Pedidos'], ['products', 'Productos'], ['shipping', 'Despacho'], ['payments', 'Pagos y tienda'], ['looks', 'Probador'], ['rights', 'Privacidad'], ['account', 'Cuenta']];
const STATUS = { pendiente_pago: 'Pendiente de pago', pagado: 'Pago confirmado', preparando: 'En preparación', despachado: 'Despachado', listo_retiro: 'Listo para retiro', entregado: 'Entregado', cancelado: 'Cancelado' };
const PAYN = { webpay: 'Webpay', mercadopago: 'Mercado Pago', flow: 'Flow', transfer: 'Transferencia' };

function Login({ onOk }) {
  const [user, setUser] = useState('admin');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const submit = async (e) => {
    e.preventDefault(); setErr('');
    try { onOk(await api('/admin/login', { method: 'POST', body: { user, password } })); } catch (ex) { setErr(ex.message); }
  };
  return (
    <div className="login">
      <form onSubmit={submit}>
        <div className="brand-word" style={{ textAlign: 'center', fontSize: 20 }}>Moon Safari</div>
        <p className="muted" style={{ textAlign: 'center', margin: 0 }}>Panel de administración</p>
        <div className="field"><label>Usuario<input value={user} onChange={(e) => setUser(e.target.value)} autoComplete="username" /></label></div>
        <div className="field"><label>Clave<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" /></label></div>
        {err && <div className="alert err">{err}</div>}
        <button className="btn btn-dark btn-lg">Ingresar</button>
        <Link to="/" className="small muted" style={{ textAlign: 'center' }}>Volver a la tienda</Link>
      </form>
    </div>
  );
}

function Dashboard({ go }) {
  const [s, setS] = useState(null);
  useEffect(() => { api('/admin/stats').then(setS); }, []);
  if (!s) return <p className="muted">Cargando…</p>;
  const max = Math.max(1, ...s.byDay.map((d) => d.total));
  return (
    <>
      <h1>Resumen</h1>
      <div className="kpis">
        <div className="kpi"><span>Ventas 30 días</span><b>{clp(s.revenue30)}</b></div>
        <div className="kpi"><span>Pedidos pagados 30 días</span><b>{s.orders30}</b></div>
        <div className="kpi"><span>Ticket promedio</span><b>{clp(s.avgTicket)}</b></div>
        <div className="kpi" style={{ cursor: 'pointer' }} onClick={() => go('orders')}><span>Por despachar</span><b>{s.toShip}</b></div>
      </div>
      <div className="panel">
        <h2>Ventas últimos 14 días</h2>
        <div className="bars">{s.byDay.map((d) => <div key={d.day} style={{ height: `${(d.total / max) * 100}%` }} data-v={`${d.day.slice(5)} · ${clp(d.total)}`} />)}</div>
        <div className="bars-x">{s.byDay.map((d) => <span key={d.day}>{d.day.slice(8)}</span>)}</div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 18 }}>
        <div className="panel"><h2>Más vendidos</h2>{s.top.length ? s.top.map((t) => <div className="gw" key={t.name}><span>{t.name}</span><b>{t.qty}</b></div>) : <p className="muted small">Aún no hay ventas.</p>}</div>
        <div className="panel"><h2>Stock bajo</h2>{s.lowStock.length ? s.lowStock.map((t) => <div className="gw" key={t.name}><span>{t.name}</span><b>{t.stock}</b></div>) : <p className="muted small">Todo con stock suficiente.</p>}</div>
        <div className="panel"><h2>Pasarelas</h2>{['webpay', 'mercadopago', 'flow'].map((k) => <div className="gw" key={k}><span>{PAYN[k]}</span><span className="small"><i className={s.gateways[k].configured ? 'dot-ok' : 'dot-warn'} />{s.gateways[k].configured ? s.gateways[k].mode : s.gateways.demo ? 'simulador (sin credenciales)' : 'sin credenciales'}</span></div>)}<p className="small muted" style={{ marginTop: 10 }}>{s.pendingPayment} pedidos esperan pago.</p></div>
      </div>
    </>
  );
}

function OrderModal({ o, onClose, onSaved }) {
  const [status, setStatus] = useState(o.status);
  const [carrier, setCarrier] = useState(o.shipping.carrier || '');
  const [tracking, setTracking] = useState(o.shipping.tracking || '');
  const [note, setNote] = useState('');
  const [err, setErr] = useState('');
  const save = async () => {
    setErr('');
    if (status === 'despachado' && o.shipping.method === 'courier' && !tracking) return setErr('Ingresa el número de seguimiento del courier.');
    try { onSaved(await api(`/admin/orders/${o.code}`, { method: 'PATCH', body: { status, carrier, tracking, note } })); } catch (e) { setErr(e.message); }
  };
  const label = (o) => `<html><head><title>${o.code}</title></head><body style="font-family:Arial;padding:30px"><h2 style="letter-spacing:.3em">MOON SAFARI</h2><p><b>Pedido:</b> ${o.code}</p><p><b>Destinatario:</b> ${o.customer.name}<br/><b>Teléfono:</b> ${o.customer.phone}</p><p><b>Dirección:</b> ${o.shipping.address}<br/>${o.shipping.comuna}, ${o.shipping.region}</p><p>${o.shipping.notes || ''}</p><p><b>Contenido:</b> ${o.items.map((i) => `${i.qty}x ${i.name}`).join(', ')}</p></body></html>`;
  const print = () => {
    const w = window.open('', '_blank', 'width=600,height=700');
    if (!w) return;
    const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const safe = JSON.parse(JSON.stringify(o), (k, v) => (typeof v === 'string' ? esc(v) : v));
    w.document.write(label(safe)); w.document.close(); w.focus(); w.print();
  };
  return (
    <div className="modal-scrim" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <h2>Pedido {o.code} <span className={`st ${o.status}`}>{STATUS[o.status]}</span></h2>
        <dl className="kv">
          <dt>Fecha</dt><dd>{fdate(o.createdAt)}</dd>
          <dt>Cliente</dt><dd>{o.customer.name} · {o.customer.email} · {o.customer.phone}{o.customer.rut && ` · RUT ${o.customer.rut}`}</dd>
          <dt>Entrega</dt><dd><b>{o.shipping.label}</b> ({o.shipping.cost ? clp(o.shipping.cost) : 'gratis'})<br />{o.shipping.method === 'pickup' ? o.shipping.address : `${o.shipping.address}, ${o.shipping.comuna}, ${o.shipping.region}`}{o.shipping.notes && <><br /><i>{o.shipping.notes}</i></>}</dd>
          <dt>Pago</dt><dd>{PAYN[o.payment.method]} · <b>{o.payment.status}</b>{o.payment.ref && <span className="small muted"> · {o.payment.ref}</span>}</dd>
          <dt>Productos</dt><dd>{o.items.map((i) => <div key={i.id} style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 6 }}>{i.custom && <span style={{ width: 90, flex: '0 0 90px', background: '#f5f5f7', borderRadius: 10, display: 'block' }}><CapSVG design={i.custom} /></span>}<span>{i.qty} × <b>{i.name}</b> ({i.color}) — {clp(i.total)}{i.custom && <><br /><span className="small muted">Fabricar a pedido · {i.leadTime}</span></>}</span></div>)}{o.discount > 0 && <div>Descuento −{clp(o.discount)}</div>}<b>Total {clp(o.total)}</b></dd>
        </dl>
        <div className="panel" style={{ background: 'var(--soft)', marginTop: 18 }}>
          <h2>Gestión del despacho</h2>
          <div className="fields">
            <div className="field"><label>Estado<select value={status} onChange={(e) => setStatus(e.target.value)}>{Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label></div>
            <div className="field"><label>Transportista<input value={carrier} onChange={(e) => setCarrier(e.target.value)} list="carriers" placeholder="Starken, Chilexpress…" /></label></div>
            <datalist id="carriers"><option>Starken</option><option>Chilexpress</option><option>Blue Express</option><option>Moon Safari</option></datalist>
            <div className="field"><label>N° de seguimiento<input value={tracking} onChange={(e) => setTracking(e.target.value)} /></label></div>
            <div className="field"><label>Nota interna<input value={note} onChange={(e) => setNote(e.target.value)} /></label></div>
          </div>
          <p className="small muted" style={{ marginTop: 10 }}>Al guardar se avisa al cliente por correo (si el SMTP está configurado).</p>
        </div>
        <h2 style={{ fontSize: 16, marginTop: 18 }}>Historial</h2>
        <ul className="small" style={{ paddingLeft: 18 }}>{o.events.map((e, i) => <li key={i}>{fdate(e.at)} · {STATUS[e.status]}{e.note && ` — ${e.note}`}</li>)}</ul>
        {err && <div className="alert err">{err}</div>}
        <div className="modal-actions">
          {o.shipping.method !== 'pickup' && <button className="btn btn-ghost" onClick={print}>Imprimir etiqueta</button>}
          <button className="btn btn-ghost" onClick={onClose}>Cerrar</button>
          <button className="btn btn-dark" onClick={save}>Guardar</button>
        </div>
      </div>
    </div>
  );
}

function Orders() {
  const [data, setData] = useState({ orders: [] });
  const [status, setStatus] = useState('');
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(null);
  const load = useCallback(() => api(`/admin/orders?status=${status}&q=${encodeURIComponent(q)}`).then(setData), [status, q]);
  useEffect(() => { const t = setTimeout(load, 200); return () => clearTimeout(t); }, [load]);
  return (
    <>
      <h1>Pedidos</h1>
      <div className="toolbar">
        <input className="grow" placeholder="Buscar por pedido, nombre o correo" value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={status} onChange={(e) => setStatus(e.target.value)}><option value="">Todos los estados</option>{Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <a className="btn btn-ghost" href="/api/admin/orders.csv">Exportar CSV</a>
      </div>
      <div className="panel" style={{ padding: 8 }}>
        <table className="table">
          <thead><tr><th>Pedido</th><th>Fecha</th><th>Cliente</th><th>Entrega</th><th>Pago</th><th>Total</th><th>Estado</th></tr></thead>
          <tbody>
            {data.orders.map((o) => (
              <tr key={o.code} className="click" onClick={() => setSel(o)}>
                <td data-label="Pedido"><b>{o.code}</b></td>
                <td data-label="Fecha">{fdate(o.createdAt)}</td>
                <td data-label="Cliente">{o.customer.name}</td>
                <td data-label="Entrega">{o.shipping.method === 'pickup' ? 'Retiro' : `${o.shipping.comuna}`}<div className="small muted">{o.shipping.label}</div></td>
                <td data-label="Pago">{PAYN[o.payment.method]}<div className="small muted">{o.payment.status}</div></td>
                <td data-label="Total">{clp(o.total)}</td>
                <td data-label="Estado"><span className={`st ${o.status}`}>{STATUS[o.status]}</span></td>
              </tr>
            ))}
            {!data.orders.length && <tr><td colSpan={7} className="muted" style={{ padding: 30, textAlign: 'center' }}>No hay pedidos.</td></tr>}
          </tbody>
        </table>
      </div>
      {sel && <OrderModal o={sel} onClose={() => setSel(null)} onSaved={() => { setSel(null); load(); }} />}
    </>
  );
}

const EMPTY = { name: '', slug: '', tagline: '', color: '', colorHex: '#111111', price: 24990, compareAt: null, stock: 10, active: true, featured: false, images: [], story: '', details: ['Terminación tipo gamuza, suave y aterciopelada al tacto', 'Bordado de alta densidad con relieve', 'Visera curva con costuras paralelas', 'Cierre trasero ajustable con hebilla metálica', 'Talla única ajustable'] };

function ProductModal({ p, onClose, onSaved }) {
  const [f, setF] = useState({ ...EMPTY, ...p, details: (p?.details || EMPTY.details).join('\n'), spin: (p?.spin || []).join('\n'), cutout: p?.cutout || '', macro: p?.macro || '', lens: p?.lens || '' });
  const [err, setErr] = useState('');
  const [up, setUp] = useState(false);
  const set = (k, num) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : num ? (e.target.value === '' ? null : Number(e.target.value)) : e.target.value });
  const upload = (e) => {
    const file = e.target.files?.[0]; if (!file) return;
    if (file.size > 6 * 1024 * 1024) return setErr('La imagen supera 6 MB.');
    const rd = new FileReader();
    rd.onload = async () => {
      setUp(true);
      try { const r = await api('/admin/upload', { method: 'POST', body: { name: file.name, data: rd.result } }); setF((x) => ({ ...x, images: [...x.images, r.url] })); } catch (ex) { setErr(ex.message); }
      setUp(false);
    };
    rd.readAsDataURL(file);
  };
  const save = async () => {
    setErr('');
    const body = { ...f, slug: f.slug || f.name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), details: f.details.split('\n').map((x) => x.trim()).filter(Boolean), compareAt: f.compareAt || null, spin: f.spin.split('\n').map((x) => x.trim()).filter(Boolean), cutout: f.cutout.trim() || null, lens: f.lens.trim() || null, macro: f.macro.trim() || null, macroHd: f.macro.trim() ? (f.macroHd || null) : null };
    delete body.id; delete body.createdAt;
    try { onSaved(await api(p?.id ? `/admin/products/${p.id}` : '/admin/products', { method: p?.id ? 'PUT' : 'POST', body })); } catch (ex) { setErr(ex.message); }
  };
  return (
    <div className="modal-scrim" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <h2>{p?.id ? `Editar ${p.name}` : 'Nuevo jockey'}</h2>
        <div className="fields">
          <div className="field"><label>Nombre<input value={f.name} onChange={set('name')} /></label></div>
          <div className="field"><label>Slug (URL)<input value={f.slug} onChange={set('slug')} placeholder="se genera solo" /></label></div>
          <div className="field full"><label>Frase<input value={f.tagline} onChange={set('tagline')} /></label></div>
          <div className="field"><label>Color<input value={f.color} onChange={set('color')} /></label></div>
          <div className="field"><label>Tono del color<input type="color" value={f.colorHex} onChange={set('colorHex')} style={{ padding: 4 }} /></label></div>
          <div className="field"><label>Precio (CLP)<input type="number" min="1" value={f.price ?? ''} onChange={set('price', true)} /></label></div>
          <div className="field"><label>Precio anterior (opcional, muestra oferta)<input type="number" min="0" value={f.compareAt ?? ''} onChange={set('compareAt', true)} /></label></div>
          <div className="field"><label>Stock<input type="number" min="0" value={f.stock ?? ''} onChange={set('stock', true)} /></label></div>
          <div className="field" style={{ alignContent: 'end', gap: 10 }}>
            <label className="switch"><input type="checkbox" checked={f.active} onChange={set('active')} /> Visible en la tienda</label>
            <label className="switch"><input type="checkbox" checked={f.featured} onChange={set('featured')} /> Destacado</label>
          </div>
          <div className="field full"><label>Historia<textarea value={f.story} onChange={set('story')} /></label></div>
          <div className="field full"><label>Detalles (uno por línea)<textarea value={f.details} onChange={set('details')} /></label></div>
          <div className="field"><label>Recorte para el giro 3D (PNG/WEBP sin fondo)<input value={f.cutout} onChange={set('cutout')} placeholder="/img/romantic-cutout.webp" /></label></div>
          <div className="field"><label>Foto macro del bordado (lupa)<input value={f.macro} onChange={set('macro')} placeholder="/img/romantic-macro.webp" /></label></div>
          <div className="field full"><label>Foto con modelo para el lente de vidrio<input value={f.lens} onChange={set('lens')} placeholder="/img/romantic-3.webp" /></label></div>
          <div className="field full"><label>Giro 360° real: rutas de 24 a 36 fotos en orden, una por línea (opcional)<textarea value={f.spin} onChange={set('spin')} placeholder={'/uploads/giro-01.webp\n/uploads/giro-02.webp\n…'} /></label></div>
          <div className="field full"><span style={{ fontSize: 13, fontWeight: 500 }}>Fotos (la primera es la principal)</span>
            <div className="img-pick">
              {f.images.map((src, i) => <div className="im" key={src}><img src={src} alt="" /><button onClick={() => setF({ ...f, images: f.images.filter((_, j) => j !== i) })} aria-label="Quitar">×</button></div>)}
              <label className="add">{up ? '…' : '+'}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={upload} hidden /></label>
            </div>
          </div>
        </div>
        {err && <div className="alert err" style={{ marginTop: 14 }}>{err}</div>}
        <div className="modal-actions"><button className="btn btn-ghost" onClick={onClose}>Cancelar</button><button className="btn btn-dark" onClick={save}>Guardar</button></div>
      </div>
    </div>
  );
}

function Products() {
  const [list, setList] = useState([]);
  const [sel, setSel] = useState(undefined);
  const [price, setPrice] = useState('');
  const [msg, setMsg] = useState('');
  const load = () => api('/admin/products').then(setList);
  useEffect(() => { load(); }, []);
  const priceAll = async () => {
    const n = Number(price); if (!n) return;
    if (!window.confirm(`¿Aplicar ${clp(n)} a todos los jockeys?`)) return;
    await api('/admin/products/price-all', { method: 'POST', body: { price: n } }); setMsg('Precio aplicado a toda la colección.'); load();
  };
  const del = async (p) => { if (window.confirm(`¿Eliminar ${p.name}? Esta acción no se puede deshacer.`)) { await api(`/admin/products/${p.id}`, { method: 'DELETE' }); load(); } };
  return (
    <>
      <h1>Productos</h1>
      <div className="toolbar">
        <button className="btn btn-dark" onClick={() => setSel(null)}>Nuevo jockey</button>
        <span className="grow" />
        <input type="number" placeholder="Precio único, ej: 24990" value={price} onChange={(e) => setPrice(e.target.value)} style={{ width: 210 }} />
        <button className="btn btn-ghost" onClick={priceAll}>Aplicar a todos</button>
      </div>
      {msg && <div className="alert ok" style={{ marginBottom: 12 }}>{msg}</div>}
      <div className="panel" style={{ padding: 8 }}>
        <table className="table">
          <thead><tr><th></th><th>Jockey</th><th>Color</th><th>Precio</th><th>Stock</th><th>Estado</th><th></th></tr></thead>
          <tbody>{list.map((p) => (
            <tr key={p.id}>
              <td data-label=""><img src={p.images[0]} alt="" style={{ width: 52, height: 52, borderRadius: 10, objectFit: 'cover' }} /></td>
              <td data-label="Jockey"><b>{p.name}</b>{p.featured && <div className="small muted">Destacado</div>}</td>
              <td data-label="Color"><i className="swatch" style={{ background: p.colorHex }} />{p.color}</td>
              <td data-label="Precio">{clp(p.price)}</td>
              <td data-label="Stock" style={{ color: p.stock <= 5 ? 'var(--warn)' : undefined, fontWeight: p.stock <= 5 ? 600 : 400 }}>{p.stock}</td>
              <td data-label="Estado"><span className={`st ${p.active ? 'entregado' : 'cancelado'}`}>{p.active ? 'Visible' : 'Oculto'}</span></td>
              <td data-label=""><button className="link" onClick={() => setSel(p)} style={{ fontSize: 14 }}>Editar</button> <button className="small muted" onClick={() => del(p)} style={{ marginLeft: 10 }}>Eliminar</button></td>
            </tr>
          ))}</tbody>
        </table>
      </div>
      {sel !== undefined && <ProductModal p={sel} onClose={() => setSel(undefined)} onSaved={() => { setSel(undefined); load(); }} />}
    </>
  );
}

function useSettings() {
  const [s, setS] = useState(null);
  const [gw, setGw] = useState(null);
  const [msg, setMsg] = useState({ t: '', ok: true });
  useEffect(() => { api('/admin/settings').then((d) => { setS(d.settings); setGw(d.gateways); }); }, []);
  const save = async () => {
    try { setS(await api('/admin/settings', { method: 'PUT', body: s })); setMsg({ t: 'Cambios guardados.', ok: true }); }
    catch (e) { setMsg({ t: e.message, ok: false }); }
    setTimeout(() => setMsg({ t: '', ok: true }), 3500);
  };
  const up = (path, v) => setS((x) => { const n = structuredClone(x); const ks = path.split('.'); let o = n; ks.slice(0, -1).forEach((k) => { o = o[k]; }); o[ks.at(-1)] = v; return n; });
  return { s, gw, up, save, msg };
}

const SaveBar = ({ save, msg }) => (
  <div className="toolbar" style={{ position: 'sticky', bottom: 0, background: 'var(--soft)', padding: '12px 0' }}>
    <button className="btn btn-dark" onClick={save}>Guardar cambios</button>
    {msg.t && <span className={`alert ${msg.ok ? 'ok' : 'err'}`} style={{ padding: '8px 14px' }}>{msg.t}</span>}
  </div>
);

function Rates({ obj, onChange }) {
  return (
    <div className="rate-grid">
      {Object.entries(obj).map(([k, v]) => (
        <label className="rate" key={k}><span>{k}</span><input type="number" min="0" value={v} onChange={(e) => onChange({ ...obj, [k]: Number(e.target.value || 0) })} /></label>
      ))}
    </div>
  );
}

function Shipping() {
  const { s, up, save, msg } = useSettings();
  const [newC, setNewC] = useState('');
  if (!s) return <p className="muted">Cargando…</p>;
  const sh = s.shipping;
  return (
    <>
      <h1>Despacho</h1>
      <div className="panel">
        <h2>Envío gratis</h2>
        <div className="fields"><div className="field"><label>Gratis desde (CLP, 0 = desactivado)<input type="number" min="0" value={sh.freeThreshold} onChange={(e) => up('shipping.freeThreshold', Number(e.target.value || 0))} /></label></div></div>
      </div>
      <div className="panel">
        <h2>Envío propio en Santiago (por comuna)</h2>
        <label className="switch" style={{ marginBottom: 14 }}><input type="checkbox" checked={sh.rm.enabled} onChange={(e) => up('shipping.rm.enabled', e.target.checked)} /> Activo</label>
        <div className="fields" style={{ marginBottom: 14 }}>
          <div className="field"><label>Nombre visible<input value={sh.rm.label} onChange={(e) => up('shipping.rm.label', e.target.value)} /></label></div>
          <div className="field"><label>Plazo<input value={sh.rm.eta} onChange={(e) => up('shipping.rm.eta', e.target.value)} /></label></div>
        </div>
        <Rates obj={sh.rm.comunas} onChange={(v) => up('shipping.rm.comunas', v)} />
        <div className="toolbar" style={{ marginTop: 12 }}>
          <input placeholder="Agregar comuna" value={newC} onChange={(e) => setNewC(e.target.value)} />
          <button className="btn btn-ghost" onClick={() => { if (newC.trim()) { up('shipping.rm.comunas', { ...sh.rm.comunas, [newC.trim()]: 3990 }); setNewC(''); } }}>Agregar</button>
        </div>
      </div>
      <div className="panel">
        <h2>Courier por región</h2>
        <label className="switch" style={{ marginBottom: 14 }}><input type="checkbox" checked={sh.courier.enabled} onChange={(e) => up('shipping.courier.enabled', e.target.checked)} /> Activo</label>
        <div className="fields" style={{ marginBottom: 14 }}>
          <div className="field"><label>Nombre visible<input value={sh.courier.label} onChange={(e) => up('shipping.courier.label', e.target.value)} /></label></div>
          <div className="field"><label>Plazo<input value={sh.courier.eta} onChange={(e) => up('shipping.courier.eta', e.target.value)} /></label></div>
          <div className="field full"><label>Transportistas (separados por coma)<input value={sh.courier.carriers.join(', ')} onChange={(e) => up('shipping.courier.carriers', e.target.value.split(',').map((x) => x.trim()).filter(Boolean))} /></label></div>
        </div>
        <Rates obj={sh.courier.regions} onChange={(v) => up('shipping.courier.regions', v)} />
      </div>
      <div className="panel">
        <h2>Retiro en tienda</h2>
        <label className="switch" style={{ marginBottom: 14 }}><input type="checkbox" checked={sh.pickup.enabled} onChange={(e) => up('shipping.pickup.enabled', e.target.checked)} /> Activo</label>
        <div className="fields">
          <div className="field full"><label>Dirección<input value={sh.pickup.address} onChange={(e) => up('shipping.pickup.address', e.target.value)} /></label></div>
          <div className="field full"><label>Horario<input value={sh.pickup.hours} onChange={(e) => up('shipping.pickup.hours', e.target.value)} /></label></div>
        </div>
      </div>
      <SaveBar save={save} msg={msg} />
    </>
  );
}

function Payments() {
  const { s, gw, up, save, msg } = useSettings();
  if (!s) return <p className="muted">Cargando…</p>;
  const t = s.payments.transfer;
  return (
    <>
      <h1>Pagos y tienda</h1>
      <div className="panel">
        <h2>Medios de pago</h2>
        {['webpay', 'mercadopago', 'flow'].map((k) => (
          <div className="gw" key={k}>
            <label className="switch"><input type="checkbox" checked={s.payments[k].enabled} onChange={(e) => up(`payments.${k}.enabled`, e.target.checked)} /> {PAYN[k]}</label>
            <span className="small"><i className={gw[k].configured ? 'dot-ok' : 'dot-warn'} />{gw[k].configured ? gw[k].mode : gw.demo ? 'Sin credenciales: se usa el simulador' : 'Sin credenciales: oculto en la tienda'}</span>
          </div>
        ))}
        <p className="small muted" style={{ marginTop: 12 }}>Las credenciales se configuran en el archivo <code>.env</code> del servidor (no se guardan en el panel, por seguridad). Ver LEEME.md.</p>
      </div>
      <div className="panel">
        <h2>Transferencia bancaria</h2>
        <label className="switch" style={{ marginBottom: 14 }}><input type="checkbox" checked={t.enabled} onChange={(e) => up('payments.transfer.enabled', e.target.checked)} /> Activa</label>
        <div className="fields">
          {[['bank', 'Banco'], ['type', 'Tipo de cuenta'], ['number', 'N° de cuenta'], ['rut', 'RUT'], ['holder', 'Titular'], ['email', 'Correo para comprobantes']].map(([k, l]) => (
            <div className="field" key={k}><label>{l}<input value={t[k]} onChange={(e) => up(`payments.transfer.${k}`, e.target.value)} /></label></div>
          ))}
        </div>
      </div>
      <div className="panel">
        <h2>Promoción y avisos</h2>
        <label className="switch" style={{ marginBottom: 14 }}><input type="checkbox" checked={s.promo.enabled} onChange={(e) => up('promo.enabled', e.target.checked)} /> Promoción por cantidad activa</label>
        <div className="fields">
          <div className="field"><label>Desde (unidades)<input type="number" min="2" value={s.promo.minQty} onChange={(e) => up('promo.minQty', Number(e.target.value || 2))} /></label></div>
          <div className="field"><label>Descuento (%)<input type="number" min="1" max="90" value={s.promo.percent} onChange={(e) => up('promo.percent', Number(e.target.value || 1))} /></label></div>
          <div className="field full"><label>Texto de la promoción<input value={s.promo.label} onChange={(e) => up('promo.label', e.target.value)} /></label></div>
          <div className="field full"><label>Barra de anuncio superior<input value={s.announcement} onChange={(e) => up('announcement', e.target.value)} /></label></div>
          <div className="field"><label>Mostrar "últimas unidades" con stock ≤<input type="number" min="0" value={s.lowStockAt} onChange={(e) => up('lowStockAt', Number(e.target.value || 0))} /></label></div>
        </div>
      </div>
      {s.custom && (
        <div className="panel">
          <h2>Jockey personalizado (Luna)</h2>
          <label className="switch" style={{ marginBottom: 14 }}><input type="checkbox" checked={s.custom.enabled} onChange={(e) => up('custom.enabled', e.target.checked)} /> Creador de jockeys activo</label>
          <div className="fields">
            <div className="field"><label>Precio (CLP)<input type="number" min="1" value={s.custom.price} onChange={(e) => up('custom.price', Number(e.target.value || 1))} /></label></div>
            <div className="field"><label>Plazo de fabricación<input value={s.custom.leadTime} onChange={(e) => up('custom.leadTime', e.target.value)} /></label></div>
            <div className="field full"><label>Nombre en la bolsa<input value={s.custom.label} onChange={(e) => up('custom.label', e.target.value)} /></label></div>
          </div>
        </div>
      )}
      <div className="panel">
        <h2>Datos de la tienda</h2>
        <div className="fields">
          <div className="field"><label>Nombre<input value={s.store.name} onChange={(e) => up('store.name', e.target.value)} /></label></div>
          <div className="field"><label>Eslogan<input value={s.store.slogan} onChange={(e) => up('store.slogan', e.target.value)} /></label></div>
          <div className="field"><label>Correo de contacto<input value={s.store.email} onChange={(e) => up('store.email', e.target.value)} /></label></div>
          <div className="field"><label>WhatsApp (ej: 56912345678)<input value={s.store.whatsapp} onChange={(e) => up('store.whatsapp', e.target.value.replace(/\D/g, ''))} /></label></div>
          <div className="field"><label>Instagram<input value={s.store.instagram} onChange={(e) => up('store.instagram', e.target.value)} /></label></div>
        </div>
      </div>
      <SaveBar save={save} msg={msg} />
    </>
  );
}

function LooksAdmin() {
  const { s, up, save, msg } = useSettings();
  const [prods, setProds] = useState([]);
  useEffect(() => { api('/admin/products').then(setProds); }, []);
  if (!s) return <p className="muted">Cargando…</p>;
  const looks = s.looks || [];
  const setLook = (i, k, v) => { const n = looks.map((l, j) => (j === i ? { ...l, [k]: v } : l)); if (k === 'slug') { const p = prods.find((x) => x.slug === v); n[i].image = p?.images.find((im) => !/studio|cutout/.test(im)) || p?.images[0] || ''; } up('looks', n); };
  const allImgs = [...new Set(prods.flatMap((p) => p.images))];
  return (
    <>
      <h1>Probador (8 looks)</h1>
      <div className="panel">
        <p className="small muted" style={{ marginTop: 0 }}>Los looks aparecen en fila en la portada. Elige el jockey y la foto con modelo de cada uno. Puedes subir fotos nuevas desde Productos.</p>
        {looks.map((l, i) => (
          <div key={i} className="gw" style={{ alignItems: 'center' }}>
            <img src={l.image} alt="" style={{ width: 56, height: 70, objectFit: 'cover', borderRadius: 10 }} />
            <b style={{ width: 70 }}>Look {String(i + 1).padStart(2, '0')}</b>
            <select value={l.slug} onChange={(e) => setLook(i, 'slug', e.target.value)} style={{ height: 40, borderRadius: 10, border: '1px solid #c7c7cc', padding: '0 10px' }}>
              {prods.map((p) => <option key={p.slug} value={p.slug}>{p.name}</option>)}
            </select>
            <select value={l.image} onChange={(e) => setLook(i, 'image', e.target.value)} style={{ height: 40, borderRadius: 10, border: '1px solid #c7c7cc', padding: '0 10px', maxWidth: 220 }}>
              {allImgs.map((im) => <option key={im} value={im}>{im.split('/').pop()}</option>)}
            </select>
            <input value={l.title || ''} onChange={(e) => setLook(i, 'title', e.target.value)} placeholder="Título (ej: Ciudad)" style={{ height: 40, borderRadius: 10, border: '1px solid #c7c7cc', padding: '0 10px', width: 160 }} />
            <button className="small muted" onClick={() => up('looks', looks.filter((_, j) => j !== i))}>Quitar</button>
          </div>
        ))}
        {looks.length < 8 && prods[0] && <button className="btn btn-ghost" style={{ marginTop: 12 }} onClick={() => up('looks', [...looks, { slug: prods[0].slug, image: prods[0].images[0], title: '' }])}>Agregar look</button>}
      </div>
      <SaveBar save={save} msg={msg} />
    </>
  );
}

function Rights() {
  const [list, setList] = useState([]);
  const [audit, setAudit] = useState([]);
  const load = () => { api('/admin/rights').then(setList); api('/admin/audit').then(setAudit); };
  useEffect(load, []);
  const set = async (t, status) => { await api(`/admin/rights/${t}`, { method: 'PATCH', body: { status } }); load(); };
  return (
    <>
      <h1>Privacidad (Ley 21.719)</h1>
      <div className="panel">
        <h2>Solicitudes de derechos</h2>
        <table className="table"><thead><tr><th>Ticket</th><th>Fecha</th><th>Titular</th><th>Derecho</th><th>Estado</th></tr></thead>
          <tbody>{list.map((r) => (
            <tr key={r.ticket}><td data-label="Ticket"><b>{r.ticket}</b></td><td data-label="Fecha">{fdate(r.createdAt)}</td><td data-label="Titular">{r.name}<div className="small muted">{r.email}</div></td><td data-label="Derecho">{r.type}<div className="small muted">{r.detail}</div></td>
              <td data-label="Estado"><select value={r.status} onChange={(e) => set(r.ticket, e.target.value)}><option value="recibida">Recibida</option><option value="en_proceso">En proceso</option><option value="respondida">Respondida</option></select></td></tr>
          ))}{!list.length && <tr><td colSpan={5} className="muted">Sin solicitudes.</td></tr>}</tbody></table>
      </div>
      <div className="panel">
        <h2>Registro de actividad</h2>
        <table className="table"><tbody>{audit.slice(0, 60).map((a, i) => <tr key={i}><td data-label="Fecha">{fdate(a.at)}</td><td data-label="Usuario">{a.actor}</td><td data-label="Acción">{a.action}</td><td data-label="Detalle" className="small muted">{a.detail}</td></tr>)}</tbody></table>
      </div>
    </>
  );
}

function Account({ me, onChanged }) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [msg, setMsg] = useState({ t: '', ok: true });
  const submit = async (e) => {
    e.preventDefault();
    try { await api('/admin/password', { method: 'POST', body: { current, next } }); setMsg({ t: 'Clave actualizada.', ok: true }); setCurrent(''); setNext(''); onChanged(); }
    catch (ex) { setMsg({ t: ex.message, ok: false }); }
  };
  return (
    <>
      <h1>Cuenta</h1>
      {me.mustChange && <div className="alert err" style={{ marginBottom: 16 }}>Estás usando la clave inicial. Cámbiala ahora.</div>}
      <form className="panel" onSubmit={submit} style={{ maxWidth: 480, display: 'grid', gap: 14 }}>
        <h2>Cambiar clave</h2>
        <div className="field"><label>Clave actual<input type="password" value={current} onChange={(e) => setCurrent(e.target.value)} autoComplete="current-password" /></label></div>
        <div className="field"><label>Nueva clave (mín. 10 caracteres)<input type="password" value={next} onChange={(e) => setNext(e.target.value)} autoComplete="new-password" /></label></div>
        {msg.t && <div className={`alert ${msg.ok ? 'ok' : 'err'}`}>{msg.t}</div>}
        <button className="btn btn-dark">Guardar</button>
      </form>
    </>
  );
}

export default function AdminApp() {
  const [me, setMe] = useState(undefined);
  const [tab, setTab] = useState('dash');
  const check = () => api('/admin/me').then(setMe).catch(() => setMe(null));
  useEffect(() => { check(); document.title = 'Admin · Moon Safari'; }, []);
  useEffect(() => { if (me?.mustChange) setTab('account'); }, [me?.mustChange]);
  if (me === undefined) return null;
  if (!me) return <Login onOk={setMe} />;
  const logout = async () => { await api('/admin/logout', { method: 'POST' }); setMe(null); };
  const View = { dash: () => <Dashboard go={setTab} />, orders: Orders, products: Products, shipping: Shipping, payments: Payments, looks: LooksAdmin, rights: Rights, account: () => <Account me={me} onChanged={check} /> }[tab];
  return (
    <div className="admin">
      <div className="admin-top"><span className="nav-logo">MOON SAFARI</span><div style={{ display: 'flex', gap: 16, alignItems: 'center', fontSize: 14 }}><Link to="/" target="_blank">Ver tienda</Link><button onClick={logout}>Salir</button></div></div>
      <div className="admin-shell">
        <nav className="admin-side">{TABS.map(([k, l]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}</nav>
        <main className="admin-main"><View /></main>
      </div>
    </div>
  );
}
