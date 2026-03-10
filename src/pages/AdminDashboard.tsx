import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import DashboardLayout from '../components/DashboardLayout';
import { 
  Users, ArrowDownRight, ArrowUpRight, FileText, 
  Settings, CheckCircle2, XCircle, Search, Bell, 
  TrendingUp, RefreshCw, Filter, ChevronRight,
  User, Mail, Phone, MapPin, Calendar, Clock, LayoutDashboard
} from 'lucide-react';

export default function AdminDashboard({ session }: { session: any }) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  
  // State for data
  const [users, setUsers] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [documents, setDocuments] = useState<any[]>([]);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  const [isAdmin, setIsAdmin] = useState(false);
  const [authChecking, setAuthChecking] = useState(true);
  
  // Strategies & Yields state
  const [strategies, setStrategies] = useState([
    { id: 'Steady Yield Engine', name: 'Steady Yield Engine', apy: 1.3, profit: 0 },
    { id: 'Commodity Alpha', name: 'Commodity Alpha', apy: 7.2, profit: 0 },
    { id: 'Crypto Momentum', name: 'Crypto Momentum', apy: 4.6, profit: 0 },
  ]);
  const [conversionRates, setConversionRates] = useState({
    USDT: 1,
    BTC: 65000,
    ETH: 3500,
    SOL: 150,
    INR: 0.012, // 1 INR = 0.012 USD
    GBP: 1.25,
    EUR: 1.08
  });
  
  // Notification state
  const [notificationMsg, setNotificationMsg] = useState('');
  const [notificationTarget, setNotificationTarget] = useState('all'); // 'all' or user ID
  const [updateTarget, setUpdateTarget] = useState('all'); // 'all' or 'selected'
  
  // List of authorized admin emails
  const ADMIN_EMAILS = ['kffatima44@gmail.com'];

  useEffect(() => {
    // Check if user is admin
    const checkAdminStatus = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user && user.email && ADMIN_EMAILS.includes(user.email)) {
          setIsAdmin(true);
          fetchData();
        } else {
          // Redirect non-admins to dashboard
          navigate('/dashboard');
        }
      } catch (error) {
        console.error('Auth check error:', error);
        navigate('/dashboard');
      } finally {
        setAuthChecking(false);
      }
    };

    checkAdminStatus();
  }, [navigate]);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch users (profiles)
      const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select('*');
      
      if (profilesError) throw profilesError;
      setUsers(profilesData || []);

      // Fetch transactions
      const { data: txData, error: txError } = await supabase
        .from('transactions')
        .select('*, profiles(full_name, email)')
        .order('created_at', { ascending: false });
        
      if (txError) throw txError;
      setTransactions(txData || []);
      
      // Fetch documents
      const { data: docData, error: docError } = await supabase
        .from('support_messages')
        .select('*, profiles(full_name, email)')
        .eq('status', 'document_pending')
        .order('created_at', { ascending: false });
        
      if (!docError && docData) {
        setDocuments(docData);
      }
      
    } catch (error) {
      console.error('Error fetching admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveTransaction = async (id: string, type: string, amount?: number, userId?: string) => {
    try {
      // If it's a deposit and amount is 0 (pending crypto deposit), prompt for amount
      let finalAmount = amount;
      if (type === 'deposit' && (!amount || amount === 0)) {
        const inputAmount = prompt('Enter the confirmed deposit amount:');
        if (!inputAmount || isNaN(Number(inputAmount))) {
          alert('Invalid amount. Approval cancelled.');
          return;
        }
        finalAmount = Number(inputAmount);
      }

      const updateData: any = { status: 'completed' };
      if (finalAmount !== undefined) {
        updateData.amount = finalAmount;
      }

      const { error } = await supabase
        .from('transactions')
        .update(updateData)
        .eq('id', id);

      if (error) throw error;
      
      // If it's a deposit, add to user's balance
      if (type === 'deposit' && userId && finalAmount) {
        const user = users.find(u => u.id === userId);
        if (user) {
          const newBalance = (Number(user.balance) || 0) + finalAmount;
          await supabase.from('profiles').update({ balance: newBalance }).eq('id', userId);
          
          // Update local users state
          setUsers(users.map(u => u.id === userId ? { ...u, balance: newBalance } : u));
        }
      }
      
      // Update local state
      setTransactions(transactions.map(tx => 
        tx.id === id ? { ...tx, status: 'completed', amount: finalAmount !== undefined ? finalAmount : tx.amount } : tx
      ));
      
      alert('Transaction approved successfully');
    } catch (error) {
      console.error('Error approving transaction:', error);
      alert('Failed to approve transaction');
    }
  };

  const handleRejectTransaction = async (id: string, type: string, amount?: number, userId?: string) => {
    if (!confirm('Are you sure you want to reject this transaction?')) return;
    
    try {
      const { error } = await supabase
        .from('transactions')
        .update({ status: 'failed' })
        .eq('id', id);

      if (error) throw error;
      
      // If it's a withdrawal, refund the user's balance
      if (type === 'withdrawal' && userId && amount) {
        const user = users.find(u => u.id === userId);
        if (user) {
          const newBalance = (Number(user.balance) || 0) + amount;
          await supabase.from('profiles').update({ balance: newBalance }).eq('id', userId);
          
          // Update local users state
          setUsers(users.map(u => u.id === userId ? { ...u, balance: newBalance } : u));
        }
      }
      
      // Update local state
      setTransactions(transactions.map(tx => 
        tx.id === id ? { ...tx, status: 'failed' } : tx
      ));
      
      alert('Transaction rejected');
    } catch (error) {
      console.error('Error rejecting transaction:', error);
      alert('Failed to reject transaction');
    }
  };

  const handleSendNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!notificationMsg) return;
    
    try {
      if (notificationTarget === 'all') {
        // Send to all users
        const messages = users.map(user => ({
          user_id: user.id,
          text: notificationMsg,
          sender: 'admin'
        }));
        
        const { error } = await supabase.from('support_messages').insert(messages);
        if (error) throw error;
      } else {
        // Send to selected user
        const { error } = await supabase.from('support_messages').insert([{
          user_id: notificationTarget,
          text: notificationMsg,
          sender: 'admin'
        }]);
        if (error) throw error;
      }
      
      alert(`Notification sent to ${notificationTarget === 'all' ? 'all users' : 'selected user'}`);
      setNotificationMsg('');
    } catch (error) {
      console.error('Error sending notification:', error);
      alert('Failed to send notification');
    }
  };

  const handleUpdateStrategies = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const usersToUpdate = updateTarget === 'all' ? users : (selectedUser ? [selectedUser] : []);
      
      if (usersToUpdate.length === 0) {
        alert('No users selected to update. Please select a user first or choose "Apply to all users".');
        return;
      }

      // Calculate total profit to add
      const totalProfit = strategies.reduce((sum, s) => sum + Number(s.profit || 0), 0);
      
      if (totalProfit > 0) {
        // Create yield transactions for users
        const yieldTxs = usersToUpdate.map(user => ({
          user_id: user.id,
          type: 'deposit', // Treat yield as a deposit to balance
          amount: totalProfit,
          status: 'completed',
          strategy: 'Yield Distribution'
        }));
        
        const { error: txError } = await supabase.from('transactions').insert(yieldTxs);
        if (txError) throw txError;
        
        // Update user balances
        for (const user of usersToUpdate) {
          const newBalance = (Number(user.balance) || 0) + totalProfit;
          await supabase.from('profiles').update({ balance: newBalance }).eq('id', user.id);
        }
        
        // Reset profits in state
        setStrategies(strategies.map(s => ({ ...s, profit: 0 })));
      }
      
      alert('Strategies and conversion rates updated successfully. Yields distributed.');
      fetchData(); // Refresh data
    } catch (error) {
      console.error('Error updating strategies:', error);
      alert('Failed to update strategies');
    }
  };

  const renderOverview = () => {
    const pendingDeposits = transactions.filter(tx => tx.type === 'deposit' && tx.status === 'pending');
    const pendingWithdrawals = transactions.filter(tx => tx.type === 'withdrawal' && tx.status === 'pending');
    const totalVolume = transactions.filter(tx => tx.status === 'completed').reduce((sum, tx) => sum + Number(tx.amount || 0), 0);

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-gray-400 font-medium">Total Users</h3>
              <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center">
                <Users className="w-5 h-5 text-blue-500" />
              </div>
            </div>
            <p className="text-3xl font-display font-bold text-white">{users.length}</p>
          </div>
          <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-gray-400 font-medium">Pending Deposits</h3>
              <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center">
                <ArrowDownRight className="w-5 h-5 text-emerald-500" />
              </div>
            </div>
            <p className="text-3xl font-display font-bold text-white">{pendingDeposits.length}</p>
          </div>
          <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-gray-400 font-medium">Pending Withdrawals</h3>
              <div className="w-10 h-10 bg-red-500/10 rounded-xl flex items-center justify-center">
                <ArrowUpRight className="w-5 h-5 text-red-500" />
              </div>
            </div>
            <p className="text-3xl font-display font-bold text-white">{pendingWithdrawals.length}</p>
          </div>
          <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-gray-400 font-medium">Total Volume</h3>
              <div className="w-10 h-10 bg-purple-500/10 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-purple-500" />
              </div>
            </div>
            <p className="text-3xl font-display font-bold text-white">${totalVolume.toLocaleString()}</p>
          </div>
        </div>

        <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-6">
          <h3 className="text-xl font-display font-bold text-white mb-6">Recent Activity</h3>
          <div className="space-y-4">
            {transactions.slice(0, 5).map((tx) => (
              <div key={tx.id} className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/5">
                <div className="flex items-center space-x-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    tx.type === 'deposit' ? 'bg-emerald-500/10 text-emerald-500' :
                    tx.type === 'withdrawal' ? 'bg-red-500/10 text-red-500' :
                    'bg-blue-500/10 text-blue-500'
                  }`}>
                    {tx.type === 'deposit' ? <ArrowDownRight className="w-5 h-5" /> : 
                     tx.type === 'withdrawal' ? <ArrowUpRight className="w-5 h-5" /> : 
                     <TrendingUp className="w-5 h-5" />}
                  </div>
                  <div>
                    <p className="font-medium text-white capitalize">{tx.type}</p>
                    <p className="text-sm text-gray-400">{tx.profiles?.full_name || 'Unknown User'} • {new Date(tx.created_at).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-white">{tx.amount} {tx.strategy === 'INR' ? 'INR' : 'USD'}</p>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    tx.status === 'completed' ? 'bg-emerald-500/10 text-emerald-500' :
                    tx.status === 'pending' ? 'bg-yellow-500/10 text-yellow-500' :
                    'bg-red-500/10 text-red-500'
                  }`}>
                    {tx.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderUsers = () => {
    if (selectedUser) {
      const userTxs = transactions.filter(tx => tx.user_id === selectedUser.id);
      const userDeposits = userTxs.filter(tx => tx.type === 'deposit');
      const userWithdrawals = userTxs.filter(tx => tx.type === 'withdrawal');
      
      return (
        <div className="space-y-6">
          <button 
            onClick={() => setSelectedUser(null)}
            className="text-gray-400 hover:text-white flex items-center space-x-2 transition-colors"
          >
            <ChevronRight className="w-4 h-4 rotate-180" />
            <span>Back to Users</span>
          </button>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* User Profile Card */}
            <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-6 lg:col-span-1">
              <div className="flex flex-col items-center text-center mb-6">
                <div className="w-24 h-24 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-full flex items-center justify-center text-black font-bold text-3xl mb-4">
                  {(selectedUser.full_name || 'U').charAt(0).toUpperCase()}
                </div>
                <h2 className="text-2xl font-display font-bold text-white">{selectedUser.full_name || 'Unknown'}</h2>
                <p className="text-gray-400">{selectedUser.email || 'No email'}</p>
                <div className="mt-4 px-3 py-1 bg-emerald-500/10 text-emerald-500 rounded-full text-sm font-medium">
                  Balance: ${selectedUser.balance || 0}
                </div>
              </div>
              
              <div className="space-y-4 border-t border-white/10 pt-6">
                <div className="flex items-center space-x-3 text-gray-300">
                  <MapPin className="w-5 h-5 text-gray-500" />
                  <span>{selectedUser.country || 'Not provided'}</span>
                </div>
                <div className="flex items-center space-x-3 text-gray-300">
                  <Calendar className="w-5 h-5 text-gray-500" />
                  <span>Joined {new Date(selectedUser.created_at).toLocaleDateString()}</span>
                </div>
              </div>
              
              <div className="mt-8 pt-6 border-t border-white/10">
                <h3 className="text-sm font-medium text-gray-400 mb-4 uppercase tracking-wider">Send Notification</h3>
                <form onSubmit={(e) => {
                  e.preventDefault();
                  setNotificationTarget(selectedUser.id);
                  handleSendNotification(e);
                }} className="space-y-3">
                  <textarea
                    value={notificationMsg}
                    onChange={(e) => setNotificationMsg(e.target.value)}
                    placeholder="Type message here..."
                    className="w-full bg-[#050505] border border-white/10 rounded-xl p-3 text-white text-sm focus:outline-none focus:border-emerald-500 min-h-[100px]"
                  />
                  <button type="submit" className="w-full bg-emerald-500 hover:bg-emerald-400 text-black font-bold py-2 rounded-xl transition-all">
                    Send to User
                  </button>
                </form>
              </div>
            </div>
            
            {/* User Transactions */}
            <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-6 lg:col-span-2">
              <h3 className="text-xl font-display font-bold text-white mb-6">Transaction History</h3>
              
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-[#050505] border border-white/5 rounded-xl p-4">
                  <p className="text-gray-400 text-sm mb-1">Total Deposits</p>
                  <p className="text-xl font-bold text-white">
                    ${userDeposits.filter(tx => tx.status === 'completed').reduce((sum, tx) => sum + Number(tx.amount || 0), 0)}
                  </p>
                </div>
                <div className="bg-[#050505] border border-white/5 rounded-xl p-4">
                  <p className="text-gray-400 text-sm mb-1">Total Withdrawals</p>
                  <p className="text-xl font-bold text-white">
                    ${userWithdrawals.filter(tx => tx.status === 'completed').reduce((sum, tx) => sum + Number(tx.amount || 0), 0)}
                  </p>
                </div>
              </div>
              
              <div className="overflow-x-auto scrollbar-hide">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/10 text-sm text-gray-400">
                      <th className="pb-3 font-medium">Date</th>
                      <th className="pb-3 font-medium">Type</th>
                      <th className="pb-3 font-medium">Amount</th>
                      <th className="pb-3 font-medium">Status</th>
                      <th className="pb-3 font-medium text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm">
                    {userTxs.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-gray-500">No transactions found</td>
                      </tr>
                    ) : (
                      userTxs.map(tx => (
                        <tr key={tx.id} className="border-b border-white/5 hover:bg-white/5">
                          <td className="py-3 text-gray-300">{new Date(tx.created_at).toLocaleDateString()}</td>
                          <td className="py-3 text-white capitalize">{tx.type}</td>
                          <td className="py-3 text-white font-medium">{tx.amount} {tx.strategy === 'INR' ? 'INR' : 'USD'}</td>
                          <td className="py-3">
                            <span className={`text-xs px-2 py-1 rounded-full ${
                              tx.status === 'completed' ? 'bg-emerald-500/10 text-emerald-500' :
                              tx.status === 'pending' ? 'bg-yellow-500/10 text-yellow-500' :
                              'bg-red-500/10 text-red-500'
                            }`}>
                              {tx.status}
                            </span>
                          </td>
                          <td className="py-3 text-right">
                            {tx.status === 'pending' && (
                              <div className="flex items-center justify-end space-x-2">
                                <button onClick={() => handleApproveTransaction(tx.id, tx.type, tx.amount, tx.user_id)} className="p-1 text-emerald-500 hover:bg-emerald-500/10 rounded">
                                  <CheckCircle2 className="w-4 h-4" />
                                </button>
                                <button onClick={() => handleRejectTransaction(tx.id, tx.type, tx.amount, tx.user_id)} className="p-1 text-red-500 hover:bg-red-500/10 rounded">
                                  <XCircle className="w-4 h-4" />
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-display font-bold text-white">Client Management</h3>
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input 
              type="text" 
              placeholder="Search users..." 
              className="bg-[#050505] border border-white/10 rounded-xl pl-9 pr-4 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-sm text-gray-400">
                <th className="pb-3 font-medium">Name</th>
                <th className="pb-3 font-medium">Email</th>
                <th className="pb-3 font-medium">Country</th>
                <th className="pb-3 font-medium">Balance</th>
                <th className="pb-3 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {users.map(user => (
                <tr key={user.id} className="border-b border-white/5 hover:bg-white/5 cursor-pointer" onClick={() => setSelectedUser(user)}>
                  <td className="py-4 text-white font-medium flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-500 flex items-center justify-center font-bold text-xs">
                      {(user.full_name || 'U').charAt(0).toUpperCase()}
                    </div>
                    <span>{user.full_name || 'Unknown'}</span>
                  </td>
                  <td className="py-4 text-gray-300">{user.email || 'N/A'}</td>
                  <td className="py-4 text-gray-300">{user.country || 'N/A'}</td>
                  <td className="py-4 text-white font-medium">${user.balance || 0}</td>
                  <td className="py-4 text-right">
                    <button className="text-emerald-500 hover:text-emerald-400 text-sm font-medium">
                      View Profile
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderTransactions = (type: 'deposit' | 'withdrawal') => {
    const filteredTxs = transactions.filter(tx => tx.type === type);
    
    return (
      <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-6">
        <h3 className="text-xl font-display font-bold text-white mb-6 capitalize">{type}s Management</h3>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-sm text-gray-400">
                <th className="pb-3 font-medium">Date</th>
                <th className="pb-3 font-medium">User</th>
                <th className="pb-3 font-medium">Method/Asset</th>
                <th className="pb-3 font-medium">Amount</th>
                <th className="pb-3 font-medium">Status</th>
                <th className="pb-3 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {filteredTxs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-gray-500">No {type}s found</td>
                </tr>
              ) : (
                filteredTxs.map(tx => (
                  <tr key={tx.id} className="border-b border-white/5 hover:bg-white/5">
                    <td className="py-4 text-gray-300">{new Date(tx.created_at).toLocaleString()}</td>
                    <td className="py-4 text-white font-medium">{tx.profiles?.full_name || 'Unknown'}</td>
                    <td className="py-4 text-gray-300">{tx.strategy || 'N/A'}</td>
                    <td className="py-4 text-white font-bold">{tx.amount} {tx.strategy === 'INR' ? 'INR' : 'USD'}</td>
                    <td className="py-4">
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        tx.status === 'completed' ? 'bg-emerald-500/10 text-emerald-500' :
                        tx.status === 'pending' ? 'bg-yellow-500/10 text-yellow-500' :
                        'bg-red-500/10 text-red-500'
                      }`}>
                        {tx.status}
                      </span>
                    </td>
                    <td className="py-4 text-right">
                      {tx.status === 'pending' ? (
                        <div className="flex items-center justify-end space-x-2">
                          <button 
                            onClick={() => handleApproveTransaction(tx.id, tx.type, tx.amount, tx.user_id)} 
                            className="bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500 hover:text-black px-3 py-1 rounded-lg text-xs font-bold transition-colors"
                          >
                            Approve
                          </button>
                          <button 
                            onClick={() => handleRejectTransaction(tx.id, tx.type, tx.amount, tx.user_id)} 
                            className="bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white px-3 py-1 rounded-lg text-xs font-bold transition-colors"
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-gray-500 text-xs">Processed</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const handleApproveDocument = async (id: string, userId: string) => {
    try {
      // Mark document as approved
      await supabase.from('support_messages').update({ status: 'document_approved' }).eq('id', id);
      
      // Send notification to user
      await supabase.from('support_messages').insert([{
        user_id: userId,
        text: 'Your identity verification document has been approved.',
        sender: 'admin'
      }]);
      
      setDocuments(documents.filter(doc => doc.id !== id));
      alert('Document approved');
    } catch (error) {
      console.error('Error approving document:', error);
      alert('Failed to approve document');
    }
  };

  const handleRejectDocument = async (id: string, userId: string) => {
    try {
      // Mark document as rejected
      await supabase.from('support_messages').update({ status: 'document_rejected' }).eq('id', id);
      
      // Send notification to user
      await supabase.from('support_messages').insert([{
        user_id: userId,
        text: 'Your identity verification document was rejected. Please upload a clearer image.',
        sender: 'admin'
      }]);
      
      setDocuments(documents.filter(doc => doc.id !== id));
      alert('Document rejected');
    } catch (error) {
      console.error('Error rejecting document:', error);
      alert('Failed to reject document');
    }
  };

  const renderDocuments = () => {
    return (
      <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-6">
        <h3 className="text-xl font-display font-bold text-white mb-6">Document Verification</h3>
        
        {documents.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center border-2 border-dashed border-white/10 rounded-xl">
            <FileText className="w-12 h-12 text-gray-500 mb-4" />
            <h4 className="text-lg font-medium text-white mb-2">No Pending Documents</h4>
            <p className="text-gray-400 max-w-md">
              All user verification documents have been processed. New submissions will appear here for approval.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {documents.map(doc => {
              // Parse the text which is in format: DOCUMENT_UPLOAD:type:filename:base64
              const parts = doc.text.split(':');
              const docType = parts[1] || 'Unknown';
              const fileName = parts[2] || 'document';
              const base64Data = parts.slice(3).join(':'); // Rejoin the rest in case base64 has colons
              
              return (
                <div key={doc.id} className="bg-[#050505] border border-white/10 rounded-xl p-4 flex flex-col">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h4 className="font-bold text-white">{doc.profiles?.full_name || 'Unknown User'}</h4>
                      <p className="text-sm text-gray-400">{doc.profiles?.email}</p>
                    </div>
                    <span className="bg-yellow-500/10 text-yellow-500 text-xs px-2 py-1 rounded-full font-medium">
                      Pending
                    </span>
                  </div>
                  
                  <div className="mb-4">
                    <p className="text-sm text-gray-400 mb-1">Document Type: <span className="text-white capitalize">{docType}</span></p>
                    <p className="text-sm text-gray-400">File: <span className="text-white">{fileName}</span></p>
                  </div>
                  
                  {base64Data && base64Data.startsWith('data:image') ? (
                    <div className="w-full h-48 bg-white/5 rounded-lg mb-4 overflow-hidden flex items-center justify-center">
                      <img src={base64Data} alt="Document" className="max-w-full max-h-full object-contain" />
                    </div>
                  ) : (
                    <div className="w-full h-48 bg-white/5 rounded-lg mb-4 flex items-center justify-center text-gray-500">
                      <FileText className="w-12 h-12" />
                    </div>
                  )}
                  
                  <div className="mt-auto flex space-x-3">
                    <button 
                      onClick={() => handleApproveDocument(doc.id, doc.user_id)}
                      className="flex-1 bg-emerald-500 hover:bg-emerald-400 text-black font-bold py-2 rounded-lg transition-colors"
                    >
                      Approve
                    </button>
                    <button 
                      onClick={() => handleRejectDocument(doc.id, doc.user_id)}
                      className="flex-1 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white font-bold py-2 rounded-lg transition-colors"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  const renderStrategies = () => {
    return (
      <div className="space-y-6">
        <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-6">
          <h3 className="text-xl font-display font-bold text-white mb-2">Strategies & Yield Control</h3>
          <p className="text-gray-400 mb-6 text-sm">Update the performance and conversion rates across the platform.</p>
          
          <form onSubmit={handleUpdateStrategies} className="space-y-8">
            <div>
              <h4 className="text-lg font-medium text-white mb-4 border-b border-white/10 pb-2">Strategy Performance</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {strategies.map((strategy, index) => (
                  <div key={strategy.id} className="bg-[#050505] border border-white/5 rounded-xl p-4">
                    <p className="font-medium text-white mb-3">{strategy.name}</p>
                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs text-gray-400 mb-1">Current APY (%)</label>
                        <input 
                          type="number" 
                          step="0.1"
                          value={strategy.apy}
                          onChange={(e) => {
                            const newStrats = [...strategies];
                            newStrats[index].apy = Number(e.target.value);
                            setStrategies(newStrats);
                          }}
                          className="w-full bg-transparent border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:border-emerald-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-400 mb-1">Add Profit (USD)</label>
                        <input 
                          type="number" 
                          value={strategy.profit}
                          onChange={(e) => {
                            const newStrats = [...strategies];
                            newStrats[index].profit = Number(e.target.value);
                            setStrategies(newStrats);
                          }}
                          className="w-full bg-transparent border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:border-emerald-500 focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div>
              <h4 className="text-lg font-medium text-white mb-4 border-b border-white/10 pb-2">Conversion Rates</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {Object.entries(conversionRates).map(([currency, rate]) => (
                  <div key={currency}>
                    <label className="block text-xs text-gray-400 mb-1">1 {currency} = USD</label>
                    <input 
                      type="number" 
                      step="0.000001"
                      value={rate}
                      onChange={(e) => setConversionRates({...conversionRates, [currency]: Number(e.target.value)})}
                      className="w-full bg-[#050505] border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            </div>
            
            <div className="pt-4 border-t border-white/10 flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <label className="flex items-center space-x-2 text-sm text-gray-300">
                  <input type="radio" name="updateTarget" value="all" checked={updateTarget === 'all'} onChange={() => setUpdateTarget('all')} className="text-emerald-500 focus:ring-emerald-500" />
                  <span>Apply to all users</span>
                </label>
                <label className="flex items-center space-x-2 text-sm text-gray-300">
                  <input type="radio" name="updateTarget" value="selected" checked={updateTarget === 'selected'} onChange={() => setUpdateTarget('selected')} className="text-emerald-500 focus:ring-emerald-500" />
                  <span>Selected users only</span>
                </label>
              </div>
              <button type="submit" className="bg-emerald-500 hover:bg-emerald-400 text-black font-bold py-2 px-6 rounded-xl transition-all">
                Publish Updates
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  if (authChecking) {
    return (
      <DashboardLayout session={session}>
        <div className="flex items-center justify-center h-full min-h-[60vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
        </div>
      </DashboardLayout>
    );
  }

  if (!isAdmin) {
    return (
      <DashboardLayout session={session}>
        <div className="flex flex-col items-center justify-center h-full min-h-[60vh] text-center">
          <XCircle className="w-16 h-16 text-red-500 mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">Access Denied</h2>
          <p className="text-gray-400 max-w-md">
            You do not have permission to view this page. If you believe this is an error, please contact support.
          </p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout session={session}>
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold text-white">Admin Control Panel</h1>
            <p className="text-gray-400">Manage users, transactions, and platform settings.</p>
          </div>
          <button onClick={fetchData} className="flex items-center space-x-2 bg-white/5 hover:bg-white/10 text-white px-4 py-2 rounded-xl border border-white/10 transition-colors">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh Data</span>
          </button>
        </div>

        {/* Admin Navigation */}
        <div className="flex overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 scrollbar-hide">
          <div className="flex space-x-2 bg-[#0a0a0a] p-1.5 rounded-2xl border border-white/10 min-w-max">
            {[
              { id: 'overview', label: 'Overview', icon: LayoutDashboard },
              { id: 'users', label: 'Clients', icon: Users },
              { id: 'deposits', label: 'Deposits', icon: ArrowDownRight },
              { id: 'withdrawals', label: 'Withdrawals', icon: ArrowUpRight },
              { id: 'documents', label: 'Documents', icon: FileText },
              { id: 'strategies', label: 'Yields & Rates', icon: TrendingUp },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setSelectedUser(null);
                }}
                className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  activeTab === tab.id
                    ? 'bg-emerald-500 text-black shadow-[0_0_15px_rgba(16,185,129,0.3)]'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Content Area */}
        <div className="min-h-[500px]">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : (
            <>
              {activeTab === 'overview' && renderOverview()}
              {activeTab === 'users' && renderUsers()}
              {activeTab === 'deposits' && renderTransactions('deposit')}
              {activeTab === 'withdrawals' && renderTransactions('withdrawal')}
              {activeTab === 'documents' && renderDocuments()}
              {activeTab === 'strategies' && renderStrategies()}
            </>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
