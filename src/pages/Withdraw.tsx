import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import DashboardLayout from '../components/DashboardLayout';
import { ArrowLeft, CheckCircle2, AlertTriangle } from 'lucide-react';

export default function Withdraw({ session }: { session: any }) {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<any>(null);
  const [currency, setCurrency] = useState('USDT');
  const [network, setNetwork] = useState('TRC20');
  const [address, setAddress] = useState('');
  const [amount, setAmount] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [cryptoWallets, setCryptoWallets] = useState<any[]>([]);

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

        const { data: { user } } = await supabase.auth.getUser();
        if (user?.user_metadata) {
          setCryptoWallets(user.user_metadata.cryptoWallets || []);
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
      }
    }

    fetchProfile();
  }, [session.user.id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      if (!profile || profile.balance < Number(amount)) {
        alert('Insufficient balance');
        setIsSubmitting(false);
        return;
      }

      // Deduct from balance
      const newBalance = profile.balance - Number(amount);
      await supabase.from('profiles').update({ balance: newBalance }).eq('id', session.user.id);

      // Insert transaction
      const { error: txError } = await supabase.from('transactions').insert([{
        user_id: session.user.id,
        type: 'withdrawal',
        amount: Number(amount),
        currency: currency,
        status: 'pending',
        network: network,
        address: address,
        strategy: 'Main Wallet'
      }]);

      if (txError) throw txError;

      // Save crypto wallet if it's new
      const isExisting = cryptoWallets.some(wallet => wallet.address === address);
      if (!isExisting) {
        const newWallet = {
          id: Date.now().toString(),
          network: `${currency} ${network}`,
          address,
        };
        const newWallets = [...cryptoWallets, newWallet];
        await supabase.auth.updateUser({ data: { cryptoWallets: newWallets } });
        setCryptoWallets(newWallets);
      }

      setIsSubmitting(false);
      setIsSuccess(true);
    } catch (error) {
      console.error('Error processing withdrawal:', error);
      setIsSubmitting(false);
      alert('Failed to process withdrawal. Please try again.');
    }
  };

  if (isSuccess) {
    return (
      <DashboardLayout session={session}>
        <div className="max-w-2xl mx-auto flex flex-col items-center justify-center py-20">
          <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mb-6">
            <CheckCircle2 className="w-10 h-10 text-emerald-500" />
          </div>
          <h2 className="text-3xl font-display font-bold text-white mb-4">Withdrawal Initiated</h2>
          <p className="text-gray-400 text-center mb-8">
            Your request to withdraw {amount} {currency} via {network} network has been received. 
            It will be processed shortly.
          </p>
          <button 
            onClick={() => navigate('/dashboard')}
            className="bg-emerald-500 hover:bg-emerald-400 text-black font-bold py-3 px-8 rounded-xl transition-all"
          >
            Back to Dashboard
          </button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout session={session}>
      <div className="max-w-3xl mx-auto space-y-8">
        <button 
          onClick={() => navigate('/dashboard')}
          className="text-gray-400 hover:text-white flex items-center space-x-2 transition-colors mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </button>

        <div className="bg-[#0a0a0a] border border-white/10 rounded-3xl p-8 md:p-10">
          <h1 className="text-3xl font-display font-bold text-white mb-2">Withdraw Crypto</h1>
          <p className="text-gray-400 mb-8">Transfer your crypto assets to an external wallet.</p>

          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Currency Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Select Currency</label>
              <select 
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full bg-[#050505] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition-colors appearance-none"
              >
                <option value="USDT">USDT (Tether)</option>
                <option value="BTC">BTC (Bitcoin)</option>
                <option value="ETH">ETH (Ethereum)</option>
                <option value="SOL">SOL (Solana)</option>
              </select>
            </div>

            {/* Network Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Select Network</label>
              <select 
                value={network}
                onChange={(e) => setNetwork(e.target.value)}
                className="w-full bg-[#050505] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition-colors appearance-none"
              >
                {currency === 'USDT' && (
                  <>
                    <option value="TRC20">Tron (TRC20)</option>
                    <option value="ERC20">Ethereum (ERC20)</option>
                    <option value="BEP20">BNB Smart Chain (BEP20)</option>
                  </>
                )}
                {currency === 'BTC' && <option value="BTC">Bitcoin</option>}
                {currency === 'ETH' && <option value="ERC20">Ethereum (ERC20)</option>}
                {currency === 'SOL' && <option value="SOL">Solana</option>}
              </select>
            </div>

            {/* Address */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-medium text-gray-400">Withdrawal Address</label>
                {cryptoWallets.length > 0 && (
                  <select
                    className="text-xs bg-transparent text-emerald-500 focus:outline-none cursor-pointer"
                    onChange={(e) => {
                      if (e.target.value) {
                        const wallet = cryptoWallets.find(w => w.id === e.target.value);
                        if (wallet) {
                          setAddress(wallet.address);
                          // Try to infer network from saved wallet
                          const parts = wallet.network.split(' ');
                          if (parts.length > 1) {
                            setNetwork(parts[1]);
                          }
                        }
                      }
                    }}
                  >
                    <option value="">Select saved wallet...</option>
                    {cryptoWallets.map(w => (
                      <option key={w.id} value={w.id}>{w.network} - {w.address.substring(0, 8)}...</option>
                    ))}
                  </select>
                )}
              </div>
              <input 
                type="text" 
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder={`Enter ${network} address`}
                className="w-full bg-[#050505] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition-colors"
              />
              <div className="flex items-start space-x-2 mt-2 text-orange-400/80 text-xs">
                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                <p>Ensure the network matches the withdrawal address. Sending to the wrong network will result in permanent loss of funds.</p>
              </div>
            </div>

            {/* Amount */}
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Amount</label>
              <div className="relative">
                <input 
                  type="number" 
                  required
                  min="0"
                  step="any"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-[#050505] border border-white/10 rounded-xl pl-4 pr-20 py-3 text-white focus:outline-none focus:border-emerald-500 transition-colors"
                />
                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 font-medium">
                  {currency}
                </div>
              </div>
            </div>

            <button 
              type="submit"
              disabled={isSubmitting || !amount || parseFloat(amount) <= 0 || !address}
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-black font-bold py-4 px-8 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(16,185,129,0.2)] hover:shadow-[0_0_30px_rgba(16,185,129,0.4)]"
            >
              {isSubmitting ? 'Processing...' : `Withdraw ${amount || '0'} ${currency}`}
            </button>

          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}
