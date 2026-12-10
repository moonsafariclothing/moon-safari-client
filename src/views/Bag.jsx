import { Link, useNavigate } from 'react-router-dom';
import { useShop } from '../context/ShopContext.jsx';
import { clp } from '../lib/api.js';
import { FreeShippingBar, PromoHint, ProductCard, Thumb } from '../components/UI.jsx';
import { Lock } from '../components/Icons.jsx';

export default function Bag() {
  const { lines, setQty, subtotal, discount, merchandise, products } = useShop();
  const nav = useNavigate();
  if (!lines.length) return (
    <div className="prose" style={{ textAlign: 'center' }}>
      <h1>Tu bolsa está vacía.</h1>
      <p className="lead">Los conejos te esperan.</p>
      <Link className="btn btn-dark btn-lg" to="/tienda" style={{ marginTop: 24 }}>Ver la colección</Link>
    </div>
  );
  const inCart = new Set(lines.map((l) => l.id));
  return (
    <div className="wrap">
      <div className="bag-page">
        <div>
          <h1 className="h1" style={{ marginBottom: 10 }}>Revisa tu bolsa.</h1>
          <p className="lead" style={{ marginBottom: 24 }}>Total {clp(merchandise)}</p>
          <div style={{ display: 'grid', gap: 10, marginBottom: 10 }}><FreeShippingBar /><PromoHint /></div>
          {lines.map((l) => (
            <div className="line" key={l.id} style={{ gridTemplateColumns: '120px 1fr auto' }}>
              {l.custom ? <Thumb item={l} size={120} /> : <Link to={`/jockey/${l.slug}`}><img src={l.images[0]} alt="" style={{ width: 120, height: 120 }} /></Link>}
              <div>
                {l.custom ? <span className="h3">{l.name}</span> : <Link to={`/jockey/${l.slug}`} className="h3">{l.name}</Link>}
                <div className="muted small">{l.color} · Talla única</div>
                <div className="qty"><button onClick={() => setQty(l.id, l.qty - 1)} aria-label="Quitar uno">−</button><span>{l.qty}</span><button onClick={() => setQty(l.id, l.qty + 1)} aria-label="Agregar uno">+</button></div>
              </div>
              <div style={{ textAlign: 'right' }}><b style={{ fontSize: 20 }}>{clp(l.price * l.qty)}</b><button className="remove" onClick={() => setQty(l.id, 0)}>Eliminar</button></div>
            </div>
          ))}
        </div>
        <aside className="summary">
          <div className="totals">
            <div className="row"><span>Subtotal</span><span>{clp(subtotal)}</span></div>
            {discount > 0 && <div className="row disc"><span>Descuento</span><span>−{clp(discount)}</span></div>}
            <div className="row"><span>Despacho</span><span className="muted">Se calcula al pagar</span></div>
            <div className="row total"><span>Total</span><span>{clp(merchandise)}</span></div>
          </div>
          <button className="btn btn-dark btn-lg btn-block" onClick={() => nav('/checkout')}>Ir a pagar</button>
          <div className="secure"><Lock /> Pago seguro y cifrado</div>
        </aside>
      </div>
      <section style={{ paddingBottom: 80 }}>
        <h2 className="h2" style={{ marginBottom: 20 }}>También te puede gustar.</h2>
        <div className="grid-cards" style={{ paddingBottom: 0 }}>{products.filter((p) => !inCart.has(p.id)).slice(0, 3).map((p) => <ProductCard key={p.id} p={p} />)}</div>
      </section>
    </div>
  );
}
