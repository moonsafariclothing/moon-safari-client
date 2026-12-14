import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { api, clp, fdate, runPaymentAction } from '../lib/api.js';
import { Check, Clock } from '../components/Icons.jsx';
import { Thumb } from '../components/UI.jsx';

const FLOW = ['pendiente_pago', 'pagado', 'preparando', 'despachado', 'entregado'];
const FLOW_PICKUP = ['pendiente_pago', 'pagado', 'preparando', 'listo_retiro', 'entregado'];

export function Timeline({ o }) {
  const { t } = useTranslation();
  const flow = o.shipping.method === 'pickup' ? FLOW_PICKUP : FLOW;
  const idx = flow.indexOf(o.status);
  if (o.status === 'cancelado') return <div className="alert err">{t('order.status_cancelado')}</div>;
  return (
    <ol className="timeline">
      {flow.map((s, i) => {
        const ev = [...o.events].reverse().find((e) => e.status === s);
        return (
          <li key={s} className={i <= idx ? 'done' : ''}>
            <span className="dot" />
            <div><b>{t(`order.status_${s}`)}</b>{ev && <div className="small muted">{fdate(ev.at)}</div>}
              {s === 'despachado' && i <= idx && o.shipping.tracking && <div className="small" dangerouslySetInnerHTML={{ __html: t('order.tracking', { carrier: o.shipping.carrier, number: o.shipping.tracking }) }} />}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export default function Order() {
  const { code } = useParams();
  const [sp] = useSearchParams();
  const tok = sp.get('t');
  const flag = sp.get('pago');
  const { t } = useTranslation();
  const nav = useNavigate();
  const [o, setO] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let n = 0, timer;
    const load = () => api(`/orders/${code}?t=${encodeURIComponent(tok || '')}`).then((d) => {
      setO(d);
      if (d.status === 'pendiente_pago' && flag === 'ok' && n++ < 5) timer = setTimeout(load, 2000);
    }).catch((e) => setErr(e.message));
    load();
    return () => clearTimeout(timer);
  }, [code, tok, flag]);

  if (err) return <div className="prose"><h1>{t('order.notFound')}</h1><p>{t('order.notFoundBody')} <Link to="/seguimiento" style={{ textDecoration: 'underline' }}>{t('order.searchHere')}</Link>.</p></div>;
  if (!o) return <div className="prose"><p className="muted">{t('order.loading')}</p></div>;

  const paid = o.payment.status === 'aprobado';
  const retry = async () => {
    setBusy(true);
    try { const r = await api(`/orders/${code}/pay`, { method: 'POST', body: { t: tok } }); runPaymentAction(r.action, nav, `/pedido/${code}?t=${tok}`); }
    catch (e) { setErr(e.message); setBusy(false); }
  };

  const alertMsg = flag === 'anulado' ? t('order.alertCancelled') : flag === 'error' ? t('order.alertError') : t('order.alertRejected');

  return (
    <div className="order-page">
      <div className="order-hero">
        <div className="ico">{paid ? <Check /> : <Clock />}</div>
        <h1 className="h1">{paid ? t('order.thankYou') : o.status === 'cancelado' ? t('order.cancelled') : t('order.received')}</h1>
        <p className="lead" style={{ marginTop: 10 }}><span dangerouslySetInnerHTML={{ __html: t('order.orderRef', { code: o.code, date: fdate(o.createdAt) }) }} /></p>
        {paid && <p className="muted" style={{ marginTop: 8 }}>{t('order.confirmSent', { email: o.customer.email })}</p>}
      </div>

      {flag && !paid && ['rechazado', 'anulado', 'error'].includes(flag) && <div className="alert err" style={{ marginBottom: 16 }}>{alertMsg} {t('order.alertReserved')}</div>}
      {flag === 'pendiente' && !paid && <div className="alert info" style={{ marginBottom: 16 }}>{t('order.alertPending')}</div>}

      {o.canPay && <button className="btn btn-dark btn-lg btn-block" onClick={retry} disabled={busy} style={{ marginBottom: 18 }}>{busy ? t('order.connecting') : t('order.pay', { price: clp(o.total) })}</button>}

      {o.transfer && (
        <div className="card-box">
          <h2 className="h3" style={{ marginBottom: 12 }}>{t('order.transferTitle')}</h2>
          <dl className="kv">
            <dt>{t('order.amount')}</dt><dd><b>{clp(o.total)}</b></dd>
            <dt>{t('order.bank')}</dt><dd>{o.transfer.bank}</dd>
            <dt>{t('order.accountType')}</dt><dd>{o.transfer.type}</dd>
            <dt>{t('order.accountNumber')}</dt><dd>{o.transfer.number}</dd>
            <dt>{t('order.rut')}</dt><dd>{o.transfer.rut}</dd>
            <dt>{t('order.holder')}</dt><dd>{o.transfer.holder}</dd>
            <dt>{t('order.receipt')}</dt><dd>{o.transfer.email}</dd>
            <dt>{t('order.subject')}</dt><dd>{t('order.orderSubject', { code: o.code })}</dd>
          </dl>
          <p className="small muted" style={{ marginTop: 12 }}>{t('order.transferNote')}</p>
        </div>
      )}

      <div className="card-box"><h2 className="h3" style={{ marginBottom: 18 }}>{t('order.statusTitle')}</h2><Timeline o={o} /></div>

      <div className="card-box">
        <h2 className="h3" style={{ marginBottom: 12 }}>{t('order.detailTitle')}</h2>
        {o.items.map((i) => <div className="line" key={i.id} style={{ gridTemplateColumns: '56px 1fr auto' }}><Thumb item={i} size={56} /><div><b>{i.name}</b><div className="small muted">{i.color} × {i.qty}</div>{i.leadTime && <div className="small muted">{t('order.manufacture', { time: i.leadTime })}</div>}</div><span>{clp(i.total)}</span></div>)}
        <div className="totals" style={{ marginTop: 14 }}>
          <div className="row"><span>{t('order.subtotal')}</span><span>{clp(o.subtotal)}</span></div>
          {o.discount > 0 && <div className="row disc"><span>{t('order.discount')}</span><span>−{clp(o.discount)}</span></div>}
          <div className="row"><span>{o.shipping.label}</span><span>{o.shippingCost ? clp(o.shippingCost) : t('order.free')}</span></div>
          <div className="row total"><span>{t('order.total')}</span><span>{clp(o.total)}</span></div>
        </div>
        <dl className="kv" style={{ marginTop: 18 }}>
          <dt>{t('order.deliveryLabel')}</dt><dd>{o.shipping.method === 'pickup' ? t('order.pickup', { address: o.shipping.address }) : t('order.deliveryAddress', { address: o.shipping.address, city: o.shipping.comuna, region: o.shipping.region })}</dd>
          <dt>{t('order.etaLabel')}</dt><dd>{o.shipping.eta}</dd>
        </dl>
      </div>
      <div className="cta-row"><Link className="btn btn-dark" to="/tienda">{t('order.keepShopping')}</Link></div>
    </div>
  );
}
