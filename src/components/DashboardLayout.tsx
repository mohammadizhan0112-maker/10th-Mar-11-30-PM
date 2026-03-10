import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { 
  LogOut, Wallet, Activity, ArrowUpRight, ArrowDownRight, 
  Settings, LayoutDashboard, PieChart, Bell, Zap, ChevronDown, 
  CandlestickChart, Headset, Users, Sun, Moon
} from 'lucide-react';
import { useCurrency, Currency } from '../contexts/CurrencyContext';
import Logo from './Logo';

interface Profile {
  full_name: string;
  balance: number;
}

export default function DashboardLayout({ children, session }: { children: React.ReactNode, session: any }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { currency, setCurrency } = useCurrency();
  const [isDark, setIsDark] = useState(() => {
    return localStorage.getItem('theme') !== 'light';
  });

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.remove('light');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.add('light');
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  const toggleTheme = () => {
    setIsDark(!isDark);
  };

  useEffect(() => {
    async function fetchProfile() {
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('full_name, balance')
          .eq('id', session.user.id)
          .single();

        if (error) throw error;
        setProfile(data);
      } catch (error) {
        console.error('Error fetching profile:', error);
      }
    }

    fetchProfile();
  }, [session.user.id]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  const navItems = [
    { name: 'Overview', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Portfolio', path: '/portfolio', icon: PieChart },
    { name: 'Strategies', path: '/strategies', icon: Zap },
    { name: 'History', path: '/history', icon: Activity },
  ];

  const getPageTitle = () => {
    const path = location.pathname;
    if (path === '/dashboard') return 'Dashboard';
    if (path === '/portfolio') return 'Portfolio';
    if (path === '/strategies') return 'Strategies';
    if (path === '/history') return 'History';
    if (path === '/settings') return 'Settings';
    if (path === '/admin') return 'Admin Panel';
    return 'Dashboard';
  };

  return (
    <div className="flex h-screen bg-[#050505] text-white font-sans overflow-hidden selection:bg-emerald-500/30">
      
      {/* Sidebar */}
      <aside className="w-64 border-r border-white/5 bg-[#0a0a0a] flex flex-col hidden md:flex">
        <div className="h-20 flex items-center px-8 border-b border-white/5">
          <div className="flex items-center cursor-pointer" onClick={() => navigate('/')}>
            <Logo iconSize="md" />
          </div>
        </div>
        
        <nav className="flex-1 py-8 px-4 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link 
                key={item.name}
                to={item.path} 
                className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${
                  isActive 
                    ? 'bg-white/5 text-white border border-white/5' 
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-emerald-500' : ''}`} />
                <span className="font-medium">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/5">
          <Link 
            to="/settings" 
            className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${
              location.pathname === '/settings'
                ? 'bg-white/5 text-white border border-white/5'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Settings className={`w-5 h-5 ${location.pathname === '/settings' ? 'text-emerald-500' : ''}`} />
            <span className="font-medium">Settings</span>
          </Link>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 px-4 py-3 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all mt-2"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        {/* Topbar */}
        <header className="h-20 border-b border-white/5 bg-[#0a0a0a]/80 backdrop-blur-md flex items-center justify-between px-4 sm:px-8 sticky top-0 z-20">
          <div>
            <h1 className="text-xl font-display font-bold">{getPageTitle()}</h1>
          </div>
          <div className="flex items-center space-x-4 sm:space-x-6">
            <div className="relative">
              <select 
                value={currency} 
                onChange={(e) => setCurrency(e.target.value as Currency)}
                className="bg-transparent text-gray-400 hover:text-white text-sm font-medium focus:outline-none cursor-pointer appearance-none pr-4 transition-colors"
              >
                <option value="USD" className="bg-[#0a0a0a]">USD</option>
                <option value="EUR" className="bg-[#0a0a0a]">EUR</option>
                <option value="GBP" className="bg-[#0a0a0a]">GBP</option>
              </select>
              <ChevronDown className="w-3 h-3 text-gray-400 absolute right-0 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
            
            <button
              onClick={toggleTheme}
              className="text-gray-400 hover:text-white transition-colors"
              aria-label="Toggle theme"
            >
              {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            <Link to="/notifications" className="relative text-gray-400 hover:text-white transition-colors">
              <Bell className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-emerald-500 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.8)]"></span>
            </Link>

            <div className="h-8 w-px bg-white/10 mx-2"></div>
            
            {/* Top Right Toggle Menu */}
            <div className="relative">
              <button 
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="flex items-center space-x-3 hover:bg-white/5 p-1.5 rounded-xl transition-colors"
              >
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-bold text-white leading-tight">{profile?.full_name || session.user.email}</p>
                  <p className="text-xs text-emerald-500 font-medium">Verified Member</p>
                </div>
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-emerald-500 flex items-center justify-center text-black font-bold text-sm sm:text-base">
                  {(profile?.full_name || session.user.email || 'U').charAt(0).toUpperCase()}
                </div>
                <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${isMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {isMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 sm:w-64 bg-[#0a0a0a] border border-white/10 rounded-2xl shadow-2xl py-2 z-50">
                  <div className="px-4 py-2 border-b border-white/5">
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center"><CandlestickChart className="w-3 h-3 mr-1"/> Trading</p>
                    <Link to="/portfolio" className="block px-2 py-1.5 text-sm text-gray-300 hover:text-white hover:bg-white/5 rounded-lg transition-colors">Performance</Link>
                    <Link to="/history" className="block px-2 py-1.5 text-sm text-gray-300 hover:text-white hover:bg-white/5 rounded-lg transition-colors">History of trades</Link>
                  </div>
                  <div className="px-4 py-2 border-b border-white/5">
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center"><Wallet className="w-3 h-3 mr-1"/> Payment & Wallet</p>
                    <Link to="/deposit" className="block px-2 py-1.5 text-sm text-gray-300 hover:text-white hover:bg-white/5 rounded-lg transition-colors">Deposit</Link>
                    <Link to="/withdraw" className="block px-2 py-1.5 text-sm text-gray-300 hover:text-white hover:bg-white/5 rounded-lg transition-colors">Withdrawal</Link>
                    <Link to="/history" className="block px-2 py-1.5 text-sm text-gray-300 hover:text-white hover:bg-white/5 rounded-lg transition-colors">Transaction history</Link>
                  </div>
                  <div className="px-4 py-2 border-b border-white/5">
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center"><Users className="w-3 h-3 mr-1"/> Referrals</p>
                    <Link to="/referral" className="block px-2 py-1.5 text-sm text-gray-300 hover:text-white hover:bg-white/5 rounded-lg transition-colors flex justify-between items-center">
                      <span>Referral Earnings</span>
                      <span className="text-xs font-bold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full">New</span>
                    </Link>
                  </div>
                  <div className="px-4 py-2">
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center"><Headset className="w-3 h-3 mr-1"/> Support Hub</p>
                    <Link to="/support" className="block px-2 py-1.5 text-sm text-gray-300 hover:text-white hover:bg-white/5 rounded-lg transition-colors">Live support</Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Scrollable Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 pb-24 sm:pb-8 custom-scrollbar">
          {children}
        </div>

        {/* Mobile Bottom Navigation */}
        <div className="md:hidden fixed bottom-0 left-0 right-0 bg-[#0a0a0a]/90 backdrop-blur-md border-t border-white/5 px-6 py-4 flex justify-between items-center z-50">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link 
                key={item.name}
                to={item.path} 
                className={`flex flex-col items-center space-y-1 transition-colors ${
                  isActive ? 'text-emerald-500' : 'text-gray-500 hover:text-gray-300'
                }`}
              >
                <Icon className="w-6 h-6" />
                <span className="text-[10px] font-medium">{item.name}</span>
              </Link>
            );
          })}
        </div>
      </main>
    </div>
  );
}
