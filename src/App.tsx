import { lazy, Suspense, useEffect, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, useReducedMotion } from 'framer-motion';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { CartDrawer } from './components/CartDrawer';
import { WishDrawer } from './components/WishDrawer';
import { SearchOverlay } from './components/SearchOverlay';
import { OrderModal } from './components/OrderModal';
import { Loader, PageTransition, Toast } from './components/Chrome';
import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductPage from './pages/Product';
import NotFound from './pages/NotFound';
import FlettingPage from './pages/FlettingPage';
import { WhatsAppFloat } from './components/WhatsAppFloat';
import { isPreview } from './lib/content';

const AdminApp = lazy(() => import('./admin/AdminApp'));

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait" initial={false}>
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<PageTransition><Home /></PageTransition>} />
        <Route path="/shop" element={<PageTransition><Shop /></PageTransition>} />
        <Route path="/fletting" element={<PageTransition><FlettingPage /></PageTransition>} />
        <Route path="/product/:id" element={<PageTransition><ProductPage /></PageTransition>} />
        <Route path="*" element={<PageTransition><NotFound /></PageTransition>} />
      </Routes>
    </AnimatePresence>
  );
}

function Site() {
  const reduce = useReducedMotion();
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const t = window.setTimeout(() => setLoading(false), reduce ? 300 : 2300);
    return () => window.clearTimeout(t);
  }, [reduce]);
  useEffect(() => {
    document.body.classList.toggle('lock', loading);
    return () => document.body.classList.remove('lock');
  }, [loading]);

  return (
    <>
      <AnimatePresence>{loading && <Loader key="loader" />}</AnimatePresence>
      <a href="#main" className="absolute -top-16 left-3 z-[300] rounded-lg bg-maroon px-4 py-2.5 text-white focus:top-3">Skip to content</a>
      <Header />
      <main id="main" tabIndex={-1} className="outline-none">
        <AnimatedRoutes />
      </main>
      <Footer />
      <CartDrawer />
      <WishDrawer />
      <SearchOverlay />
      <OrderModal />
      <WhatsAppFloat />
      {isPreview() && <PreviewBanner />}
      <Toast />
    </>
  );
}

function PreviewBanner() {
  return (
    <div className="fixed inset-x-0 top-0 z-[250] flex items-center justify-center gap-3 bg-gold px-3 py-1.5 text-center text-[.72rem] font-medium uppercase tracking-[.14em] text-white">
      Preview — unpublished changes
      <a className="underline underline-offset-2" href="/?preview=0">Exit</a>
    </div>
  );
}

export default function App() {
  const { pathname } = useLocation();
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    return <Suspense fallback={<div className="grid min-h-screen place-items-center text-muted">Loading…</div>}><AdminApp /></Suspense>;
  }
  return <Site />;
}
