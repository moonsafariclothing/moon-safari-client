import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useShop } from '../context/ShopContext.jsx';
import { api, clp, storage, runPaymentAction } from '../lib/api.js';
import { Lock } from '../components/Icons.jsx';
import { Thumb } from '../components/UI.jsx';

function Field({ label, error, children, full }) {
  return <div className={`field ${full ? 'full' : ''}`}><label>{label}{children}</label>{error && <span className="err">{error}</span>}</div>;
}

export default function Checkout() {
  const { lines, config, clear } = useShop();
  const { t } = useTranslation();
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

  const PAY = {
    webpay: { name: t('checkout.pay_webpay'), desc: t('checkout.pay_webpay_desc'), logos: ['Visa', 'Mastercard', 'Redcompra', 'Amex'] },
    mercadopago: { name: t('checkout.pay_mercadopago'), desc: t('checkout.pay_mercadopago_desc'), logos: ['Tarjetas', 'Saldo MP', 'Cuotas'] },
    flow: { name: t('checkout.pay_flow'), desc: t('checkout.pay_flow_desc'), logos: ['Webpay', 'Mach', 'Servipag', 'Khipu'] },
    transfer: { name: t('checkout.pay_transfer'), desc: t('checkout.pay_transfer_desc'), logos: ['Todos los bancos'] },
  };

  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value, ...(k === 'region' ? { comuna: '' } : {}) }));
  const items = useMemo(() => lines.map((l) => (l.custom ? { custom: l.custom, qty: l.qty } : { id: l.id, qty: l.qty })), [lines]);
  const isRM = f.region === config?.shipping?.rm;

  useEffect(() => { if (config && !payment && config.payments[0]) setPayment(config.payments[0].id); }, [config, payment]);
  useEffect(() => {
    if (!items.length) return;
    const timer = setTimeout(() => {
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
    return () => clearTimeout(timer);
  }, [items, f.region, f.comuna]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!lines.length) return <div className="prose" style={{ textAlign: 'center' }}><h1>{t('checkout.empty')}</h1><Link className="btn btn-dark" to="/tienda">{t('checkout.viewCollection')}</Link></div>;

  const opt = quote?.options.find((o) => o.id === method);
  const ship = opt?.cost ?? 0;
  const total = (quote?.merchandise ?? 0) + ship;

  const submit = async (e) => {
    e.preventDefault();
    setErr({ msg: '', field: '' });
    if (!method) return setErr({ msg: t('checkout.errorDelivery'), field: '' });
    if (method !== 'pickup' && (!f.region || !f.comuna || f.address.trim().length < 5)) return setErr({ msg: t('checkout.errorAddress'), field: 'address' });
    if (!consent) return setErr({ msg: t('checkout.errorConsent'), field: 'consent' });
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
          <h1 className="h1">{t('checkout.headline')}</h1>
          {err.msg && <div className="alert err" role="alert">{err.msg}</div>}
          <input className="hp" tabIndex={-1} autoComplete="off" value={hp} onChange={(e) => setHp(e.target.value)} aria-hidden="true" />

          <section className="step">
            <h2><span className="n">1</span>{t('checkout.stepData')}</h2>
            <div className="fields">
              <Field label={t('checkout.name')} error={fe('name')} full><input value={f.name} onChange={set('name')} autoComplete="name" required /></Field>
              <Field label={t('checkout.email')} error={fe('email')}><input type="email" value={f.email} onChange={set('email')} autoComplete="email" required /></Field>
              <Field label={t('checkout.phone')} error={fe('phone')}><input type="tel" value={f.phone} onChange={set('phone')} autoComplete="tel" placeholder="+56 9 1234 5678" required /></Field>
              <Field label={t('checkout.rut')} full><input value={f.rut} onChange={set('rut')} placeholder="12.345.678-9" /></Field>
            </div>
          </section>

          <section className="step">
            <h2><span className="n">2</span>{t('checkout.stepDelivery')}</h2>
            <div className="fields" style={{ marginBottom: 18 }}>
              <Field label={t('checkout.region')}><select value={f.region} onChange={set('region')}><option value="">{t('checkout.regionPlaceholder')}</option>{config?.shipping.regions.map((r) => <option key={r}>{r}</option>)}</select></Field>
              <Field label={t('checkout.city')}>{comunas
                ? <select value={f.comuna} onChange={set('comuna')}><option value="">{t('checkout.cityPlaceholder')}</option>{comunas.map((c) => <option key={c}>{c}</option>)}<option value="Otra comuna RM">{t('checkout.otherCity')}</option></select>
                : <input value={f.comuna} onChange={set('comuna')} autoComplete="address-level2" />}</Field>
              <Field label={t('checkout.address')} error={fe('address')} full><input value={f.address} onChange={set('address')} autoComplete="street-address" /></Field>
              <Field label={t('checkout.notes')} full><input value={f.notes} onChange={set('notes')} /></Field>
            </div>
            {quote?.free && <div className="alert ok small" style={{ marginBottom: 12 }} dangerouslySetInnerHTML={{ __html: t('checkout.freeShipping') }} />}
            {!quote?.free && quote?.missingForFree > 0 && <div className="alert info small" style={{ marginBottom: 12 }} dangerouslySetInnerHTML={{ __html: t('checkout.almostFree', { price: clp(quote.missingForFree) }) }} />}
            <div className="options" role="radiogroup" aria-label={t('checkout.stepDelivery')}>
              {!f.region && <p className="small muted">{t('checkout.chooseRegion')}</p>}
              {quote?.options.map((o) => (
                <label key={o.id} className={`option ${method === o.id ? 'on' : ''}`}>
                  <input type="radio" name="ship" checked={method === o.id} onChange={() => { picked.current = true; setMethod(o.id); }} />
                  <span className="grow"><b>{o.label}</b><small>{o.id === 'pickup' ? `${o.address} · ${o.eta}` : `${o.eta}${o.carriers ? ` · ${o.carriers.join(', ')}` : ''}`}</small></span>
                  <span className="cost">{o.cost ? clp(o.cost) : t('checkout.free')}</span>
                </label>
              ))}
            </div>
          </section>

          <section className="step">
            <h2><span className="n">3</span>{t('checkout.stepPayment')}</h2>
            <div className="options" role="radiogroup" aria-label={t('checkout.stepPayment')}>
              {config?.payments.map(({ id, demo }) => (
                <label key={id} className={`option ${payment === id ? 'on' : ''}`}>
                  <input type="radio" name="pay" checked={payment === id} onChange={() => setPayment(id)} />
                  <span className="grow"><b>{PAY[id]?.name}{demo && <small> · {t('checkout.testMode')}</small>}</b><small>{PAY[id]?.desc}</small><span className="pay-logos">{PAY[id]?.logos.map((l) => <span key={l}>{l}</span>)}</span></span>
                </label>
              ))}
            </div>
            <div style={{ display: 'grid', gap: 12, marginTop: 20 }}>
              <label className="check"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} /> <span>{t('checkout.consentPre')} <Link to="/terminos" target="_blank" style={{ textDecoration: 'underline' }}>{t('checkout.consentTerms')}</Link> {t('checkout.consentAnd')} <Link to="/privacidad" target="_blank" style={{ textDecoration: 'underline' }}>{t('checkout.consentPrivacy')}</Link>. {t('checkout.consentPost')}</span></label>
              <label className="check"><input type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} /> <span>{t('checkout.marketingLabel')}</span></label>
            </div>
          </section>
        </div>

        <aside className="summary">
          <h2 className="h3">{t('checkout.summary')}</h2>
          {lines.map((l) => (
            <div className="line" key={l.id}><Thumb item={l} size={56} /><div><b className="small">{l.name}</b><div className="small muted">{l.color} × {l.qty}</div></div><span className="small">{clp(l.price * l.qty)}</span></div>
          ))}
          <div className="totals">
            <div className="row"><span>{t('checkout.subtotal')}</span><span>{clp(quote?.subtotal)}</span></div>
            {quote?.discount > 0 && <div className="row disc"><span>{t('checkout.discountRow', { pct: config.promo.percent })}</span><span>−{clp(quote.discount)}</span></div>}
            <div className="row"><span>{t('checkout.shipping')}</span><span>{opt ? (ship ? clp(ship) : t('checkout.free')) : '—'}</span></div>
            <div className="row total"><span>{t('checkout.total')}</span><span>{clp(total)}</span></div>
          </div>
          <button className="btn btn-dark btn-lg btn-block" disabled={busy || !quote}>{busy ? t('checkout.processing') : payment === 'transfer' ? t('checkout.confirmOrder') : t('checkout.pay', { price: clp(total) })}</button>
          <div className="secure"><Lock /> {t('checkout.secureNote')}</div>
        </aside>
      </form>
    </div>
  );
}
