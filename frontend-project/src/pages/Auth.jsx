import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import {
  HiTruck,
  HiCube,
  HiClipboardDocumentList,
  HiChartBar,
  HiShieldCheck,
  HiEye,
  HiEyeSlash,
} from 'react-icons/hi2';

const features = [
  { icon: HiTruck, title: 'Supplier Management', desc: 'Manage all supplier records with auto-generated codes.' },
  { icon: HiCube, title: 'Shipment Tracking', desc: 'Track shipments in real-time with status updates.' },
  { icon: HiClipboardDocumentList, title: 'Delivery Management', desc: 'Monitor deliveries and update statuses instantly.' },
  { icon: HiChartBar, title: 'Reports & Analytics', desc: 'Generate daily, weekly, and monthly reports.' },
];

export default function Auth() {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [registerForm, setRegisterForm] = useState({ username: '', password: '' });
  const [loginErrors, setLoginErrors] = useState({});
  const [registerErrors, setRegisterErrors] = useState({});
  const [loginLoading, setLoginLoading] = useState(false);
  const [registerLoading, setRegisterLoading] = useState(false);
  const [showLoginPwd, setShowLoginPwd] = useState(false);
  const [showRegPwd, setShowRegPwd] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const validateLogin = () => {
    const errs = {};
    if (!loginForm.username) errs.username = 'Username is required';
    if (!loginForm.password) errs.password = 'Password is required';
    setLoginErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateRegister = () => {
    const errs = {};
    if (!registerForm.username || registerForm.username.length < 3)
      errs.username = 'Username must be at least 3 characters';
    if (!registerForm.password || registerForm.password.length < 6)
      errs.password = 'Password must be at least 6 characters';
    setRegisterErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!validateLogin()) return;
    setLoginLoading(true);
    try {
      const res = await axios.post('/api/auth/login', loginForm);
      login(res.data.token, res.data.username);
      toast.success(`Welcome back, ${res.data.username}!`);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!validateRegister()) return;
    setRegisterLoading(true);
    try {
      const res = await axios.post('/api/auth/register', registerForm);
      login(res.data.token, res.data.username);
      toast.success('Account created successfully!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setRegisterLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1a0033] via-[#2D0A4E] to-[#0d001a] flex flex-col">
      {/* Top bar */}
      <header className="px-6 py-4 flex items-center justify-between border-b border-purple-500/10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-purple-600 flex items-center justify-center shadow-lg shadow-purple-600/40">
            <HiTruck className="text-white" size={20} />
          </div>
          <span className="text-xl font-bold text-white">
            <span className="text-purple-400">Supply</span>Net
          </span>
        </div>
        <div className="flex items-center gap-2">
          <HiShieldCheck className="text-purple-400" size={18} />
          <span className="text-sm text-purple-300/60">Secure Portal</span>
        </div>
      </header>

      <div className="flex-1 flex items-center justify-center p-4 md:p-8">
        <div className="w-full max-w-5xl grid lg:grid-cols-2 gap-0 rounded-2xl overflow-hidden shadow-2xl shadow-black/50">

          {/* LEFT PANEL — System Info */}
          <div className="bg-gradient-to-br from-purple-900/80 to-[#1a0033] p-8 md:p-10 flex flex-col justify-between border border-purple-500/20 border-r-0 rounded-l-2xl">
            <div>
              <div className="mb-8">
                <h1 className="text-3xl font-bold text-white mb-2">
                  Supply Chain<br />
                  <span className="text-purple-400">Management System</span>
                </h1>
                <p className="text-purple-200/60 text-sm leading-relaxed">
                  A comprehensive platform to manage suppliers, track shipments,
                  monitor deliveries, and generate insightful reports — all in one place.
                </p>
              </div>

              <div className="space-y-4">
                {features.map((f, i) => {
                  const Icon = f.icon;
                  return (
                    <div
                      key={i}
                      className="flex items-start gap-4 p-4 rounded-xl bg-white/5 border border-purple-500/10 hover:bg-white/10 transition-all"
                    >
                      <div className="w-10 h-10 rounded-lg bg-purple-600/30 flex items-center justify-center flex-shrink-0">
                        <Icon className="text-purple-300" size={20} />
                      </div>
                      <div>
                        <p className="text-white text-sm font-semibold">{f.title}</p>
                        <p className="text-purple-200/50 text-xs mt-0.5">{f.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-purple-500/10">
              <p className="text-purple-300/40 text-xs text-center">
                &copy; {new Date().getFullYear()} SupplyNet Ltd. All rights reserved.
              </p>
            </div>
          </div>

          {/* RIGHT PANEL — Auth Forms */}
          <div className="bg-[#1e0040]/90 backdrop-blur-xl p-8 md:p-10 flex flex-col justify-center border border-purple-500/20 rounded-r-2xl">
            {/* Tab switcher */}
            <div className="flex rounded-xl bg-white/5 p-1 mb-8 border border-purple-500/10">
              <button
                onClick={() => setMode('login')}
                className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                  mode === 'login'
                    ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30'
                    : 'text-purple-300/60 hover:text-white'
                }`}
              >
                Sign In
              </button>
              <button
                onClick={() => setMode('register')}
                className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                  mode === 'register'
                    ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30'
                    : 'text-purple-300/60 hover:text-white'
                }`}
              >
                Register
              </button>
            </div>

            {/* LOGIN FORM */}
            {mode === 'login' && (
              <div className="fade-in">
                <h2 className="text-2xl font-bold text-white mb-1">Welcome back</h2>
                <p className="text-purple-200/50 text-sm mb-7">Sign in to access your dashboard</p>
                <form onSubmit={handleLogin} className="space-y-5">
                  <div>
                    <label className="block text-sm text-purple-200/70 mb-2 font-medium">Username</label>
                    <input
                      type="text"
                      value={loginForm.username}
                      onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-white/5 border border-purple-500/20 text-white placeholder-purple-300/30 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/30 transition-all"
                      placeholder="Enter your username"
                    />
                    {loginErrors.username && (
                      <p className="text-red-400 text-xs mt-1.5">{loginErrors.username}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm text-purple-200/70 mb-2 font-medium">Password</label>
                    <div className="relative">
                      <input
                        type={showLoginPwd ? 'text' : 'password'}
                        value={loginForm.password}
                        onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                        className="w-full px-4 py-3 pr-12 rounded-xl bg-white/5 border border-purple-500/20 text-white placeholder-purple-300/30 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/30 transition-all"
                        placeholder="Enter your password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPwd(!showLoginPwd)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-purple-300/50 hover:text-purple-300 transition-colors"
                      >
                        {showLoginPwd ? <HiEyeSlash size={18} /> : <HiEye size={18} />}
                      </button>
                    </div>
                    {loginErrors.password && (
                      <p className="text-red-400 text-xs mt-1.5">{loginErrors.password}</p>
                    )}
                  </div>
                  <button
                    type="submit"
                    disabled={loginLoading}
                    className="w-full py-3.5 rounded-xl bg-purple-600 text-white font-semibold hover:bg-purple-500 active:scale-[0.98] transition-all disabled:opacity-50 shadow-lg shadow-purple-600/30 mt-2"
                  >
                    {loginLoading ? (
                      <span className="flex items-center justify-center gap-2">
                        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Signing in...
                      </span>
                    ) : 'Sign In'}
                  </button>
                </form>
                <p className="text-center text-sm text-purple-300/50 mt-6">
                  Don&apos;t have an account?{' '}
                  <button onClick={() => setMode('register')} className="text-purple-400 hover:text-purple-300 font-medium transition-colors">
                    Register here
                  </button>
                </p>
              </div>
            )}

            {/* REGISTER FORM */}
            {mode === 'register' && (
              <div className="fade-in">
                <h2 className="text-2xl font-bold text-white mb-1">Create account</h2>
                <p className="text-purple-200/50 text-sm mb-7">Register to get started with SupplyNet</p>
                <form onSubmit={handleRegister} className="space-y-5">
                  <div>
                    <label className="block text-sm text-purple-200/70 mb-2 font-medium">Username</label>
                    <input
                      type="text"
                      value={registerForm.username}
                      onChange={(e) => setRegisterForm({ ...registerForm, username: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-white/5 border border-purple-500/20 text-white placeholder-purple-300/30 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/30 transition-all"
                      placeholder="Choose a username (min. 3 chars)"
                    />
                    {registerErrors.username && (
                      <p className="text-red-400 text-xs mt-1.5">{registerErrors.username}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm text-purple-200/70 mb-2 font-medium">Password</label>
                    <div className="relative">
                      <input
                        type={showRegPwd ? 'text' : 'password'}
                        value={registerForm.password}
                        onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
                        className="w-full px-4 py-3 pr-12 rounded-xl bg-white/5 border border-purple-500/20 text-white placeholder-purple-300/30 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/30 transition-all"
                        placeholder="Create a password (min. 6 chars)"
                      />
                      <button
                        type="button"
                        onClick={() => setShowRegPwd(!showRegPwd)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-purple-300/50 hover:text-purple-300 transition-colors"
                      >
                        {showRegPwd ? <HiEyeSlash size={18} /> : <HiEye size={18} />}
                      </button>
                    </div>
                    {registerErrors.password && (
                      <p className="text-red-400 text-xs mt-1.5">{registerErrors.password}</p>
                    )}
                  </div>
                  <button
                    type="submit"
                    disabled={registerLoading}
                    className="w-full py-3.5 rounded-xl bg-purple-600 text-white font-semibold hover:bg-purple-500 active:scale-[0.98] transition-all disabled:opacity-50 shadow-lg shadow-purple-600/30 mt-2"
                  >
                    {registerLoading ? (
                      <span className="flex items-center justify-center gap-2">
                        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Creating account...
                      </span>
                    ) : 'Create Account'}
                  </button>
                </form>
                <p className="text-center text-sm text-purple-300/50 mt-6">
                  Already have an account?{' '}
                  <button onClick={() => setMode('login')} className="text-purple-400 hover:text-purple-300 font-medium transition-colors">
                    Sign in here
                  </button>
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
