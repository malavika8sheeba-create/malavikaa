import React, {useEffect} from 'react';
import {HashRouter, Route, Routes, useLocation} from 'react-router-dom';
import {StoreProvider} from './context/StoreContext';
import {Header} from './components/Header';
import {Footer} from './components/Footer';
import {CartDrawer} from './components/CartDrawer';
import {WishlistDrawer} from './components/WishlistDrawer';
import {ToastContainer} from './components/ToastContainer';
import {HomePage} from './pages/HomePage';
import {ShopPage} from './pages/ShopPage';
import {CollectionsPage} from './pages/CollectionsPage';
import {ProductDetailPage} from './pages/ProductDetailPage';

const ScrollToTop: React.FC = () => {
  const {pathname, search} = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname, search]);
  return null;
};

export default function App() {
  return (
    <HashRouter>
      <StoreProvider>
        <ScrollToTop />
        <div className="flex min-h-screen flex-col bg-[#FAF9F6] text-[#1C1917]">
          <Header />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/shop" element={<ShopPage />} />
              <Route path="/collections" element={<CollectionsPage />} />
              <Route path="/product/:slug" element={<ProductDetailPage />} />
              <Route path="*" element={<HomePage />} />
            </Routes>
          </main>
          <Footer />
        </div>
        <CartDrawer />
        <WishlistDrawer />
        <ToastContainer />
      </StoreProvider>
    </HashRouter>
  );
}
