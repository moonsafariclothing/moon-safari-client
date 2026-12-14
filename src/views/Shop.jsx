import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useShop } from '../context/ShopContext.jsx';
import { ProductCard, Reveal } from '../components/UI.jsx';

export default function Shop() {
  const { products, loading } = useShop();
  const { t } = useTranslation();
  const [color, setColor] = useState('');
  const colors = [...new Map(products.map((p) => [p.color, p.colorHex])).entries()];
  const list = products.filter((p) => !color || p.color === color);
  return (
    <div className="wrap">
      <header className="page-head">
        <Reveal><h1 className="h1" dangerouslySetInnerHTML={{ __html: t('shop.headline') }} /></Reveal>
      </header>
      <div className="filters" role="group" aria-label={t('shop.filterLabel')}>
        <button className={`chip ${!color ? 'on' : ''}`} onClick={() => setColor('')}>{t('shop.all', { n: products.length })}</button>
        {colors.map(([c, hex]) => (
          <button key={c} className={`chip ${color === c ? 'on' : ''}`} onClick={() => setColor(c)}><i className="swatch" style={{ background: hex, margin: 0 }} />{c}</button>
        ))}
      </div>
      {loading ? <p className="muted">{t('shop.loading')}</p> : <div className="grid-cards">{list.map((p) => <ProductCard key={p.id} p={p} />)}</div>}
    </div>
  );
}
