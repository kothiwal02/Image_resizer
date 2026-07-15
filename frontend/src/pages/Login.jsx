import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, LogIn, Sparkles, UserPlus } from 'lucide-react';

const Login = ({ onSwitchToSignup }) => {
  const { login, continueAsGuest } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }
    setError(null);
    setLoading(true);

    const result = await login(email, password);
    if (!result.success) {
      setError(result.message || 'Login failed. Please check your credentials.');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-6 relative overflow-hidden grid-mesh">
      {/* Background Radial Glow Elements */}
      <div className="absolute top-1/4 left-1/4 w-[40rem] h-[40rem] rounded-full glow-blur-blue -z-10" />
      <div className="absolute bottom-1/4 right-1/4 w-[40rem] h-[40rem] rounded-full glow-blur-purple -z-10" />

      {/* Main Glass Card Form Container */}
      <div className="w-full max-w-md glass-panel p-8 rounded-3xl space-y-6 shadow-2xl relative">
        {/* Glowing border ring effect */}
        <div className="absolute inset-0 rounded-3xl border border-white/5 pointer-events-none" />

        {/* Brand Banner */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-accent-blue to-accent-purple flex items-center justify-center mx-auto shadow-lg shadow-blue-500/25">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
            Welcome to ImagoOptima
          </h2>
          <p className="text-xs text-slate-400">
            Secure, ultra-fast client-server image optimizer & resizer
          </p>
        </div>

        {error && (
          <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 rounded-xl text-center">
            <p className="text-xs text-rose-300 font-semibold">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email field */}
          <div className="space-y-1.5">
            <label className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-dark-bg/60 border border-glass-border focus:border-accent-blue focus:ring-1 focus:ring-accent-blue/30 rounded-xl pl-11 pr-4 py-3 text-sm text-white outline-none transition"
                required
              />
            </div>
          </div>

          {/* Password field */}
          <div className="space-y-1.5">
            <label className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-dark-bg/60 border border-glass-border focus:border-accent-blue focus:ring-1 focus:ring-accent-blue/30 rounded-xl pl-11 pr-4 py-3 text-sm text-white outline-none transition"
                required
              />
            </div>
          </div>

          {/* Login Action Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 mt-2 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-accent-blue to-accent-purple hover:opacity-90 shadow-lg shadow-blue-500/10 flex items-center justify-center gap-2 transition duration-300 disabled:opacity-50"
          >
            {loading ? (
              <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <LogIn className="w-4 h-4" /> Sign In to Workspace
              </>
            )}
          </button>
        </form>

        {/* Separator Divider */}
        <div className="relative flex py-2 items-center">
          <div className="flex-grow border-t border-glass-border/60"></div>
          <span className="flex-shrink mx-4 text-[10px] uppercase font-bold text-slate-500 tracking-widest">Or</span>
          <div className="flex-grow border-t border-glass-border/60"></div>
        </div>

        {/* Guest Mode & Switch to signup buttons */}
        <div className="space-y-3">
          <button
            onClick={continueAsGuest}
            className="w-full py-3 rounded-xl font-semibold text-xs text-accent-emerald bg-accent-emerald/10 hover:bg-accent-emerald/20 border border-accent-emerald/25 hover:border-accent-emerald/40 transition duration-300 text-center block"
          >
            Continue as Guest (No history saved)
          </button>
          
          <button
            onClick={onSwitchToSignup}
            className="w-full py-3 rounded-xl font-semibold text-xs text-slate-400 hover:text-white bg-white/5 border border-glass-border hover:bg-white/10 transition duration-300 text-center flex items-center justify-center gap-2"
          >
            <UserPlus className="w-4 h-4" /> Create New Account
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
