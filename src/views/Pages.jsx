import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { api, clp } from '../lib/api.js';
import { useShop } from '../context/ShopContext.jsx';
import { Timeline } from './Order.jsx';

export function PayDemo() {
  const { code } = useParams();
  const [sp] = useSearchParams();
  const t = sp.get('t');
  const nav = useNavigate();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const go = async (approve) => {
    setBusy(true);
    try { await api(`/payments/demo/${code}`, { method: 'POST', body: { t, approve } }); nav(`/pedido/${code}?t=${t}&pago=${approve ? 'ok' : 'rechazado'}`); }
    catch (e) { setErr(e.message); setBusy(false); }
  };
  return (
    <div className="prose" style={{ textAlign: 'center' }}>
      <p className="eyebrow">Modo prueba</p>
      <h1>Simulador de pago</h1>
      <p>Esta pasarela aún no tiene credenciales. Cuando se configuren en el servidor, aquí se abrirá el pago real.</p>
      {err && <div className="alert err">{err}</div>}
      <div className="cta-row">
        <button className="btn btn-dark btn-lg" disabled={busy} onClick={() => go(true)}>Simular pago aprobado</button>
        <button className="btn btn-ghost btn-lg" disabled={busy} onClick={() => go(false)}>Simular rechazo</button>
      </div>
    </div>
  );
}

export function Track() {
  const [code, setCode] = useState('');
  const [email, setEmail] = useState('');
  const [o, setO] = useState(null);
  const [err, setErr] = useState('');
  const submit = async (e) => {
    e.preventDefault(); setErr(''); setO(null);
    try { setO(await api(`/track?code=${encodeURIComponent(code)}&email=${encodeURIComponent(email)}`)); }
    catch (ex) { setErr(ex.message); }
  };
  return (
    <div className="order-page">
      <h1 className="h1" style={{ textAlign: 'center' }}>Sigue tu pedido.</h1>
      <p className="lead" style={{ textAlign: 'center', margin: '10px 0 30px' }}>Ingresa tu número de pedido y el correo con que compraste.</p>
      <form onSubmit={submit} className="card-box" style={{ display: 'grid', gap: 14 }}>
        <div className="fields">
          <div className="field"><label>N° de pedido<input value={code} onChange={(e) => setCode(e.target.value)} placeholder="MS-1001" required /></label></div>
          <div className="field"><label>Correo<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label></div>
        </div>
        <button className="btn btn-dark btn-lg">Buscar</button>
        {err && <div className="alert err">{err}</div>}
      </form>
      {o && <div className="card-box"><h2 className="h3" style={{ marginBottom: 18 }}>Pedido {o.code} · {clp(o.total)}</h2><Timeline o={o} /></div>}
    </div>
  );
}

export function Privacy() {
  const { config } = useShop();
  const mail = config?.store?.email || 'ventas@moonsafari.cl';
  return (
    <article className="prose">
      <p className="draft">Borrador preparado para la Ley 19.628 modificada por la Ley 21.719. Debe ser revisado por un abogado antes de publicarse.</p>
      <h1>Política de privacidad</h1>
      <h2>Quién es responsable</h2><p>Moon Safari es responsable del tratamiento de los datos que entregas al comprar en este sitio. Contacto: <a href={`mailto:${mail}`}>{mail}</a>.</p>
      <h2>Qué datos tratamos y para qué</h2>
      <ul><li><b>Compra y despacho:</b> nombre, correo, teléfono, RUT (opcional) y dirección. Base: ejecución del contrato de compraventa.</li><li><b>Pago:</b> lo procesan Transbank (Webpay), Mercado Pago o Flow. No almacenamos datos de tarjetas.</li><li><b>Marketing:</b> solo si marcas la casilla opcional. Puedes retirar tu consentimiento cuando quieras.</li><li><b>Seguridad:</b> registros técnicos mínimos; la IP se guarda en forma seudonimizada (hash).</li></ul>
      <h2>Con quién los compartimos</h2><p>Con la pasarela de pago que elijas y la empresa de despacho (Starken, Chilexpress, Blue Express u otra) solo para entregar tu pedido.</p>
      <h2>Cuánto tiempo los guardamos</h2><p>Los datos de compras pagadas se conservan por el plazo que exige la normativa tributaria. Los pedidos no pagados se anonimizan a los 30 días.</p>
      <h2>Tus derechos</h2><p>Puedes solicitar acceso, rectificación, supresión, oposición, portabilidad y bloqueo de tus datos en <Link to="/derechos">este formulario</Link>. Te responderemos dentro de los plazos legales.</p>
      <h2>Cookies y almacenamiento</h2><p>Usamos almacenamiento esencial del navegador para tu bolsa de compras. No usamos cookies de medición sin tu consentimiento.</p>
      <p className="small muted">Versión privacidad-v1</p>
    </article>
  );
}

