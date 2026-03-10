import React, { useState, useEffect } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import { User, Lock, Bell, Shield, CreditCard, ChevronRight, X, CheckCircle2, Upload, FileText, Smartphone } from 'lucide-react';
import { supabase } from '../supabaseClient';
import { motion, AnimatePresence } from 'motion/react';

export default function Settings({ session }: { session: any }) {
  const [profile, setProfile] = useState<any>(null);
  
  // Modals state
  const [verifyStep, setVerifyStep] = useState<number>(0); // 0: closed, 1: intro, 2: upload
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [is2FAModalOpen, setIs2FAModalOpen] = useState(false);
  const [isBankModalOpen, setIsBankModalOpen] = useState(false);
  const [isCryptoModalOpen, setIsCryptoModalOpen] = useState(false);

  // Form states
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  // Verification state (mocked for UI)
  const [verificationLevel, setVerificationLevel] = useState(1); // 1, 2, or 3
  const [selectedDoc, setSelectedDoc] = useState('passport');

  useEffect(() => {
    async function fetchProfile() {
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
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

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate password change
    setTimeout(() => {
      setIsPasswordModalOpen(false);
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
      alert('Password updated successfully');
    }, 1000);
  };

  const handleDocumentUpload = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate upload
    setTimeout(() => {
      setVerifyStep(0);
      setVerificationLevel(2);
      alert('Document uploaded successfully. Verification pending.');
    }, 1500);
  };

  const userMeta = session.user.user_metadata || {};
  const fullName = profile?.full_name || userMeta.full_name || 'Loading...';
  const phone = userMeta.phone || '+1 (555) 000-0000';
  const address = userMeta.address || '123 Main St, City, Country';

  return (
    <DashboardLayout session={session}>
      <div className="max-w-4xl mx-auto space-y-8">
        
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-3xl font-display font-bold tracking-tight">Account Settings</h2>
            <p className="text-gray-400 mt-2">Manage your profile, security preferences, and notifications.</p>
          </div>
        </div>

        <div className="space-y-6">
          {/* Profile Information */}
          <div className="bg-[#0a0a0a] border border-white/10 rounded-3xl p-6 sm:p-8 relative">
            <div className="absolute top-6 right-6 sm:top-8 sm:right-8 flex items-center space-x-3">
              <span className="text-sm font-bold text-gray-400">
                {verificationLevel}/3 {verificationLevel === 3 && <span className="text-emerald-500">fully verified</span>}
              </span>
              {verificationLevel < 3 ? (
                <button 
                  onClick={() => setVerifyStep(1)}
                  className="bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold px-3 py-1.5 rounded-lg transition-colors"
                >
                  VERIFY
                </button>
              ) : (
                <span className="bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 text-xs font-bold px-3 py-1.5 rounded-lg flex items-center">
                  <CheckCircle2 className="w-3 h-3 mr-1" /> Verified
                </span>
              )}
            </div>

            <div className="flex items-center space-x-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-emerald-500">
                <User className="w-5 h-5" />
              </div>
              <h3 className="text-xl font-bold text-white">Profile Information</h3>
            </div>
            
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center py-4 border-b border-white/5 last:border-0 hover:bg-white/5 px-4 -mx-4 rounded-xl transition-colors">
                <p className="font-medium text-gray-300">Full Name</p>
                <span className="text-white font-medium mt-1 sm:mt-0">{fullName}</span>
              </div>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center py-4 border-b border-white/5 last:border-0 hover:bg-white/5 px-4 -mx-4 rounded-xl transition-colors">
                <p className="font-medium text-gray-300">Email Address</p>
                <span className="text-white font-medium mt-1 sm:mt-0">{session.user.email}</span>
              </div>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center py-4 border-b border-white/5 last:border-0 hover:bg-white/5 px-4 -mx-4 rounded-xl transition-colors">
                <p className="font-medium text-gray-300">Phone Number</p>
                <span className="text-white font-medium mt-1 sm:mt-0">{phone}</span>
              </div>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center py-4 border-b border-white/5 last:border-0 hover:bg-white/5 px-4 -mx-4 rounded-xl transition-colors">
                <p className="font-medium text-gray-300">Address</p>
                <span className="text-white font-medium mt-1 sm:mt-0">{address}</span>
              </div>
            </div>
          </div>

          {/* Security */}
          <div className="bg-[#0a0a0a] border border-white/10 rounded-3xl p-6 sm:p-8">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-emerald-500">
                <Lock className="w-5 h-5" />
              </div>
              <h3 className="text-xl font-bold text-white">Security</h3>
            </div>
            
            <div className="space-y-4">
              <div 
                onClick={() => setIsPasswordModalOpen(true)}
                className="flex flex-col sm:flex-row justify-between items-start sm:items-center py-4 border-b border-white/5 last:border-0 hover:bg-white/5 px-4 -mx-4 rounded-xl transition-colors cursor-pointer group"
              >
                <p className="font-medium text-gray-300">Password</p>
                <div className="flex items-center space-x-4 mt-2 sm:mt-0 w-full sm:w-auto justify-between sm:justify-end">
                  <span className="text-white font-medium">••••••••</span>
                  <ChevronRight className="w-4 h-4 text-gray-500 group-hover:text-emerald-500 transition-colors" />
                </div>
              </div>
              <div 
                onClick={() => setIs2FAModalOpen(true)}
                className="flex flex-col sm:flex-row justify-between items-start sm:items-center py-4 border-b border-white/5 last:border-0 hover:bg-white/5 px-4 -mx-4 rounded-xl transition-colors cursor-pointer group"
              >
                <p className="font-medium text-gray-300">Two-Factor Authentication</p>
                <div className="flex items-center space-x-4 mt-2 sm:mt-0 w-full sm:w-auto justify-between sm:justify-end">
                  <span className="text-emerald-500 font-medium">Setup Google Authenticator</span>
                  <ChevronRight className="w-4 h-4 text-gray-500 group-hover:text-emerald-500 transition-colors" />
                </div>
              </div>
            </div>
          </div>

          {/* Payment Methods */}
          <div className="bg-[#0a0a0a] border border-white/10 rounded-3xl p-6 sm:p-8">
            <div className="flex items-center space-x-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-emerald-500">
                <CreditCard className="w-5 h-5" />
              </div>
              <h3 className="text-xl font-bold text-white">Payment Method</h3>
            </div>
            <p className="text-xs text-gray-500 mb-6 uppercase tracking-wider font-bold">saved payment methods</p>
            
            <div className="space-y-4">
              <div 
                onClick={() => setIsBankModalOpen(true)}
                className="flex flex-col sm:flex-row justify-between items-start sm:items-center py-4 border-b border-white/5 last:border-0 hover:bg-white/5 px-4 -mx-4 rounded-xl transition-colors cursor-pointer group"
              >
                <p className="font-medium text-gray-300">Bank Account</p>
                <div className="flex items-center space-x-4 mt-2 sm:mt-0 w-full sm:w-auto justify-between sm:justify-end">
                  <span className="text-white font-medium text-sm">View Saved Details</span>
                  <ChevronRight className="w-4 h-4 text-gray-500 group-hover:text-emerald-500 transition-colors" />
                </div>
              </div>
              <div 
                onClick={() => setIsCryptoModalOpen(true)}
                className="flex flex-col sm:flex-row justify-between items-start sm:items-center py-4 border-b border-white/5 last:border-0 hover:bg-white/5 px-4 -mx-4 rounded-xl transition-colors cursor-pointer group"
              >
                <p className="font-medium text-gray-300">Crypto wallet</p>
                <div className="flex items-center space-x-4 mt-2 sm:mt-0 w-full sm:w-auto justify-between sm:justify-end">
                  <span className="text-white font-medium text-sm">View Saved Addresses</span>
                  <ChevronRight className="w-4 h-4 text-gray-500 group-hover:text-emerald-500 transition-colors" />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-red-500/10 border border-red-500/20 rounded-3xl p-6 sm:p-8 mt-12">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center text-red-500">
              <Shield className="w-5 h-5" />
            </div>
            <h3 className="text-xl font-bold text-red-500">Danger Zone</h3>
          </div>
          <p className="text-gray-400 mb-6">Once you delete your account, there is no going back. Please be certain.</p>
          <button className="bg-red-500 hover:bg-red-600 text-white font-bold py-3 px-6 rounded-xl transition-all shadow-[0_0_15px_rgba(239,68,68,0.2)]">
            Delete Account
          </button>
        </div>

      </div>

      {/* Verification Modal */}
      <AnimatePresence>
        {verifyStep > 0 && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setVerifyStep(0)}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md z-50 p-4"
            >
              <div className="bg-[#0a0a0a] border border-white/10 rounded-3xl shadow-2xl overflow-hidden relative p-8">
                <button
                  onClick={() => setVerifyStep(0)}
                  className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>

                {verifyStep === 1 ? (
                  <div className="text-center">
                    <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                      <Shield className="w-8 h-8 text-emerald-500" />
                    </div>
                    <h2 className="text-2xl font-display font-bold text-white mb-4 uppercase tracking-wide">Let's Verify Your Identity</h2>
                    <p className="text-gray-400 mb-8 leading-relaxed">
                      To comply with global regulations and ensure the security of your account, we need to verify your identity. This process helps us prevent fraud and keep our community safe.
                    </p>
                    <button 
                      onClick={() => setVerifyStep(2)}
                      className="w-full bg-emerald-500 hover:bg-emerald-400 text-black font-bold py-4 px-8 rounded-xl transition-all shadow-[0_0_20px_rgba(16,185,129,0.2)]"
                    >
                      CONTINUE
                    </button>
                  </div>
                ) : (
                  <div>
                    <h2 className="text-2xl font-display font-bold text-white mb-6">Upload Document</h2>
                    <form onSubmit={handleDocumentUpload} className="space-y-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-400 mb-3">Choose Document Type</label>
                        <div className="space-y-3">
                          {['passport', 'national_id', 'driver_license'].map((type) => (
                            <label key={type} className={`flex items-center p-4 border rounded-xl cursor-pointer transition-colors ${selectedDoc === type ? 'border-emerald-500 bg-emerald-500/10' : 'border-white/10 bg-white/5 hover:bg-white/10'}`}>
                              <input 
                                type="radio" 
                                name="docType" 
                                value={type} 
                                checked={selectedDoc === type}
                                onChange={() => setSelectedDoc(type)}
                                className="hidden" 
                              />
                              <FileText className={`w-5 h-5 mr-3 ${selectedDoc === type ? 'text-emerald-500' : 'text-gray-400'}`} />
                              <span className={`font-medium capitalize ${selectedDoc === type ? 'text-emerald-500' : 'text-white'}`}>
                                {type.replace('_', ' ')}
                              </span>
                              {selectedDoc === type && <CheckCircle2 className="w-5 h-5 ml-auto text-emerald-500" />}
                            </label>
                          ))}
                        </div>
                      </div>

                      <div className="border-2 border-dashed border-white/20 rounded-xl p-8 text-center hover:border-emerald-500/50 hover:bg-emerald-500/5 transition-colors cursor-pointer group">
                        <Upload className="w-8 h-8 text-gray-400 group-hover:text-emerald-500 mx-auto mb-3 transition-colors" />
                        <p className="text-sm text-gray-300 font-medium mb-1">Click to upload or drag and drop</p>
                        <p className="text-xs text-gray-500">PNG, JPG or PDF (max. 10MB)</p>
                      </div>

                      <button 
                        type="submit"
                        className="w-full bg-emerald-500 hover:bg-emerald-400 text-black font-bold py-4 px-8 rounded-xl transition-all shadow-[0_0_20px_rgba(16,185,129,0.2)] flex items-center justify-center"
                      >
                        <Upload className="w-5 h-5 mr-2" /> UPLOAD
                      </button>
                    </form>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Password Modal */}
      <AnimatePresence>
        {isPasswordModalOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsPasswordModalOpen(false)}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md z-50 p-4"
            >
              <div className="bg-[#0a0a0a] border border-white/10 rounded-3xl shadow-2xl overflow-hidden relative p-8">
                <button
                  onClick={() => setIsPasswordModalOpen(false)}
                  className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
                <h2 className="text-2xl font-display font-bold text-white mb-6">Change Password</h2>
                <form onSubmit={handlePasswordSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-1 uppercase tracking-wider">Old Password</label>
                    <input
                      type="password"
                      required
                      value={oldPassword}
                      onChange={(e) => setOldPassword(e.target.value)}
                      className="block w-full px-4 py-3 border border-white/10 rounded-xl bg-white/5 text-white focus:outline-none focus:border-emerald-500 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-1 uppercase tracking-wider">New Password</label>
                    <input
                      type="password"
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="block w-full px-4 py-3 border border-white/10 rounded-xl bg-white/5 text-white focus:outline-none focus:border-emerald-500 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-1 uppercase tracking-wider">Confirm New Password</label>
                    <input
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="block w-full px-4 py-3 border border-white/10 rounded-xl bg-white/5 text-white focus:outline-none focus:border-emerald-500 transition-all"
                    />
                  </div>
                  <button 
                    type="submit"
                    className="w-full bg-emerald-500 hover:bg-emerald-400 text-black font-bold py-3 px-8 rounded-xl transition-all mt-6"
                  >
                    Update Password
                  </button>
                </form>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* 2FA Modal */}
      <AnimatePresence>
        {is2FAModalOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIs2FAModalOpen(false)}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md z-50 p-4"
            >
              <div className="bg-[#0a0a0a] border border-white/10 rounded-3xl shadow-2xl overflow-hidden relative p-8 text-center">
                <button
                  onClick={() => setIs2FAModalOpen(false)}
                  className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
                <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Smartphone className="w-8 h-8 text-emerald-500" />
                </div>
                <h2 className="text-2xl font-display font-bold text-white mb-4">Google Authenticator</h2>
                <p className="text-gray-400 mb-6">
                  Scan the QR code below with your Google Authenticator app to enable Two-Factor Authentication.
                </p>
                <div className="w-48 h-48 bg-white rounded-xl mx-auto mb-6 p-2 flex items-center justify-center">
                  <div className="w-full h-full bg-gray-200 flex items-center justify-center text-gray-500 text-sm font-medium">
                    [QR Code Placeholder]
                  </div>
                </div>
                <div className="mb-6">
                  <p className="text-xs text-gray-500 mb-2 uppercase tracking-wider">Or enter this code manually</p>
                  <p className="font-mono text-emerald-400 bg-emerald-500/10 py-2 rounded-lg border border-emerald-500/20">ABCD EFGH IJKL MNOP</p>
                </div>
                <button 
                  onClick={() => setIs2FAModalOpen(false)}
                  className="w-full bg-emerald-500 hover:bg-emerald-400 text-black font-bold py-3 px-8 rounded-xl transition-all"
                >
                  Done
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Bank Modal */}
      <AnimatePresence>
        {isBankModalOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsBankModalOpen(false)}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md z-50 p-4"
            >
              <div className="bg-[#0a0a0a] border border-white/10 rounded-3xl shadow-2xl overflow-hidden relative p-8">
                <button
                  onClick={() => setIsBankModalOpen(false)}
                  className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
                <h2 className="text-2xl font-display font-bold text-white mb-6">Saved Bank Accounts</h2>
                <div className="space-y-4">
                  <div className="bg-white/5 border border-white/10 rounded-xl p-4">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-bold text-white">Chase Bank</h4>
                      <span className="text-xs bg-emerald-500/20 text-emerald-500 px-2 py-1 rounded-md">Primary</span>
                    </div>
                    <p className="text-sm text-gray-400 font-mono">**** **** **** 1234</p>
                    <p className="text-sm text-gray-400 mt-1">John Doe</p>
                  </div>
                  <button className="w-full border border-dashed border-white/20 hover:border-emerald-500/50 hover:bg-emerald-500/5 text-gray-300 hover:text-emerald-500 py-4 rounded-xl transition-colors font-medium flex items-center justify-center">
                    + Add New Bank Account
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Crypto Modal */}
      <AnimatePresence>
        {isCryptoModalOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCryptoModalOpen(false)}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md z-50 p-4"
            >
              <div className="bg-[#0a0a0a] border border-white/10 rounded-3xl shadow-2xl overflow-hidden relative p-8">
                <button
                  onClick={() => setIsCryptoModalOpen(false)}
                  className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
                <h2 className="text-2xl font-display font-bold text-white mb-6">Saved Crypto Wallets</h2>
                <div className="space-y-4">
                  <div className="bg-white/5 border border-white/10 rounded-xl p-4">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-bold text-white">USDT (TRC20)</h4>
                    </div>
                    <p className="text-xs text-gray-400 font-mono break-all">TR1ajLYHHKyA7LUgDVJ1i2BYzckUgACP87</p>
                  </div>
                  <div className="bg-white/5 border border-white/10 rounded-xl p-4">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-bold text-white">BTC (Bitcoin)</h4>
                    </div>
                    <p className="text-xs text-gray-400 font-mono break-all">bc1quez996jxpluemzuykx2m45wfs2q87kz0fu9dda</p>
                  </div>
                  <button className="w-full border border-dashed border-white/20 hover:border-emerald-500/50 hover:bg-emerald-500/5 text-gray-300 hover:text-emerald-500 py-4 rounded-xl transition-colors font-medium flex items-center justify-center">
                    + Add New Wallet Address
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

    </DashboardLayout>
  );
}
