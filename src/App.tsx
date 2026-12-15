/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { UserPreferencesProvider } from './context/UserPreferencesContext';
import { ToastProvider } from './context/ToastContext';
import { TranslationProvider } from './context/TranslationContext';
import { StoreSettingsProvider } from './context/StoreSettingsContext';

import Navbar from './components/Navbar';
import WhatsAppButton from './components/WhatsAppButton';
import { lazy, Suspense, useState, useEffect } from 'react';
import { motion, AnimatePresence, LazyMotion, domAnimation } from 'motion/react';

const Chatbot = lazy(() => import('./components/Chatbot'));
const Home = lazy(() => import('./pages/Home'));
const Shop = lazy(() => import('./pages/Shop'));
const Cart = lazy(() => import('./pages/Cart'));
const Checkout = lazy(() => import('./pages/Checkout'));
const AIStudio = lazy(() => import('./pages/AIStudio'));
const Admin = lazy(() => import('./pages/Admin'));
const PerfumeDetails = lazy(() => import('./pages/PerfumeDetails'));
const Wishlist = lazy(() => import('./pages/Wishlist'));
const Compare = lazy(() => import('./pages/Compare'));
const PerfumeQuiz = lazy(() => import('./pages/PerfumeQuiz'));
const NotFound = lazy(() => import('./pages/NotFound'));
const About = lazy(() => import('./pages/About'));
const Privacy = lazy(() => import('./pages/Privacy'));
const Terms = lazy(() => import('./pages/Terms'));
const Refund = lazy(() => import('./pages/Refund'));
const Contact = lazy(() => import('./pages/Contact'));
const Profile = lazy(() => import('./pages/Profile'));
const Blog = lazy(() => import('./pages/Blog'));
const BlogPost = lazy(() => import('./pages/BlogPost'));
const LandingMenPerfumes = lazy(() => import('./pages/LandingMenPerfumes'));
const LandingWomenPerfumes = lazy(() => import('./pages/LandingWomenPerfumes'));
const LandingGiftPerfumes = lazy(() => import('./pages/LandingGiftPerfumes'));
const PerfumeComparison = lazy(() => import('./pages/PerfumeComparison'));
const NoirVsAventus = lazy(() => import('./pages/NoirVsAventus'));
const RoseVsBr540 = lazy(() => import('./pages/RoseVsBr540'));
const OudVsOudWood = lazy(() => import('./pages/OudVsOudWood'));
const AuraOffer = lazy(() => import('./pages/AuraOffer'));
const AlternativePerfume = lazy(() => import('./pages/AlternativePerfume'));
import { ALTERNATIVES } from './data/alternatives';

const FallbackLoader = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
  </div>
);
import ScrollToTop from './components/ScrollToTop';
import { ThemeProvider } from './context/ThemeContext';
import Footer from './components/Footer';

function AppContent() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');
  const [chatReady, setChatReady] = useState(false);
  useEffect(() => {
    const start = () => { setTimeout(() => setChatReady(true), 3000); };
    if (document.readyState === 'complete') start();
    else { window.addEventListener('load', start, { once: true }); return () => window.removeEventListener('load', start); }
  }, []);

  return (
    <div className="min-h-screen bg-surface flex flex-col font-sans text-on-surface transition-colors duration-300">
      <ScrollToTop />
      {!isAdminRoute && <Navbar />}
      <main className="flex-1">
        <Suspense fallback={<FallbackLoader />}>
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="h-full"
            >
              <Routes location={location}>
                <Route path="/" element={<Home />} />
                <Route path="/shop/:category" element={<Shop />} />
                <Route path="/perfume/:id" element={<PerfumeDetails />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/ai-studio" element={<AIStudio />} />
                <Route path="/admin" element={<Admin />} />
                <Route path="/wishlist" element={<Wishlist />} />
                <Route path="/compare" element={<Compare />} />
                <Route path="/quiz" element={<PerfumeQuiz />} />
                <Route path="/about" element={<About />} />
                <Route path="/privacy" element={<Privacy />} />
                <Route path="/terms" element={<Terms />} />
                <Route path="/refund" element={<Refund />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/blog" element={<Blog />} />
                <Route path="/blog/:slug" element={<BlogPost />} />
                <Route path="/عطور-رجالي-مصر" element={<LandingMenPerfumes />} />
                <Route path="/عطور-نسائية-فاخرة" element={<LandingWomenPerfumes />} />
                <Route path="/عطور-هدايا" element={<LandingGiftPerfumes />} />
                <Route path="/مقارنة-العطور" element={<PerfumeComparison />} />
                <Route path="/noir-vs-creed-aventus" element={<NoirVsAventus />} />
                <Route path="/rose-vs-baccarat-rouge-540" element={<RoseVsBr540 />} />
                <Route path="/oud-vs-tom-ford-oud-wood" element={<OudVsOudWood />} />
            <Route path="/عرض-عطور-أورا" element={<AuraOffer />} />
            {ALTERNATIVES.map((item) => (
              <Route key={item.path} path={item.path} element={<AlternativePerfume data={item} />} />
            ))}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </motion.div>
          </AnimatePresence>
        </Suspense>
      </main>
      {!isAdminRoute && chatReady && <Suspense fallback={null}><Chatbot /></Suspense>}
      {!isAdminRoute && <WhatsAppButton />}
      {!isAdminRoute && <Footer />}
    </div>
  );
}

export default function App() {
  return (
    <LazyMotion features={domAnimation} strict={false}>
    <ThemeProvider>
      <TranslationProvider>
        <StoreSettingsProvider>
          <AuthProvider>
            <CartProvider>
              <UserPreferencesProvider>
                <ToastProvider>
                  <Router>
                    <AppContent />
                  </Router>
                </ToastProvider>
              </UserPreferencesProvider>
            </CartProvider>
          </AuthProvider>
        </StoreSettingsProvider>
      </TranslationProvider>
    </ThemeProvider>
    </LazyMotion>
  );
}

