import React, { useState } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import { Bell, ShieldAlert, TrendingUp, ArrowDownRight, CheckCircle2, Info, ChevronDown } from 'lucide-react';

const initialNotifications = [
  { 
    id: 1, 
    type: 'alert', 
    title: 'Security Alert', 
    message: 'New login detected from Chrome on Mac OS.', 
    details: 'We noticed a new login to your account from a device we don\'t recognize.\n\nDevice: Chrome on Mac OS\nLocation: San Francisco, CA, USA\nIP Address: 192.168.1.1\n\nIf this was you, you can ignore this alert. If you don\'t recognize this activity, please change your password immediately and contact support.',
    time: '10 mins ago', 
    read: false, 
    icon: ShieldAlert, 
    color: 'text-red-500', 
    bg: 'bg-red-500/10' 
  },
  { 
    id: 2, 
    type: 'success', 
    title: 'Deposit Successful', 
    message: 'Your deposit of $5,000.00 has been confirmed.', 
    details: 'Transaction ID: 0x8f7a...3b2c\nAmount: $5,000.00 USD\nStatus: Confirmed\n\nYour funds are now available in your Main Wallet and ready to be allocated to strategies.',
    time: '2 hours ago', 
    read: false, 
    icon: ArrowDownRight, 
    color: 'text-emerald-500', 
    bg: 'bg-emerald-500/10' 
  },
  { 
    id: 3, 
    type: 'info', 
    title: 'Strategy Update', 
    message: 'Crypto Momentum strategy has been rebalanced.', 
    details: 'The Crypto Momentum strategy has undergone its scheduled rebalancing to maintain optimal asset allocation.\n\nChanges:\n- Increased BTC exposure by 2.5%\n- Decreased ETH exposure by 1.2%\n- Added SOL position (1.5%)\n\nNo action is required on your part.',
    time: '5 hours ago', 
    read: true, 
    icon: TrendingUp, 
    color: 'text-blue-500', 
    bg: 'bg-blue-500/10' 
  },
  { 
    id: 4, 
    type: 'system', 
    title: 'System Maintenance', 
    message: 'Scheduled maintenance will occur on Sunday at 2 AM UTC.', 
    details: 'We will be performing routine system maintenance to upgrade our database infrastructure. \n\nDuring this window (approximately 2 hours), the dashboard will be in read-only mode. Deposits, withdrawals, and strategy allocations will be temporarily paused. Your funds remain secure.',
    time: '1 day ago', 
    read: true, 
    icon: Info, 
    color: 'text-gray-400', 
    bg: 'bg-white/5' 
  },
  { 
    id: 5, 
    type: 'success', 
    title: 'Yield Distributed', 
    message: 'You earned $142.50 from Steady Yield Engine.', 
    details: 'Your weekly yield from the Steady Yield Engine has been successfully distributed to your Main Wallet.\n\nYield Amount: $142.50\nAPY: 12.4%\nPeriod: Oct 20 - Oct 27, 2023',
    time: '2 days ago', 
    read: true, 
    icon: CheckCircle2, 
    color: 'text-emerald-500', 
    bg: 'bg-emerald-500/10' 
  },
];

export default function Notifications({ session }: { session: any }) {
  const [notifications, setNotifications] = useState(initialNotifications);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const markAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  const toggleNotification = (id: number) => {
    setExpandedId(expandedId === id ? null : id);
    
    // Mark as read when opened
    setNotifications(notifications.map(n => 
      n.id === id ? { ...n, read: true } : n
    ));
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <DashboardLayout session={session}>
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4 sm:gap-0">
          <div>
            <h2 className="text-3xl font-display font-bold tracking-tight flex items-center">
              <Bell className="w-8 h-8 mr-3 text-emerald-500" />
              Notifications
            </h2>
            <p className="text-gray-400 mt-2">View your recent alerts, updates, and system logs.</p>
          </div>
          {unreadCount > 0 && (
            <button 
              onClick={markAllAsRead}
              className="bg-white/5 hover:bg-white/10 text-white text-sm font-medium py-2 px-4 rounded-lg border border-white/10 transition-all"
            >
              Mark all as read
            </button>
          )}
        </div>

        <div className="bg-[#0a0a0a] border border-white/10 rounded-3xl overflow-hidden">
          {notifications.length > 0 ? (
            <div className="divide-y divide-white/5">
              {notifications.map((notification) => {
                const Icon = notification.icon;
                const isExpanded = expandedId === notification.id;
                
                return (
                  <div 
                    key={notification.id} 
                    onClick={() => toggleNotification(notification.id)}
                    className={`p-6 flex items-start space-x-4 transition-colors cursor-pointer hover:bg-white/[0.04] ${!notification.read ? 'bg-emerald-500/[0.02]' : ''} ${isExpanded ? 'bg-white/[0.02]' : ''}`}
                  >
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${notification.bg} ${notification.color}`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className={`text-lg font-bold ${!notification.read ? 'text-white' : 'text-gray-300'}`}>
                          {notification.title}
                        </h4>
                        <div className="flex items-center space-x-3">
                          <span className="text-xs text-gray-500 whitespace-nowrap">{notification.time}</span>
                          <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                        </div>
                      </div>
                      
                      {!isExpanded ? (
                        <p className={`text-sm truncate ${!notification.read ? 'text-gray-300' : 'text-gray-500'}`}>
                          {notification.message}
                        </p>
                      ) : (
                        <div className="mt-3">
                          <p className="text-sm text-gray-300 mb-4">{notification.message}</p>
                          <div className="bg-black/30 rounded-xl p-4 border border-white/5">
                            <p className="text-sm text-gray-400 whitespace-pre-wrap leading-relaxed">
                              {notification.details}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                    {!notification.read && !isExpanded && (
                      <div className="w-2 h-2 rounded-full bg-emerald-500 mt-2 flex-shrink-0"></div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-12 text-center">
              <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
                <Bell className="w-8 h-8 text-gray-500" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">No notifications</h3>
              <p className="text-gray-400">You're all caught up! Check back later for updates.</p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
