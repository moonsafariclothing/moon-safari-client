import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { ShopProvider } from './context/ShopContext.jsx';
import Layout from './components/Layout.jsx';
import Home from './views/Home.jsx';
import Shop from './views/Shop.jsx';
import Product from './views/Product.jsx';
import Bag from './views/Bag.jsx';
import Checkout from './views/Checkout.jsx';
import Order from './views/Order.jsx';
import { PayDemo, Track, Privacy, Terms, Rights, NotFound } from './views/Pages.jsx';
import JoinTheSafari from './views/JoinTheSafari.jsx';
import OurSpirit from './views/OurSpirit.jsx';

const AdminApp = lazy(() => import('./views/admin/AdminApp.jsx'));

export default function App() {
  return (
    <ShopProvider>
      <Routes>
        <Route path="/admin/*" element={<Suspense fallback={null}><AdminApp /></Suspense>} />
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="tienda" element={<Shop />} />
          <Route path="jockey/:slug" element={<Product />} />
          <Route path="bolsa" element={<Bag />} />
          <Route path="checkout" element={<Checkout />} />
          <Route path="pedido/:code" element={<Order />} />
          <Route path="pago-demo/:code" element={<PayDemo />} />
          <Route path="spirit" element={<OurSpirit />} />
          <Route path="join" element={<JoinTheSafari />} />
          <Route path="seguimiento" element={<Track />} />
          <Route path="privacidad" element={<Privacy />} />
          <Route path="terminos" element={<Terms />} />
          <Route path="derechos" element={<Rights />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </ShopProvider>
  );
}
