import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Calendar, Heart, Settings, LogOut, User, X, Shield, Plus, Loader2, Smartphone, CreditCard, CheckCircle2 } from 'lucide-react';
import { useUser } from '../context/UserContext';
import api from '../services/api';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { user, updateBalance, logout } = useUser();
  const location = useLocation();
  const [showTopup, setShowTopup] = useState(false);
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'mpesa'>('mpesa');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [error, setError] = useState('');

  const navItems = [
    { icon: Home, label: 'Home', path: '/' },
    { icon: Calendar, label: 'Events', path: '/events' },
    ...(user ? [
      { icon: Heart, label: 'Favorites', path: '/favorites' },
      { icon: User, label: 'Profile', path: '/profile' }
    ] : []),
    ...(user && user.role === 'admin' ? [
      { icon: Shield, label: 'Admin', path: '/admin' }
    ] : [])
  ];

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-25 z-40 lg:hidden"
          onClick={onClose}
        />
      )}
      
      {/* Sidebar */}
      <div className={`
        fixed inset-y-0 left-0 z-50 w-80 bg-white/95 backdrop-blur-sm rounded-r-3xl shadow-xl transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:static lg:inset-0 lg:bg-white/80
      `}>
        <div className="flex flex-col h-full p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-2xl flex items-center justify-center">
                <Calendar className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                Evently
              </h1>
            </div>
            <button
              onClick={onClose}
              className="lg:hidden p-2 rounded-xl hover:bg-gray-100 transition-colors"
            >
              <X className="w-5 h-5 text-gray-600" />
            </button>
          </div>

          {/* Profile Card */}
          {user ? (
            <div className="bg-gradient-to-br from-emerald-400 to-teal-500 rounded-3xl p-6 mb-8 text-white shadow-lg overflow-hidden relative group">
              <div className="flex items-center space-x-4 mb-4 relative z-10">
                <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center overflow-hidden border-2 border-white/30">
                  {user.avatar ? (
                    <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-7 h-7" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-lg truncate">Hello,</p>
                  <p className="text-emerald-100 opacity-90 truncate font-medium">
                    {user.name.split(' ')[0]}!
                  </p>
                </div>
              </div>
              
              <div className="flex items-center justify-between relative z-10">
                <div>
                  <p className="text-emerald-100 opacity-90 text-xs uppercase tracking-wider font-semibold">Balance</p>
                  <p className="text-2xl font-bold tracking-tight">
                    ${user.balance !== undefined ? Number(user.balance).toFixed(2) : '0.00'}
                  </p>
                </div>
                <button 
                  onClick={() => setShowTopup(true)}
                  className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white/30 transition-all hover:scale-110 shadow-lg active:scale-95"
                >
                  <Plus className="w-6 h-6" />
                </button>
              </div>

              {/* Decorative circles */}
              <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-white/10 rounded-full blur-2xl pointer-events-none" />
              <div className="absolute -left-4 -top-4 w-24 h-24 bg-emerald-300/20 rounded-full blur-xl pointer-events-none" />
            </div>
          ) : (
            <div className="bg-gradient-to-br from-slate-700 to-slate-800 rounded-3xl p-6 mb-8 text-white shadow-lg overflow-hidden relative group">
              <div className="flex items-center space-x-4 mb-4 relative z-10">
                <div className="w-14 h-14 bg-white/10 backdrop-blur-sm rounded-full flex items-center justify-center overflow-hidden border-2 border-white/20">
                  <User className="w-7 h-7 text-slate-300" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-base truncate text-slate-300">Welcome Guest</p>
                  <p className="text-slate-400 text-xs mt-0.5">Log in to book events</p>
                </div>
              </div>
              
              <div className="relative z-10">
                <Link
                  to="/login"
                  onClick={onClose}
                  className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold rounded-2xl flex items-center justify-center shadow-lg transition-all active:scale-95 text-sm"
                >
                  Sign In to Account
                </Link>
              </div>

              {/* Decorative circles */}
              <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-white/5 rounded-full blur-2xl pointer-events-none" />
            </div>
          )}

          {/* Navigation */}
          <nav className="flex-1">
            <ul className="space-y-2">
              {navItems.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <li key={item.path}>
                    <Link
                      to={item.path}
                      className={`
                        flex items-center space-x-3 px-4 py-4 rounded-2xl transition-all duration-200
                        ${isActive 
                          ? 'bg-gradient-to-r from-emerald-400 to-teal-500 text-white shadow-lg shadow-emerald-500/25' 
                          : 'text-gray-600 hover:bg-gray-100/80 hover:text-gray-800'
                        }
                      `}
                      onClick={onClose}
                    >
                      <item.icon className="w-5 h-5" />
                      <span className="font-medium">{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Bottom Navigation */}
          {user && (
            <div className="border-t border-gray-200/50 pt-6">
              <ul className="space-y-2">
                <li>
                  <Link
                    to="/settings"
                    className="flex items-center space-x-3 px-4 py-4 rounded-2xl text-gray-600 hover:bg-gray-100/80 hover:text-gray-800 transition-colors"
                    onClick={onClose}
                  >
                    <Settings className="w-5 h-5" />
                    <span className="font-medium">Settings</span>
                  </Link>
                </li>
                <li>
                  <button
                    onClick={() => {
                      logout();
                      onClose();
                    }}
                    className="w-full flex items-center space-x-3 px-4 py-4 rounded-2xl text-gray-600 hover:bg-red-50 hover:text-red-600 transition-colors text-left"
                  >
                    <LogOut className="w-5 h-5" />
                    <span className="font-medium">Logout</span>
                  </button>
                </li>
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Top-up Modal */}
      {showTopup && user && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300"
            onClick={() => !isSubmitting && setShowTopup(false)}
          />
          <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-md relative z-10 overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="p-8">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-2xl font-bold text-slate-800">Top Up Balance</h2>
                  <p className="text-slate-500 text-sm mt-1">Add funds to buy more tickets</p>
                </div>
                <button 
                  onClick={() => setShowTopup(false)}
                  disabled={isSubmitting}
                  className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-400"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {error && (
                <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-2xl text-sm font-medium animate-in slide-in-from-top-2">
                  {error}
                </div>
              )}

              {successMessage && (
                <div className="mb-6 p-4 bg-emerald-50 text-emerald-600 rounded-2xl text-sm font-medium flex items-center space-x-2 animate-in slide-in-from-top-2">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                  <span>{successMessage}</span>
                </div>
              )}

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-3 ml-1">Payment Method</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => setPaymentMethod('mpesa')}
                      disabled={isSubmitting}
                      className={`
                        flex items-center justify-center space-x-2 py-4 rounded-2xl font-semibold transition-all border-2
                        ${paymentMethod === 'mpesa'
                          ? 'bg-emerald-500 border-emerald-500 text-white shadow-lg shadow-emerald-500/20'
                          : 'bg-slate-50 border-transparent text-slate-600 hover:bg-slate-100'
                        }
                      `}
                    >
                      <Smartphone className="w-5 h-5" />
                      <span>M-Pesa</span>
                    </button>
                    <button
                      onClick={() => setPaymentMethod('card')}
                      disabled={isSubmitting}
                      className={`
                        flex items-center justify-center space-x-2 py-4 rounded-2xl font-semibold transition-all border-2
                        ${paymentMethod === 'card'
                          ? 'bg-emerald-500 border-emerald-500 text-white shadow-lg shadow-emerald-500/20'
                          : 'bg-slate-50 border-transparent text-slate-600 hover:bg-slate-100'
                        }
                      `}
                    >
                      <CreditCard className="w-5 h-5" />
                      <span>Card</span>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-3 ml-1">Quick Select</label>
                  <div className="grid grid-cols-3 gap-3">
                    {[10, 50, 100].map((preset) => (
                      <button
                        key={preset}
                        onClick={() => setAmount(preset.toString())}
                        disabled={isSubmitting}
                        className={`
                          py-3 rounded-2xl font-semibold transition-all border-2
                          ${amount === preset.toString()
                            ? 'bg-emerald-500 border-emerald-500 text-white shadow-lg shadow-emerald-500/20'
                            : 'bg-slate-50 border-transparent text-slate-600 hover:bg-slate-100'
                          }
                        `}
                      >
                        ${preset}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-3 ml-1">Amount</label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">$</span>
                      <input
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        disabled={isSubmitting}
                        placeholder="0.00"
                        className="w-full bg-slate-50 border-2 border-transparent focus:border-emerald-500/30 focus:bg-white rounded-2xl py-4 pl-8 pr-4 text-slate-800 font-bold placeholder:text-slate-300 outline-none transition-all"
                      />
                    </div>
                  </div>

                  {paymentMethod === 'mpesa' && (
                    <div className="animate-in slide-in-from-top-4 duration-300">
                      <label className="block text-sm font-medium text-slate-700 mb-3 ml-1">M-Pesa Phone Number</label>
                      <div className="relative">
                        <Smartphone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                        <input
                          type="tel"
                          value={phoneNumber}
                          onChange={(e) => setPhoneNumber(e.target.value)}
                          disabled={isSubmitting}
                          placeholder="254..."
                          className="w-full bg-slate-50 border-2 border-transparent focus:border-emerald-500/30 focus:bg-white rounded-2xl py-4 pl-12 pr-4 text-slate-800 font-bold placeholder:text-slate-300 outline-none transition-all"
                        />
                      </div>
                      <p className="text-[10px] text-slate-400 mt-2 ml-1 italic">Format: 254XXXXXXXXX or 0XXXXXXXXX</p>
                    </div>
                  )}
                </div>

                <button
                  disabled={isSubmitting || !amount || parseFloat(amount) <= 0 || (paymentMethod === 'mpesa' && !phoneNumber)}
                  onClick={async () => {
                    setIsSubmitting(true);
                    setError('');
                    setSuccessMessage('');
                    try {
                      if (paymentMethod === 'card') {
                        await updateBalance(parseFloat(amount));
                        setSuccessMessage('Balance updated successfully!');
                        setTimeout(() => setShowTopup(false), 2000);
                        setAmount('');
                      } else {
                        const response = await api.post('/mpesa/stkpush', {
                          amount: parseFloat(amount),
                          phoneNumber
                        });
                        setSuccessMessage(response.data.message || 'Check your phone for the STK Push!');
                        // Don't close immediately for M-Pesa so they can read instructions
                        setTimeout(() => {
                          setShowTopup(false);
                          setSuccessMessage('');
                        }, 5000);
                        setAmount('');
                      }
                    } catch (err) {
                      const errorObj = err as { response?: { data?: { error?: string } } };
                      setError(errorObj.response?.data?.error || 'Failed to initiate payment');
                    } finally {
                      setIsSubmitting(false);
                    }
                  }}
                  className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold py-4 rounded-2xl shadow-xl shadow-emerald-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:scale-100 flex items-center justify-center space-x-2"
                >
                  {isSubmitting ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      {paymentMethod === 'mpesa' ? <Smartphone className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                      <span>{paymentMethod === 'mpesa' ? 'Pay with M-Pesa' : 'Top Up Now'}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Sidebar;