export function Terms() {
  const { config } = useShop();
  const s = config?.shipping;
  return (
    <article className="prose">
      <p className="draft">Borrador para revisión legal. Ajusta plazos y condiciones a la política real de la tienda.</p>
      <h1>Envíos, cambios y devoluciones</h1>
      <h2>Despacho</h2>
      <ul>
        <li><b>Santiago:</b> envío propio por comuna, 24 a 48 horas hábiles desde la confirmación del pago.</li>
        <li><b>Regiones:</b> courier a domicilio ({s?.carriers?.join(', ') || 'Starken, Chilexpress o Blue Express'}), 2 a 5 días hábiles.</li>
        {s?.pickup && <li><b>Retiro en tienda:</b> {s.pickup.address}. {s.pickup.hours}.</li>}
        {s?.freeThreshold > 0 && <li><b>Envío gratis</b> en compras sobre {clp(s.freeThreshold)}.</li>}
        <li>Al despachar te enviamos el número de seguimiento por correo. También puedes revisar tu pedido en <Link to="/seguimiento">Seguimiento</Link>.</li>
      </ul>
      <h2>Cambios</h2><p>Puedes solicitar un cambio con el producto sin uso, con etiquetas y en su empaque original. Escríbenos con tu número de pedido.</p>
      <h2>Derecho a retracto</h2><p>En compras a distancia aplica el derecho a retracto establecido en la Ley 19.496 sobre Protección de los Derechos de los Consumidores, en los términos y plazos que esta señala.</p>
      <h2>Garantía legal</h2><p>Si el producto presenta una falla de fabricación, aplica la garantía legal: puedes optar por el cambio, la reparación o la devolución del dinero dentro del plazo legal.</p>
      <h2>Precios y pagos</h2><p>Los precios están en pesos chilenos e incluyen IVA. El pedido se confirma una vez aprobado el pago.</p>
    </article>
  );
}

export function Rights() {
  const [f, setF] = useState({ name: '', email: '', type: 'acceso', detail: '', consent: false, website: '' });
  const [ok, setOk] = useState('');
  const [err, setErr] = useState('');
  const submit = async (e) => {
    e.preventDefault(); setErr('');
    try { const r = await api('/rights', { method: 'POST', body: f }); setOk(r.ticket); }
    catch (ex) { setErr(ex.message); }
  };
  if (ok) return <div className="prose"><h1>Solicitud recibida.</h1><p>Tu número de seguimiento es <b>{ok}</b>. Te responderemos al correo indicado dentro de los plazos legales.</p></div>;
  return (
    <div className="prose">
      <h1>Ejercer mis derechos</h1>
      <p>Solicita acceso, rectificación, supresión, oposición, portabilidad o bloqueo de tus datos personales.</p>
      <form onSubmit={submit} style={{ display: 'grid', gap: 14, marginTop: 20 }}>
        <input className="hp" tabIndex={-1} autoComplete="off" value={f.website} onChange={(e) => setF({ ...f, website: e.target.value })} aria-hidden="true" />
        <div className="field"><label>Nombre<input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required /></label></div>
        <div className="field"><label>Correo<input type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required /></label></div>
        <div className="field"><label>Derecho<select value={f.type} onChange={(e) => setF({ ...f, type: e.target.value })}>{['acceso', 'rectificacion', 'supresion', 'oposicion', 'portabilidad', 'bloqueo'].map((x) => <option key={x} value={x}>{x[0].toUpperCase() + x.slice(1).replace('cion', 'ción')}</option>)}</select></label></div>
        <div className="field"><label>Detalle<textarea value={f.detail} onChange={(e) => setF({ ...f, detail: e.target.value })} /></label></div>
        <label className="check"><input type="checkbox" checked={f.consent} onChange={(e) => setF({ ...f, consent: e.target.checked })} /> Declaro ser el titular de los datos o su representante legal.</label>
        {err && <div className="alert err">{err}</div>}
        <button className="btn btn-dark btn-lg">Enviar solicitud</button>
      </form>
    </div>
  );
}

export function NotFound() {
  return <div className="prose" style={{ textAlign: 'center' }}><h1>Esta página se perdió en la noche.</h1><Link className="btn btn-dark" to="/">Volver al inicio</Link></div>;
}
