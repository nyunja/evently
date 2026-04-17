import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Calendar, Heart, Settings, LogOut, User, X, Shield, Plus, Loader2 } from 'lucide-react';
import { useUser } from '../context/UserContext';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { user, updateBalance } = useUser();
  const location = useLocation();
  const [showTopup, setShowTopup] = useState(false);
  const [amount, setAmount] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const navItems = [
    { icon: Home, label: 'Home', path: '/' },
    { icon: Calendar, label: 'Events', path: '/events' },
    { icon: Heart, label: 'Favorites', path: '/favorites' },
    { icon: User, label: 'Profile', path: '/profile' },
    { icon: Shield, label: 'Admin', path: '/admin' },
  ];

  const bottomItems = [
    { icon: Settings, label: 'Settings', path: '/settings' },
    { icon: LogOut, label: 'Logout', path: '/logout' },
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
                EventHub
              </h1>
            </div>
            <button
              onClick={onClose}
              className="lg:hidden p-2 rounded-xl hover:bg-gray-100 transition-colors"
            >
              <X className="w-5 h-5 text-gray-600" />
            </button>
          </div>

          {/* User Profile Card */}
          <div className="bg-gradient-to-br from-emerald-400 to-teal-500 rounded-3xl p-6 mb-8 text-white shadow-lg overflow-hidden relative group">
            <div className="flex items-center space-x-4 mb-4 relative z-10">
              <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center overflow-hidden border-2 border-white/30">
                {user?.avatar ? (
                  <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                ) : (
                  <User className="w-7 h-7" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-lg truncate">Hello,</p>
                <p className="text-emerald-100 opacity-90 truncate font-medium">
                  {user?.name?.split(' ')[0] || 'Guest'}!
                </p>
              </div>
            </div>
            
            <div className="flex items-center justify-between relative z-10">
              <div>
                <p className="text-emerald-100 opacity-90 text-xs uppercase tracking-wider font-semibold">Balance</p>
                <p className="text-2xl font-bold tracking-tight">
                  ${user?.balance !== undefined ? Number(user.balance).toFixed(2) : '0.00'}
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
          <div className="border-t border-gray-200/50 pt-6">
            <ul className="space-y-2">
              {bottomItems.map((item) => (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className="flex items-center space-x-3 px-4 py-4 rounded-2xl text-gray-600 hover:bg-gray-100/80 hover:text-gray-800 transition-colors"
                    onClick={onClose}
                  >
                    <item.icon className="w-5 h-5" />
                    <span className="font-medium">{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Top-up Modal */}
      {showTopup && (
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

              <div className="space-y-6">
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

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-3 ml-1">Custom Amount</label>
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

                <button
                  disabled={isSubmitting || !amount || parseFloat(amount) <= 0}
                  onClick={async () => {
                    setIsSubmitting(true);
                    setError('');
                    try {
                      await updateBalance(parseFloat(amount));
                      setShowTopup(false);
                      setAmount('');
                    } catch (err: any) {
                      setError(err.response?.data?.error || 'Failed to top up balance');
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
                      <Plus className="w-5 h-5" />
                      <span>Top Up Now</span>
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