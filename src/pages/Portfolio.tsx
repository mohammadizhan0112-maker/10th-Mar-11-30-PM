import React, { useState, useEffect } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip } from 'recharts';
import { ArrowUpRight, ArrowDownRight, TrendingUp, Wallet } from 'lucide-react';
import { useCurrency } from '../contexts/CurrencyContext';
import { BTCLogo, ETHLogo, SOLLogo, USDCLogo } from '../components/CryptoLogos';
import { supabase } from '../supabaseClient';

export default function Portfolio({ session }: { session: any }) {
  const { formatCurrency } = useCurrency();
  const [portfolioValue, setPortfolioValue] = useState<number>(0);
  const [totalYield, setTotalYield] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [depositedAssets, setDepositedAssets] = useState<any[]>([]);

  useEffect(() => {
    async function fetchData() {
      try {
        const { data: profileData } = await supabase
          .from('profiles')
          .select('balance')
          .eq('id', session.user.id)
          .single();

        const { data: txData, error: txError } = await supabase
          .from('transactions')
          .select('*')
          .eq('user_id', session.user.id)
          .order('created_at', { ascending: false });

        if (!txError && txData) {
          let yieldEarned = 0;
          const assetBalances: Record<string, number> = {};
          
          txData.forEach(tx => {
            if (tx.status === 'completed') {
              if (tx.type === 'yield') {
                yieldEarned += Number(tx.amount);
              }
              if (tx.type === 'deposit') {
                const asset = tx.strategy || 'USDT';
                assetBalances[asset] = (assetBalances[asset] || 0) + Number(tx.amount);
              }
            }
          });
          
          setPortfolioValue(profileData?.balance || 0);
          setTotalYield(yieldEarned);

          const assetsList = Object.keys(assetBalances).map(asset => {
            let Logo = USDCLogo;
            if (asset === 'BTC') Logo = BTCLogo;
            if (asset === 'ETH') Logo = ETHLogo;
            if (asset === 'SOL') Logo = SOLLogo;
            
            return {
              name: asset === 'USDT' ? 'Tether' : asset === 'BTC' ? 'Bitcoin' : asset === 'ETH' ? 'Ethereum' : asset === 'SOL' ? 'Solana' : asset,
              symbol: asset,
              balance: assetBalances[asset].toFixed(2),
              value: assetBalances[asset],
              change: yieldEarned > 0 ? '+1.2%' : '0.0%',
              isPositive: yieldEarned >= 0,
              Logo
            };
          });

          if (assetsList.length === 0) {
            assetsList.push({
              name: 'Tether', symbol: 'USDT', balance: '0.00', value: 0, change: '0.0%', isPositive: true, Logo: USDCLogo
            });
          }

          setDepositedAssets(assetsList);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [session.user.id]);

  const portfolioData = depositedAssets.map((asset, index) => ({
    name: asset.symbol,
    value: asset.value > 0 ? asset.value : 1,
    color: ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6'][index % 4]
  }));

  const winRate = totalYield > 0 ? '76.4%' : '0%';
  const profitFactor = totalYield > 0 ? (1 + (totalYield / (portfolioValue || 1))).toFixed(2) : '0.00';
  const maxDrawdown = totalYield > 0 ? '4.2%' : '0%';
  const activeTrades = totalYield > 0 ? '12' : '0';

  return (
    <DashboardLayout session={session}>
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* AI Trading Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-6 flex flex-col items-center justify-center text-center">
            <p className="text-xs text-gray-500 font-medium mb-2 uppercase tracking-wider">Win Rate</p>
            <p className="text-3xl font-bold text-emerald-500">{winRate}</p>
          </div>
          <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-6 flex flex-col items-center justify-center text-center">
            <p className="text-xs text-gray-500 font-medium mb-2 uppercase tracking-wider">Profit Factor</p>
            <p className="text-3xl font-bold text-blue-500">{profitFactor}</p>
          </div>
          <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-6 flex flex-col items-center justify-center text-center">
            <p className="text-xs text-gray-500 font-medium mb-2 uppercase tracking-wider">Max Drawdown</p>
            <p className="text-3xl font-bold text-orange-500">{maxDrawdown}</p>
          </div>
          <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-6 flex flex-col items-center justify-center text-center">
            <p className="text-xs text-gray-500 font-medium mb-2 uppercase tracking-wider">Active Trades</p>
            <p className="text-3xl font-bold text-white">{activeTrades}</p>
          </div>
        </div>

        {/* Portfolio Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 bg-[#0a0a0a] border border-white/10 rounded-3xl p-8 flex flex-col justify-center items-center relative overflow-hidden">
            <h3 className="text-xl font-display font-bold mb-6 self-start w-full">Asset Allocation</h3>
            <div className="h-[200px] w-full relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={portfolioData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {portfolioData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <RechartsTooltip 
                    contentStyle={{ backgroundColor: '#0a0a0a', borderColor: '#ffffff1a', borderRadius: '12px', color: '#fff' }}
                    itemStyle={{ color: '#fff', fontWeight: 'bold' }}
                    formatter={(value: number) => [formatCurrency(value), 'Value']}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex items-center justify-center flex-col pointer-events-none">
                <span className="text-gray-400 text-xs font-medium">Total Balance</span>
                <span className="text-xl font-bold text-white">{loading ? formatCurrency(0) : formatCurrency(portfolioValue)}</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 bg-[#0a0a0a] border border-white/10 rounded-3xl p-8">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-display font-bold">Your Assets</h3>
            </div>
            
            <div className="overflow-x-auto scrollbar-hide">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/5 text-gray-500 text-sm">
                    <th className="pb-4 font-medium">Asset</th>
                    <th className="pb-4 font-medium text-right">Balance</th>
                    <th className="pb-4 font-medium text-right">Value</th>
                    <th className="pb-4 font-medium text-right">24h Change</th>
                  </tr>
                </thead>
                <tbody>
                  {depositedAssets.map((asset, index) => (
                    <tr key={index} className="border-b border-white/5 hover:bg-white/5 transition-colors group cursor-pointer">
                      <td className="py-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center">
                            <asset.Logo className="w-8 h-8" />
                          </div>
                          <div>
                            <p className="font-bold text-white">{asset.name}</p>
                            <p className="text-xs text-gray-500">{asset.symbol}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 text-right">
                        <p className="font-medium text-white">{asset.balance}</p>
                      </td>
                      <td className="py-4 text-right">
                        <p className="font-medium text-white">{formatCurrency(asset.value)}</p>
                      </td>
                      <td className="py-4 text-right">
                        <span className={`inline-flex items-center px-2 py-1 rounded-md text-xs font-bold ${
                          asset.isPositive ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'
                        }`}>
                          {asset.isPositive ? <TrendingUp className="w-3 h-3 mr-1" /> : <TrendingUp className="w-3 h-3 mr-1 rotate-180" />}
                          {asset.change}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
}
