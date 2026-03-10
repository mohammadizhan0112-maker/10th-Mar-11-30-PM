import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Header from './components/Header';
import Hero from './components/Hero';
import LiveMarket from './components/LiveMarket';
import StrategiesComponent from './components/Strategies';
import Features from './components/Features';
import Footer from './components/Footer';
import LiveSupport from './components/LiveSupport';
import Dashboard from './pages/Dashboard';
import Portfolio from './pages/Portfolio';
import StrategiesPage from './pages/Strategies';
import StrategyDetail from './pages/StrategyDetail';
import SellCrypto from './pages/SellCrypto';
import Deposit from './pages/Deposit';
import Withdraw from './pages/Withdraw';
import History from './pages/History';
import Settings from './pages/Settings';
import Notifications from './pages/Notifications';
import Verify from './pages/Verify';
import Markets from './pages/Markets';
import FAQs from './pages/FAQs';
import Referral from './pages/Referral';
import Blog from './pages/Blog';
import Support from './pages/Support';
import AdminDashboard from './pages/AdminDashboard';
import { supabase } from './supabaseClient';
import { CurrencyProvider } from './contexts/CurrencyContext';

function Home() {
  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-emerald-500/30">
      <Header />
      <main>
        <Hero />
        <LiveMarket />
        <StrategiesComponent />
        <Features />
      </main>
      <Footer />
      <LiveSupport />
    </div>
  );
}

export default function App() {
  const [session, setSession] = useState<any>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  return (
    <CurrencyProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/markets" element={<Markets />} />
          <Route path="/faqs" element={<FAQs />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/support" element={<Support session={session} />} />
          <Route 
            path="/dashboard" 
            element={session ? <Dashboard session={session} /> : <Navigate to="/" />} 
          />
          <Route 
            path="/portfolio" 
            element={session ? <Portfolio session={session} /> : <Navigate to="/" />} 
          />
          <Route 
            path="/strategies" 
            element={session ? <StrategiesPage session={session} /> : <Navigate to="/" />} 
          />
          <Route 
            path="/strategy/:id" 
            element={session ? <StrategyDetail session={session} /> : <Navigate to="/" />} 
          />
          <Route 
            path="/sell" 
            element={session ? <SellCrypto session={session} /> : <Navigate to="/" />} 
          />
          <Route 
            path="/deposit" 
            element={session ? <Deposit session={session} /> : <Navigate to="/" />} 
          />
          <Route 
            path="/withdraw" 
            element={session ? <Withdraw session={session} /> : <Navigate to="/" />} 
          />
          <Route 
            path="/history" 
            element={session ? <History session={session} /> : <Navigate to="/" />} 
          />
          <Route 
            path="/referral" 
            element={session ? <Referral session={session} /> : <Navigate to="/" />} 
          />
          <Route 
            path="/settings" 
            element={session ? <Settings session={session} /> : <Navigate to="/" />} 
          />
          <Route 
            path="/verify" 
            element={session ? <Verify session={session} /> : <Navigate to="/" />} 
          />
          <Route 
            path="/notifications" 
            element={session ? <Notifications session={session} /> : <Navigate to="/" />} 
          />
          <Route 
            path="/admin" 
            element={session ? <AdminDashboard session={session} /> : <Navigate to="/" />} 
          />
        </Routes>
      </Router>
    </CurrencyProvider>
  );
}
