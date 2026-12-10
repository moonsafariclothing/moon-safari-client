import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { api, clp, fdate, runPaymentAction } from '../lib/api.js';
import { Check, Clock } from '../components/Icons.jsx';
import { Thumb } from '../components/UI.jsx';

const FLOW = ['pendiente_pago', 'pagado', 'preparando', 'despachado', 'entregado'];
const FLOW_PICKUP = ['pendiente_pago', 'pagado', 'preparando', 'listo_retiro', 'entregado'];
const LABEL = { pendiente_pago: 'Pedido recibido', pagado: 'Pago confirmado', preparando: 'En preparación', despachado: 'Despachado', listo_retiro: 'Listo para retiro', entregado: 'Entregado' };

export function Timeline({ o }) {
  const flow = o.shipping.method === 'pickup' ? FLOW_PICKUP : FLOW;
  const idx = flow.indexOf(o.status);
  if (o.status === 'cancelado') return <div className="alert err">Este pedido fue cancelado.</div>;
  return (
    <ol className="timeline">
      {flow.map((s, i) => {
        const ev = [...o.events].reverse().find((e) => e.status === s);
        return (
          <li key={s} className={i <= idx ? 'done' : ''}>
            <span className="dot" />
            <div><b>{LABEL[s]}</b>{ev && <div className="small muted">{fdate(ev.at)}</div>}
              {s === 'despachado' && i <= idx && o.shipping.tracking && <div className="small">{o.shipping.carrier} · N° seguimiento <b>{o.shipping.tracking}</b></div>}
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
  const t = sp.get('t');
  const flag = sp.get('pago');
  const nav = useNavigate();
  const [o, setO] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let n = 0, timer;
    const load = () => api(`/orders/${code}?t=${encodeURIComponent(t || '')}`).then((d) => {
      setO(d);
      // Si volvió de la pasarela y aún figura pendiente, reconsulta unos segundos (webhooks).
      if (d.status === 'pendiente_pago' && flag === 'ok' && n++ < 5) timer = setTimeout(load, 2000);
    }).catch((e) => setErr(e.message));
    load();
    return () => clearTimeout(timer);
  }, [code, t, flag]);

  if (err) return <div className="prose"><h1>No encontramos tu pedido.</h1><p>Revisa el enlace que te enviamos por correo o <Link to="/seguimiento" style={{ textDecoration: 'underline' }}>búscalo aquí</Link>.</p></div>;
  if (!o) return <div className="prose"><p className="muted">Cargando tu pedido…</p></div>;

  const paid = o.payment.status === 'aprobado';
  const retry = async () => {
    setBusy(true);
    try { const r = await api(`/orders/${code}/pay`, { method: 'POST', body: { t } }); runPaymentAction(r.action, nav, `/pedido/${code}?t=${t}`); }
    catch (e) { setErr(e.message); setBusy(false); }
  };

  return (
    <div className="order-page">
      <div className="order-hero">
        <div className="ico">{paid ? <Check /> : <Clock />}</div>
        <h1 className="h1">{paid ? '¡Gracias por tu compra!' : o.status === 'cancelado' ? 'Pedido cancelado' : 'Recibimos tu pedido.'}</h1>
        <p className="lead" style={{ marginTop: 10 }}>Pedido <b>{o.code}</b> · {fdate(o.createdAt)}</p>
        {paid && <p className="muted" style={{ marginTop: 8 }}>Te enviamos la confirmación a {o.customer.email}.</p>}
      </div>

      {flag && !paid && ['rechazado', 'anulado', 'error'].includes(flag) && <div className="alert err" style={{ marginBottom: 16 }}>{flag === 'anulado' ? 'Cancelaste el pago.' : flag === 'error' ? 'No pudimos confirmar el pago con la pasarela.' : 'El pago fue rechazado.'} Tu pedido sigue reservado por 48 horas: puedes intentarlo de nuevo.</div>}
      {flag === 'pendiente' && !paid && <div className="alert info" style={{ marginBottom: 16 }}>Tu pago está en proceso. Te avisaremos por correo cuando se confirme.</div>}

      {o.canPay && <button className="btn btn-dark btn-lg btn-block" onClick={retry} disabled={busy} style={{ marginBottom: 18 }}>{busy ? 'Conectando…' : `Pagar ${clp(o.total)}`}</button>}

      {o.transfer && (
        <div className="card-box">
          <h2 className="h3" style={{ marginBottom: 12 }}>Datos para transferir</h2>
          <dl className="kv">
            <dt>Monto</dt><dd><b>{clp(o.total)}</b></dd>
            <dt>Banco</dt><dd>{o.transfer.bank}</dd>
            <dt>Tipo de cuenta</dt><dd>{o.transfer.type}</dd>
            <dt>N° de cuenta</dt><dd>{o.transfer.number}</dd>
            <dt>RUT</dt><dd>{o.transfer.rut}</dd>
            <dt>Titular</dt><dd>{o.transfer.holder}</dd>
            <dt>Comprobante a</dt><dd>{o.transfer.email}</dd>
            <dt>Asunto</dt><dd>Pedido {o.code}</dd>
          </dl>
          <p className="small muted" style={{ marginTop: 12 }}>Reservamos tu pedido por 48 horas. Lo despachamos apenas confirmemos la transferencia.</p>
        </div>
      )}

      <div className="card-box"><h2 className="h3" style={{ marginBottom: 18 }}>Estado</h2><Timeline o={o} /></div>

      <div className="card-box">
        <h2 className="h3" style={{ marginBottom: 12 }}>Detalle</h2>
        {o.items.map((i) => <div className="line" key={i.id} style={{ gridTemplateColumns: '56px 1fr auto' }}><Thumb item={i} size={56} /><div><b>{i.name}</b><div className="small muted">{i.color} × {i.qty}</div>{i.leadTime && <div className="small muted">Fabricación: {i.leadTime}</div>}</div><span>{clp(i.total)}</span></div>)}
        <div className="totals" style={{ marginTop: 14 }}>
          <div className="row"><span>Subtotal</span><span>{clp(o.subtotal)}</span></div>
          {o.discount > 0 && <div className="row disc"><span>Descuento</span><span>−{clp(o.discount)}</span></div>}
          <div className="row"><span>{o.shipping.label}</span><span>{o.shippingCost ? clp(o.shippingCost) : 'Gratis'}</span></div>
          <div className="row total"><span>Total</span><span>{clp(o.total)}</span></div>
        </div>
        <dl className="kv" style={{ marginTop: 18 }}>
          <dt>Entrega</dt><dd>{o.shipping.method === 'pickup' ? `Retiro: ${o.shipping.address}` : `${o.shipping.address}, ${o.shipping.comuna}, ${o.shipping.region}`}</dd>
          <dt>Plazo estimado</dt><dd>{o.shipping.eta}</dd>
        </dl>
      </div>
      <div className="cta-row"><Link className="btn btn-dark" to="/tienda">Seguir comprando</Link></div>
    </div>
  );
}
