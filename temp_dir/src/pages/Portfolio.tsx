import React from 'react';
import DashboardLayout from '../components/DashboardLayout';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip } from 'recharts';
import { ArrowUpRight, ArrowDownRight, TrendingUp, Wallet } from 'lucide-react';
import { useCurrency } from '../contexts/CurrencyContext';
import { BTCLogo, ETHLogo, SOLLogo, USDCLogo } from '../components/CryptoLogos';

const portfolioData = [
  { name: 'Bitcoin (BTC)', value: 8500, color: '#f59e0b' },
  { name: 'Ethereum (ETH)', value: 4200, color: '#3b82f6' },
  { name: 'Solana (SOL)', value: 1540.50, color: '#10b981' },
  { name: 'USDC', value: 1000, color: '#2563eb' },
];

const assets = [
  { name: 'Bitcoin', symbol: 'BTC', balance: '0.125', value: 8500.00, change: '+5.2%', isPositive: true, Logo: BTCLogo },
  { name: 'Ethereum', symbol: 'ETH', balance: '1.85', value: 4200.00, change: '+2.1%', isPositive: true, Logo: ETHLogo },
  { name: 'Solana', symbol: 'SOL', balance: '12.5', value: 1540.50, change: '-1.5%', isPositive: false, Logo: SOLLogo },
  { name: 'USD Coin', symbol: 'USDC', balance: '1,000.00', value: 1000.00, change: '0.0%', isPositive: true, Logo: USDCLogo },
];

export default function Portfolio({ session }: { session: any }) {
  const { formatCurrency } = useCurrency();

  return (
    <DashboardLayout session={session}>
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* AI Trading Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-6 flex flex-col items-center justify-center text-center">
            <p className="text-xs text-gray-500 font-medium mb-2 uppercase tracking-wider">Win Rate</p>
            <p className="text-3xl font-bold text-emerald-500">76.4%</p>
          </div>
          <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-6 flex flex-col items-center justify-center text-center">
            <p className="text-xs text-gray-500 font-medium mb-2 uppercase tracking-wider">Profit Factor</p>
            <p className="text-3xl font-bold text-blue-500">2.14</p>
          </div>
          <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-6 flex flex-col items-center justify-center text-center">
            <p className="text-xs text-gray-500 font-medium mb-2 uppercase tracking-wider">Max Drawdown</p>
            <p className="text-3xl font-bold text-orange-500">4.2%</p>
          </div>
          <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-6 flex flex-col items-center justify-center text-center">
            <p className="text-xs text-gray-500 font-medium mb-2 uppercase tracking-wider">Active Trades</p>
            <p className="text-3xl font-bold text-white">12</p>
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
                <span className="text-xl font-bold text-white">{formatCurrency(15240.50)}</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 bg-[#0a0a0a] border border-white/10 rounded-3xl p-8">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-display font-bold">Your Assets</h3>
            </div>
            
            <div className="overflow-x-auto">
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
                  {assets.map((asset, index) => (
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
