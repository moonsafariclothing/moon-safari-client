import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useShop } from '../context/ShopContext.jsx';
import { api, clp, storage, runPaymentAction } from '../lib/api.js';
import { Lock } from '../components/Icons.jsx';
import { Thumb } from '../components/UI.jsx';

const PAY = {
  webpay: { name: 'Webpay Plus', desc: 'Tarjetas de crédito, débito y prepago (Transbank).', logos: ['Visa', 'Mastercard', 'Redcompra', 'Amex'] },
  mercadopago: { name: 'Mercado Pago', desc: 'Tarjetas, saldo Mercado Pago y cuotas.', logos: ['Tarjetas', 'Saldo MP', 'Cuotas'] },
  flow: { name: 'Flow', desc: 'Webpay, Mach, Servipag, Khipu y más.', logos: ['Webpay', 'Mach', 'Servipag', 'Khipu'] },
  transfer: { name: 'Transferencia bancaria', desc: 'Te mostramos los datos al confirmar. Despachamos al recibir el pago.', logos: ['Todos los bancos'] },
};

function Field({ label, error, children, full }) {
  return <div className={`field ${full ? 'full' : ''}`}><label>{label}{children}</label>{error && <span className="err">{error}</span>}</div>;
}

export default function Checkout() {
  const { lines, config, clear } = useShop();
  const nav = useNavigate();
  const saved = storage.get('ms_checkout', {});
  const [f, setF] = useState({ name: '', email: '', phone: '', rut: '', region: '', comuna: '', address: '', notes: '', ...saved });
  const [method, setMethod] = useState('');
  const [payment, setPayment] = useState('');
  const [consent, setConsent] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [quote, setQuote] = useState(null);
  const [err, setErr] = useState({ msg: '', field: '' });
  const [busy, setBusy] = useState(false);
  const [hp, setHp] = useState('');
  const picked = useRef(false);

  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value, ...(k === 'region' ? { comuna: '' } : {}) }));
  const items = useMemo(() => lines.map((l) => (l.custom ? { custom: l.custom, qty: l.qty } : { id: l.id, qty: l.qty })), [lines]);
  const isRM = f.region === config?.shipping?.rm;

  useEffect(() => { if (config && !payment && config.payments[0]) setPayment(config.payments[0].id); }, [config, payment]);
  useEffect(() => {
    if (!items.length) return;
    const t = setTimeout(() => {
      api('/quote', { method: 'POST', body: { items, region: f.region, comuna: f.comuna } })
        .then((q) => {
          setQuote(q);
          setMethod((m) => {
            const still = q.options.find((o) => o.id === m);
            if (still && picked.current) return m;
            return q.options.find((o) => o.id !== 'pickup')?.id || q.options[0]?.id || '';
          });
        })
        .catch((e) => setErr({ msg: e.message, field: '' }));
    }, 200);
    return () => clearTimeout(t);
  }, [items, f.region, f.comuna]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!lines.length) return <div className="prose" style={{ textAlign: 'center' }}><h1>Tu bolsa está vacía.</h1><Link className="btn btn-dark" to="/tienda">Ver la colección</Link></div>;

  const opt = quote?.options.find((o) => o.id === method);
  const ship = opt?.cost ?? 0;
  const total = (quote?.merchandise ?? 0) + ship;

  const submit = async (e) => {
    e.preventDefault();
    setErr({ msg: '', field: '' });
    if (!method) return setErr({ msg: 'Elige un método de entrega.', field: '' });
    if (method !== 'pickup' && (!f.region || !f.comuna || f.address.trim().length < 5)) return setErr({ msg: 'Completa región, comuna y dirección.', field: 'address' });
    if (!consent) return setErr({ msg: 'Debes aceptar los términos y la política de privacidad.', field: 'consent' });
    setBusy(true);
    storage.set('ms_checkout', { name: f.name, email: f.email, phone: f.phone, region: f.region, comuna: f.comuna, address: f.address });
    try {
      const r = await api('/orders', {
        method: 'POST',
        body: {
          customer: { name: f.name, email: f.email, phone: f.phone, rut: f.rut },
          shipping: { method, region: f.region, comuna: f.comuna, address: f.address, notes: f.notes },
          items, payment, consent, marketing, website: hp,
        },
      });
      clear();
      runPaymentAction(r.action, nav, `/pedido/${r.code}?t=${r.token}`);
    } catch (ex) {
      setErr({ msg: ex.message, field: ex.field || '' });
      setBusy(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const fe = (k) => (err.field.endsWith(k) ? err.msg : '');
  const comunas = isRM && config.shipping.comunasRM.length ? config.shipping.comunasRM : null;

  return (
    <div className="wrap">
      <form className="bag-page" onSubmit={submit} noValidate>
        <div className="steps">
          <h1 className="h1">Finaliza tu compra.</h1>
          {err.msg && <div className="alert err" role="alert">{err.msg}</div>}
          <input className="hp" tabIndex={-1} autoComplete="off" value={hp} onChange={(e) => setHp(e.target.value)} aria-hidden="true" />

          <section className="step">
            <h2><span className="n">1</span>Tus datos</h2>
            <div className="fields">
              <Field label="Nombre y apellido" error={fe('name')} full><input value={f.name} onChange={set('name')} autoComplete="name" required /></Field>
              <Field label="Correo electrónico" error={fe('email')}><input type="email" value={f.email} onChange={set('email')} autoComplete="email" required /></Field>
              <Field label="Teléfono" error={fe('phone')}><input type="tel" value={f.phone} onChange={set('phone')} autoComplete="tel" placeholder="+56 9 1234 5678" required /></Field>
              <Field label="RUT (opcional, para boleta)" full><input value={f.rut} onChange={set('rut')} placeholder="12.345.678-9" /></Field>
            </div>
          </section>

          <section className="step">
            <h2><span className="n">2</span>Entrega</h2>
            <div className="fields" style={{ marginBottom: 18 }}>
              <Field label="Región"><select value={f.region} onChange={set('region')}><option value="">Selecciona tu región</option>{config?.shipping.regions.map((r) => <option key={r}>{r}</option>)}</select></Field>
              <Field label="Comuna">{comunas
                ? <select value={f.comuna} onChange={set('comuna')}><option value="">Selecciona tu comuna</option>{comunas.map((c) => <option key={c}>{c}</option>)}<option value="Otra comuna RM">Otra comuna RM</option></select>
                : <input value={f.comuna} onChange={set('comuna')} autoComplete="address-level2" />}</Field>
              <Field label="Dirección (calle, número, depto.)" error={fe('address')} full><input value={f.address} onChange={set('address')} autoComplete="street-address" /></Field>
              <Field label="Indicaciones para la entrega (opcional)" full><input value={f.notes} onChange={set('notes')} /></Field>
            </div>
            {quote?.free && <div className="alert ok small" style={{ marginBottom: 12 }}>Tu compra tiene <b>envío gratis</b>.</div>}
            {!quote?.free && quote?.missingForFree > 0 && <div className="alert info small" style={{ marginBottom: 12 }}>Agrega {clp(quote.missingForFree)} más y tu envío es <b>gratis</b>.</div>}
            <div className="options" role="radiogroup" aria-label="Método de entrega">
              {!f.region && <p className="small muted">Elige tu región para ver las opciones de despacho.</p>}
              {quote?.options.map((o) => (
                <label key={o.id} className={`option ${method === o.id ? 'on' : ''}`}>
                  <input type="radio" name="ship" checked={method === o.id} onChange={() => { picked.current = true; setMethod(o.id); }} />
                  <span className="grow"><b>{o.label}</b><small>{o.id === 'pickup' ? `${o.address} · ${o.eta}` : `${o.eta}${o.carriers ? ` · ${o.carriers.join(', ')}` : ''}`}</small></span>
                  <span className="cost">{o.cost ? clp(o.cost) : 'Gratis'}</span>
                </label>
              ))}
            </div>
          </section>

          <section className="step">
            <h2><span className="n">3</span>Pago</h2>
            <div className="options" role="radiogroup" aria-label="Medio de pago">
              {config?.payments.map(({ id, demo }) => (
                <label key={id} className={`option ${payment === id ? 'on' : ''}`}>
                  <input type="radio" name="pay" checked={payment === id} onChange={() => setPayment(id)} />
                  <span className="grow"><b>{PAY[id].name}{demo && <small> · modo prueba</small>}</b><small>{PAY[id].desc}</small><span className="pay-logos">{PAY[id].logos.map((l) => <span key={l}>{l}</span>)}</span></span>
                </label>
              ))}
            </div>
            <div style={{ display: 'grid', gap: 12, marginTop: 20 }}>
              <label className="check"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} /> <span>Acepto los <Link to="/terminos" target="_blank">términos de compra</Link> y la <Link to="/privacidad" target="_blank">política de privacidad</Link>. Mis datos se usarán para procesar y despachar este pedido.</span></label>
              <label className="check"><input type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} /> <span>Quiero recibir lanzamientos y ofertas de Moon Safari (opcional).</span></label>
            </div>
          </section>
        </div>

        <aside className="summary">
          <h2 className="h3">Resumen</h2>
          {lines.map((l) => (
            <div className="line" key={l.id}><Thumb item={l} size={56} /><div><b className="small">{l.name}</b><div className="small muted">{l.color} × {l.qty}</div></div><span className="small">{clp(l.price * l.qty)}</span></div>
          ))}
          <div className="totals">
            <div className="row"><span>Subtotal</span><span>{clp(quote?.subtotal)}</span></div>
            {quote?.discount > 0 && <div className="row disc"><span>Descuento {config.promo.percent}%</span><span>−{clp(quote.discount)}</span></div>}
            <div className="row"><span>Despacho</span><span>{opt ? (ship ? clp(ship) : 'Gratis') : '—'}</span></div>
            <div className="row total"><span>Total</span><span>{clp(total)}</span></div>
          </div>
          <button className="btn btn-dark btn-lg btn-block" disabled={busy || !quote}>{busy ? 'Procesando…' : payment === 'transfer' ? 'Confirmar pedido' : `Pagar ${clp(total)}`}</button>
          <div className="secure"><Lock /> Tus datos viajan cifrados. No guardamos datos de tarjetas.</div>
        </aside>
      </form>
    </div>
  );
}
