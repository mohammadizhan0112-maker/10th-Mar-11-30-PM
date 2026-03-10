import React, { useState, useEffect } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import { Users, Copy, CheckCircle2, Gift, TrendingUp, DollarSign } from 'lucide-react';
import { supabase } from '../supabaseClient';

export default function Referral({ session }: { session: any }) {
  const [referralCode, setReferralCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [stats, setStats] = useState({
    totalReferrals: 0,
    activeReferrals: 0,
    totalEarned: 0
  });

  useEffect(() => {
    // Generate a simple referral code based on user ID if one doesn't exist
    // In a real app, this would be fetched from the database
    if (session?.user?.id) {
      const code = 'REF-' + session.user.id.substring(0, 8).toUpperCase();
      setReferralCode(code);
      
      // Mock stats
      setStats({
        totalReferrals: 5,
        activeReferrals: 3,
        totalEarned: 150.50
      });
    }
  }, [session]);

  const handleCopy = () => {
    navigator.clipboard.writeText(referralCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <DashboardLayout session={session}>
      <div className="max-w-4xl mx-auto space-y-8">
        
        <div className="bg-gradient-to-br from-emerald-900/40 to-[#0a0a0a] border border-emerald-500/20 rounded-3xl p-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>
          
          <div className="relative z-10">
            <div className="w-16 h-16 bg-emerald-500/20 rounded-2xl flex items-center justify-center mb-6 border border-emerald-500/30">
              <Gift className="w-8 h-8 text-emerald-500" />
            </div>
            <h1 className="text-3xl md:text-4xl font-display font-bold mb-4">
              Invite Friends, <span className="text-emerald-500">Earn Rewards</span>
            </h1>
            <p className="text-gray-400 text-lg max-w-2xl mb-8">
              Share your unique referral code with friends. When they sign up and start trading, you both earn a bonus on their first deposit.
            </p>

            <div className="bg-[#050505] border border-white/10 rounded-2xl p-6 max-w-md">
              <label className="block text-sm font-medium text-gray-400 mb-2 uppercase tracking-wider">Your Unique Referral Code</label>
              <div className="flex items-center space-x-4">
                <div className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 font-mono text-xl font-bold text-white tracking-wider">
                  {referralCode}
                </div>
                <button 
                  onClick={handleCopy}
                  className="bg-emerald-500 hover:bg-emerald-400 text-black p-3 rounded-xl transition-colors flex-shrink-0"
                >
                  {copied ? <CheckCircle2 className="w-6 h-6" /> : <Copy className="w-6 h-6" />}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                <Users className="w-5 h-5 text-blue-500" />
              </div>
              <h3 className="text-gray-400 font-medium">Total Referrals</h3>
            </div>
            <p className="text-3xl font-bold text-white">{stats.totalReferrals}</p>
          </div>
          
          <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-emerald-500" />
              </div>
              <h3 className="text-gray-400 font-medium">Active Traders</h3>
            </div>
            <p className="text-3xl font-bold text-white">{stats.activeReferrals}</p>
          </div>
          
          <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-yellow-500/10 flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-yellow-500" />
              </div>
              <h3 className="text-gray-400 font-medium">Total Earned</h3>
            </div>
            <p className="text-3xl font-bold text-emerald-500">${stats.totalEarned.toFixed(2)}</p>
          </div>
        </div>

        <div className="bg-[#0a0a0a] border border-white/10 rounded-3xl p-8">
          <h2 className="text-xl font-display font-bold mb-6">How it works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="relative">
              <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-emerald-500 font-bold mb-4">1</div>
              <h3 className="font-bold text-white mb-2">Share your code</h3>
              <p className="text-sm text-gray-400">Send your unique referral code to friends, family, or followers.</p>
            </div>
            <div className="relative">
              <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-emerald-500 font-bold mb-4">2</div>
              <h3 className="font-bold text-white mb-2">They sign up</h3>
              <p className="text-sm text-gray-400">Your friends use your code during the registration process.</p>
            </div>
            <div className="relative">
              <div className="w-10 h-10 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-500 font-bold mb-4">3</div>
              <h3 className="font-bold text-white mb-2">You both earn</h3>
              <p className="text-sm text-gray-400">When they make their first deposit and start trading, you both receive a bonus.</p>
            </div>
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
}
