import React, { useEffect, useState } from 'react';
import { supabase } from '../supabaseClient';
import { useNavigate } from 'react-router-dom';
import { 
  Activity, ArrowUpRight, ArrowDownRight, 
  TrendingUp, CreditCard, ChevronRight, Calculator, PieChart, Users
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import DashboardLayout from '../components/DashboardLayout';
import AllocateCard from '../components/AllocateCard';
import LiveMarket from '../components/LiveMarket';
import { useCurrency } from '../contexts/CurrencyContext';

interface Profile {
  full_name: string;
  balance: number;
}

const mockChartData1D = [
  { name: '12 AM', value: 15100 },
  { name: '4 AM', value: 15150 },
  { name: '8 AM', value: 15120 },
  { name: '12 PM', value: 15200 },
  { name: '4 PM', value: 15180 },
  { name: '8 PM', value: 15220 },
  { name: 'Now', value: 15240 },
];

const mockChartData1W = [
  { name: 'Mon', value: 12400 },
  { name: 'Tue', value: 12800 },
  { name: 'Wed', value: 12600 },
  { name: 'Thu', value: 13200 },
  { name: 'Fri', value: 13900 },
  { name: 'Sat', value: 14500 },
  { name: 'Sun', value: 15240 },
];

const mockChartData1M = [
  { name: 'Week 1', value: 10200 },
  { name: 'Week 2', value: 11500 },
  { name: 'Week 3', value: 12800 },
  { name: 'Week 4', value: 15240 },
];

const mockChartDataALL = [
  { name: 'Jan', value: 5000 },
  { name: 'Feb', value: 6200 },
  { name: 'Mar', value: 7800 },
  { name: 'Apr', value: 9500 },
  { name: 'May', value: 12400 },
  { name: 'Jun', value: 15240 },
];

type Timeframe = '1D' | '1W' | '1M' | 'ALL';

const mockActivity = [
  { id: 1, type: 'yield', strategy: 'Crypto Momentum', amount: 142.50, time: '2 hours ago', status: 'completed' },
  { id: 2, type: 'deposit', strategy: 'Main Wallet', amount: 5000.00, time: '1 day ago', status: 'completed' },
  { id: 3, type: 'allocation', strategy: 'Steady Yield', amount: -2000.00, time: '2 days ago', status: 'completed' },
  { id: 4, type: 'yield', strategy: 'Commodity Alpha', amount: 84.20, time: '3 days ago', status: 'completed' },
];

const strategies = [
  { name: 'Steady Yield Engine', allocation: 45, value: 6858.00, apy: '+1.3%', color: '#10b981' },
  { name: 'Commodity Alpha', allocation: 30, value: 4572.00, apy: '+7.2%', color: '#f59e0b' },
  { name: 'Crypto Momentum', allocation: 25, value: 3810.00, apy: '+4.6%', color: '#3b82f6' },
];

export default function Dashboard({ session }: { session: any }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [calcAmount, setCalcAmount] = useState<number>(1000);
  const [timeframe, setTimeframe] = useState<Timeframe>('1W');
  const [transactions, setTransactions] = useState<any[]>([]);
  const [totalYield, setTotalYield] = useState<number>(0);
  const { formatCurrency, currency } = useCurrency();
  const navigate = useNavigate();

  const rates: Record<string, number> = {
    USD: 1,
    EUR: 0.92,
    GBP: 0.79,
  };

  const portfolioValue = profile?.balance || 0;
  const principal = portfolioValue - totalYield;
  const growthPercent = principal > 0 ? (totalYield / principal) * 100 : 0;

  // Generate chart data based on actual balance and yield
  const generateChartData = (points: number) => {
    const data = [];
    const startValue = principal;
    const endValue = portfolioValue;
    const difference = endValue - startValue;
    
    for (let i = 0; i < points; i++) {
      // Simple linear progression with some slight randomization for visual effect
      const progress = i / (points - 1);
      const randomJitter = (Math.random() - 0.5) * (difference * 0.05); // 5% jitter
      let value = startValue + (difference * progress);
      if (i > 0 && i < points - 1) {
          value += randomJitter;
      }
      data.push({ name: `Point ${i}`, value: Math.max(0, value) });
    }
    return data;
  };

  const getChartData = () => {
    switch (timeframe) {
      case '1D': return generateChartData(24).map((d, i) => ({ ...d, name: `${i}:00` }));
      case '1M': return generateChartData(30).map((d, i) => ({ ...d, name: `Day ${i+1}` }));
      case 'ALL': return generateChartData(12).map((d, i) => ({ ...d, name: `Month ${i+1}` }));
      case '1W':
      default: return generateChartData(7).map((d, i) => ({ ...d, name: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i] }));
    }
  };

  const convertedChartData = getChartData().map(data => ({
    ...data,
    value: data.value * rates[currency]
  }));

  useEffect(() => {
    async function fetchData() {
      try {
        // Fetch profile
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('full_name, balance')
          .eq('id', session.user.id)
          .single();

        if (profileError) throw profileError;
        setProfile(profileData);

        // Fetch transactions
        const { data: txData, error: txError } = await supabase
          .from('transactions')
          .select('*')
          .eq('user_id', session.user.id)
          .order('created_at', { ascending: false });

        if (!txError && txData) {
          setTransactions(txData);
          
          // Calculate balance from completed transactions
          let yieldEarned = 0;
          
          txData.forEach(tx => {
            if (tx.status === 'completed') {
              if (tx.type === 'yield') {
                yieldEarned += Number(tx.amount);
              }
            }
          });
          
          setTotalYield(yieldEarned);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();

    // Subscribe to real-time changes
    const subscription = supabase
      .channel('public:transactions')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'transactions', filter: `user_id=eq.${session.user.id}` }, payload => {
        console.log('Transaction change received!', payload);
        fetchData(); // Refetch data on change
      })
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, [session.user.id]);

  // Update strategies with actual values
  const strategyYields: Record<string, number> = {
    'Steady Yield Engine': 0,
    'Commodity Alpha': 0,
    'Crypto Momentum': 0,
  };
  
  const strategyInvestments: Record<string, number> = {
    'Steady Yield Engine': 0,
    'Commodity Alpha': 0,
    'Crypto Momentum': 0,
  };
  
  transactions.forEach(tx => {
    if (tx.status === 'completed' && tx.strategy) {
      if (tx.type === 'yield') {
        if (strategyYields[tx.strategy] !== undefined) {
          strategyYields[tx.strategy] += Number(tx.amount);
        }
      } else if (tx.type === 'allocation' || tx.type === 'deposit') {
        if (strategyInvestments[tx.strategy] !== undefined) {
          strategyInvestments[tx.strategy] += Number(tx.amount);
        }
      } else if (tx.type === 'withdrawal') {
        if (strategyInvestments[tx.strategy] !== undefined) {
          strategyInvestments[tx.strategy] -= Number(tx.amount);
        }
      }
    }
  });

  const totalStrategyInvestment = Object.values(strategyInvestments).reduce((a, b) => a + Math.max(0, b), 0);

  const activeStrategies = [
    { 
      name: 'Steady Yield Engine', 
      allocation: totalStrategyInvestment > 0 ? Math.round((Math.max(0, strategyInvestments['Steady Yield Engine']) / totalStrategyInvestment) * 100) : 0, 
      value: Math.max(0, strategyInvestments['Steady Yield Engine']), 
      profit: strategyYields['Steady Yield Engine'], 
      apy: '+1.3%', 
      color: '#10b981' 
    },
    { 
      name: 'Commodity Alpha', 
      allocation: totalStrategyInvestment > 0 ? Math.round((Math.max(0, strategyInvestments['Commodity Alpha']) / totalStrategyInvestment) * 100) : 0, 
      value: Math.max(0, strategyInvestments['Commodity Alpha']), 
      profit: strategyYields['Commodity Alpha'], 
      apy: '+7.2%', 
      color: '#f59e0b' 
    },
    { 
      name: 'Crypto Momentum', 
      allocation: totalStrategyInvestment > 0 ? Math.round((Math.max(0, strategyInvestments['Crypto Momentum']) / totalStrategyInvestment) * 100) : 0, 
      value: Math.max(0, strategyInvestments['Crypto Momentum']), 
      profit: strategyYields['Crypto Momentum'], 
      apy: '+4.6%', 
      color: '#3b82f6' 
    },
  ];

  // Calculate returns based on average APY
  const averageApy = activeStrategies.reduce((acc, s) => acc + parseFloat(s.apy.replace('+', '').replace('%', '')), 0) / activeStrategies.length;
  
  const yearlyReturn = portfolioValue * (averageApy / 100);
  const monthlyReturn = yearlyReturn / 12;
  const weeklyReturn = yearlyReturn / 52;
  const dailyReturn = yearlyReturn / 365;

  return (
    <DashboardLayout session={session}>
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Welcome & Quick Stats */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Balance Card */}
          <div className="lg:col-span-2 bg-gradient-to-br from-[#0a0a0a] to-[#111] border border-white/10 rounded-3xl p-8 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl -mr-20 -mt-20 transition-transform duration-700 group-hover:scale-150"></div>
            
            <div className="relative z-10 flex flex-col h-full justify-between">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4 sm:gap-0">
                <div>
                  <p className="text-gray-400 font-medium mb-1">Total Portfolio Value</p>
                  <h2 className="text-4xl sm:text-5xl font-display font-bold tracking-tight">
                    {loading ? formatCurrency(0) : formatCurrency(portfolioValue)}
                  </h2>
                </div>
                <div className="flex items-center space-x-2 bg-emerald-500/10 text-emerald-400 px-3 py-1.5 rounded-full border border-emerald-500/20 self-start sm:self-auto">
                  <TrendingUp className="w-4 h-4" />
                  <span className="text-sm font-bold">+{growthPercent.toFixed(2)}% ({formatCurrency(totalYield, true)})</span>
                </div>
              </div>
              
              <div className="flex flex-wrap gap-3 mt-4 sm:mt-0">
                <button 
                  onClick={() => navigate('/deposit')}
                  className="flex-1 sm:flex-none bg-emerald-500 hover:bg-emerald-400 text-black font-bold py-3 px-6 rounded-xl transition-all shadow-[0_0_20px_rgba(16,185,129,0.2)] hover:shadow-[0_0_30px_rgba(16,185,129,0.4)] flex items-center justify-center space-x-2"
                >
                  <ArrowDownRight className="w-5 h-5" />
                  <span>Deposit</span>
                </button>
                <button 
                  onClick={() => navigate('/withdraw')}
                  className="flex-1 sm:flex-none bg-white/5 hover:bg-white/10 text-white font-medium py-3 px-6 rounded-xl border border-white/10 transition-all flex items-center justify-center space-x-2"
                >
                  <ArrowUpRight className="w-5 h-5" />
                  <span>Withdraw</span>
                </button>
                <button 
                  onClick={() => navigate('/sell')}
                  className="flex-1 sm:flex-none bg-white/5 hover:bg-white/10 text-white font-medium py-3 px-6 rounded-xl border border-white/10 transition-all flex items-center justify-center space-x-2"
                >
                  <ArrowUpRight className="w-5 h-5" />
                  <span>Sell Crypto</span>
                </button>
                <button 
                  onClick={() => navigate('/referral')}
                  className="flex-1 sm:flex-none bg-white/5 hover:bg-white/10 text-white font-medium py-3 px-6 rounded-xl border border-white/10 transition-all flex items-center justify-center space-x-2"
                >
                  <Users className="w-5 h-5" />
                  <span>Referral</span>
                </button>
              </div>
            </div>
          </div>

          {/* Yield Card */}
          <div className="bg-[#0a0a0a] border border-white/10 rounded-3xl p-8 flex flex-col justify-between relative overflow-hidden">
            <div className="absolute top-0 right-0 p-6 opacity-10">
              <PieChart className="w-24 h-24" />
            </div>
            <div>
              <p className="text-gray-400 font-medium mb-1">Total Yield Earned</p>
              <h3 className="text-3xl font-display font-bold text-emerald-400">{formatCurrency(totalYield, true)}</h3>
            </div>
            <div className="mt-8 space-y-4">
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-500">Daily Returns</span>
                <span className="text-white font-medium">{formatCurrency(dailyReturn, true)}</span>
              </div>
              <div className="w-full h-px bg-white/5"></div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-500">Weekly Returns</span>
                <span className="text-white font-medium">{formatCurrency(weeklyReturn, true)}</span>
              </div>
              <div className="w-full h-px bg-white/5"></div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-500">Monthly Returns</span>
                <span className="text-white font-medium">{formatCurrency(monthlyReturn, true)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Chart Section */}
        <div className="bg-[#0a0a0a] border border-white/10 rounded-3xl p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4 sm:gap-0">
            <div>
              <h3 className="text-xl font-display font-bold">Performance History</h3>
              <p className="text-sm text-gray-400">
                Portfolio growth over the last {timeframe === '1D' ? '24 hours' : timeframe === '1W' ? '7 days' : timeframe === '1M' ? '30 days' : 'year'}
              </p>
            </div>
            <div className="flex bg-white/5 rounded-lg p-1 border border-white/10 w-full sm:w-auto justify-between sm:justify-start">
              {(['1D', '1W', '1M', 'ALL'] as Timeframe[]).map((tf) => (
                <button 
                  key={tf} 
                  onClick={() => setTimeframe(tf)}
                  className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${timeframe === tf ? 'bg-white/10 text-white shadow-sm' : 'text-gray-500 hover:text-gray-300'}`}
                >
                  {tf}
                </button>
              ))}
            </div>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={convertedChartData} margin={{ top: 5, right: 0, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff0a" vertical={false} />
                <XAxis 
                  dataKey="name" 
                  stroke="#ffffff40" 
                  tick={{fill: '#ffffff80', fontSize: 12}} 
                  tickLine={false}
                  axisLine={false}
                  dy={10}
                />
                <YAxis 
                  stroke="#ffffff40" 
                  tick={{fill: '#ffffff80', fontSize: 12}}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => {
                    const symbol = currency === 'USD' ? '$' : currency === 'EUR' ? '€' : '£';
                    return `${symbol}${value/1000}k`;
                  }}
                  dx={-10}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0a0a0a', borderColor: '#ffffff1a', borderRadius: '12px', color: '#fff' }}
                  itemStyle={{ color: '#10b981', fontWeight: 'bold' }}
                  formatter={(value: number) => [
                    new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(value), 
                    'Value'
                  ]}
                />
                <Area 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#10b981" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorValue)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Allocate Assets Card */}
        <div className="mt-8">
          <AllocateCard balance={profile?.balance || 0} />
        </div>

        {/* Bottom Grid: Allocations & Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Allocations */}
          <div className="bg-[#0a0a0a] border border-white/10 rounded-3xl p-6 sm:p-8">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-display font-bold">Active Allocations</h3>
              <button className="text-emerald-500 text-sm font-medium hover:text-emerald-400 flex items-center">
                Manage <ChevronRight className="w-4 h-4 ml-1" />
              </button>
            </div>
            <div className="space-y-6">
              {activeStrategies.map((strategy, i) => (
                <div key={i}>
                  <div className="flex justify-between items-end mb-2">
                    <div>
                      <p className="font-medium text-white">{strategy.name}</p>
                      <p className="text-sm text-gray-500">{formatCurrency(strategy.value)} • <span className="text-emerald-500">Yield: {formatCurrency(strategy.profit, true)}</span></p>
                    </div>
                    <span className="text-sm font-bold text-white">{strategy.allocation}%</span>
                  </div>
                  <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                    <div 
                      className="h-full rounded-full" 
                      style={{ width: `${strategy.allocation}%`, backgroundColor: strategy.color }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-[#0a0a0a] border border-white/10 rounded-3xl p-6 sm:p-8">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-display font-bold">Recent Activity</h3>
              <button className="text-gray-400 hover:text-white transition-colors">
                <Activity className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              {transactions.length === 0 ? (
                <p className="text-gray-500 text-center py-4">No recent activity</p>
              ) : (
                transactions.slice(0, 4).map((activity) => (
                  <div key={activity.id} className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors cursor-pointer">
                    <div className="flex items-center space-x-4">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        activity.type === 'yield' ? 'bg-emerald-500/10 text-emerald-500' :
                        activity.type === 'deposit' ? 'bg-blue-500/10 text-blue-500' :
                        activity.type === 'withdrawal' ? 'bg-red-500/10 text-red-500' :
                        'bg-orange-500/10 text-orange-500'
                      }`}>
                        {activity.type === 'yield' ? <TrendingUp className="w-5 h-5" /> :
                         activity.type === 'deposit' ? <ArrowDownRight className="w-5 h-5" /> :
                         activity.type === 'withdrawal' ? <ArrowUpRight className="w-5 h-5" /> :
                         <CreditCard className="w-5 h-5" />}
                      </div>
                      <div>
                        <p className="font-medium text-white capitalize">{activity.type}</p>
                        <p className="text-xs text-gray-500">{activity.strategy || 'Main Wallet'} • {new Date(activity.created_at).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className={`font-bold ${activity.amount > 0 ? 'text-emerald-400' : 'text-white'}`}>
                      {formatCurrency(activity.amount, true)}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

        {/* Profit Calculator */}
        <div className="bg-[#0a0a0a] border border-white/10 rounded-3xl p-6 sm:p-8 pb-12 mb-12">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-display font-bold flex items-center"><Calculator className="w-5 h-5 mr-2 text-emerald-500"/> Profit Calculator</h3>
          </div>
          <div className="flex flex-col md:flex-row gap-8">
            <div className="w-full md:w-1/3">
              <label className="block text-sm font-medium text-gray-400 mb-2">Investment Amount ({currency})</label>
              <input 
                type="number" 
                value={Math.round(calcAmount * rates[currency] * 100) / 100}
                onChange={(e) => setCalcAmount(Number(e.target.value) / rates[currency])}
                className="w-full bg-[#050505] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </div>
            <div className="w-full md:w-2/3 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {activeStrategies.map((s, i) => {
                const apyNum = parseFloat(s.apy.replace('+', '').replace('%', ''));
                const profit = calcAmount * (apyNum / 100);
                return (
                  <div key={i} className="bg-white/5 border border-white/5 rounded-2xl p-4 flex flex-col justify-center">
                    <p className="text-sm text-gray-400 mb-1">{s.name}</p>
                    <p className="text-2xl font-bold text-white mb-1">{formatCurrency(calcAmount + profit)}</p>
                    <p className="text-sm text-emerald-500 font-medium">{formatCurrency(profit, true)} ({s.apy})</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Real-time Intelligence */}
        <div className="mt-12">
          <LiveMarket isDashboard={true} />
        </div>

      </div>
    </DashboardLayout>
  );
}
