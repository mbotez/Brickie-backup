
import React, { useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { Link, useLocation, useNavigate } from 'react-router-dom';

interface LayoutProps {
  currentUser: User | null;
  users: User[];
  onSwitchUser: (userId: string | null) => void;
  onSignup: (data: any, role: UserRole) => Promise<User | null>;
  onLogin: (email: string, password: string) => { user?: User; error?: string };
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ currentUser, users, onSwitchUser, onSignup, onLogin, children }) => {
  const [isResourcesOpen, setIsResourcesOpen] = useState(false);
  const [isSignupOpen, setIsSignupOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [signupSuccess, setSignupSuccess] = useState<User | null>(null);
  
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [signupForm, setSignupForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    postcode: ''
  });

  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (location.state?.triggerLogin) {
      setIsLoginOpen(true);
      window.history.replaceState({}, document.title);
    }
    if (location.state?.triggerSignup) {
      setIsSignupOpen(true);
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  const isActive = (path: string) => location.pathname === path 
    ? "bg-white text-stone-900 shadow-sm font-bold" 
    : "text-stone-700 hover:text-stone-900 hover:bg-stone-100";

  const navItems = [
    { name: 'My projects', path: '/jobs' },
    { name: 'Find a Professional', path: '/directory' },
    ...(currentUser?.role === UserRole.TRADESPERSON ? [{ name: 'Browse jobs', path: '/browse' }] : []),
    { name: 'Resources', path: '#', dropdown: true },
    { name: 'How it works', path: '/how-it-works' },
    ...(currentUser?.role === UserRole.ADMIN ? [{ name: 'Admin', path: '/admin' }] : []),
  ];

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = onLogin(loginForm.email, loginForm.password);
    if (result.user) {
      setIsLoginOpen(false);
      setLoginForm({ email: '', password: '' });
    } else {
      alert(result.error || "Invalid email or password.");
    }
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (signupForm.password !== signupForm.confirmPassword) {
      alert("Passwords do not match!");
      return;
    }
    
    setIsSubmitting(true);
    try {
      const result = await onSignup({
        name: signupForm.name,
        email: signupForm.email,
        password: signupForm.password,
        postcode: signupForm.postcode
      }, UserRole.HOMEOWNER);

      if (result) {
        setSignupSuccess(result);
        setSignupForm({ name: '', email: '', password: '', confirmPassword: '', postcode: '' });
      }
    } catch (err: any) {
      console.error("Signup UI Exception:", err);
      alert(`Signup Error: ${err.message || "An unexpected error occurred. Please check your internet connection and try again."}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass = "w-full bg-stone-50 border border-stone-200 rounded-xl px-5 py-4 text-sm font-medium outline-none focus:border-salmon transition-all shadow-sm";

  return (
    <div className="min-h-screen flex flex-col font-sans bg-cream-50">
      <header className="bg-white border-b border-stone-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20 items-center gap-4">
            <div className="flex items-center">
              <Link to="/" className="flex-shrink-0 flex items-center gap-2 sm:gap-4 group">
                <div className="w-8 h-8 sm:w-10 sm:h-10 bg-salmon rounded-lg flex items-center justify-center text-white font-display font-black text-xl sm:text-2xl shadow-sm group-hover:scale-105 transition-transform">B</div>
                <span className="font-display font-bold text-lg sm:text-2xl text-stone-900 tracking-tight uppercase transition-colors group-hover:text-salmon hidden xs:block">
                  Brickie
                </span>
              </Link>
            </div>

            <div className="hidden md:flex space-x-2 items-center h-full">
              {navItems.map((item) => {
                if (item.dropdown) {
                  return (
                    <div 
                      key={item.name} 
                      className="relative h-full flex items-center"
                      onMouseEnter={() => setIsResourcesOpen(true)}
                      onMouseLeave={() => setIsResourcesOpen(false)}
                    >
                      <button 
                        className={`px-5 py-2 text-xs font-bold rounded-md transition-all uppercase tracking-[0.1em] flex items-center gap-1 ${location.pathname === '/community' || location.pathname === '/finance' || location.pathname === '/tools' || location.pathname === '/blog-and-info' ? 'bg-white text-stone-900 shadow-sm font-bold' : 'text-stone-700 hover:text-stone-900 hover:bg-stone-100'}`}
                      >
                        {item.name}
                        <svg className={`w-3 h-3 transition-transform ${isResourcesOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" />
                        </svg>
                      </button>

                      {isResourcesOpen && (
                        <div className="absolute top-full left-0 w-56 bg-white border border-stone-100 shadow-xl rounded-xl py-2 mt-[-5px] animate-fade-in origin-top">
                          <Link to="/community" className="block px-6 py-3 text-[10px] font-bold uppercase tracking-widest text-stone-600 hover:text-salmon hover:bg-stone-50 transition-colors">Community Hub</Link>
                          <Link to="/blog-and-info" className="block px-6 py-3 text-[10px] font-bold uppercase tracking-widest text-stone-600 hover:text-salmon hover:bg-stone-50 transition-colors border-t border-stone-50">Blog and useful info</Link>
                          {currentUser?.role === UserRole.TRADESPERSON && (
                            <>
                              <Link to="/tools" className="block px-6 py-3 text-[10px] font-bold uppercase tracking-widest text-stone-600 hover:text-salmon hover:bg-stone-50 transition-colors border-t border-stone-50">Professional Tools</Link>
                              <Link to="/finance" className="block px-6 py-3 text-[10px] font-bold uppercase tracking-widest text-stone-600 hover:text-salmon hover:bg-stone-50 transition-colors">Financial Dashboard</Link>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  );
                }
                return (
                  <Link 
                    key={item.path} 
                    to={item.path} 
                    className={`px-5 py-2 text-xs font-bold rounded-md transition-all uppercase tracking-[0.1em] ${isActive(item.path)}`}
                  >
                    {item.name}
                  </Link>
                );
              })}
            </div>

            {/* Desktop Auth Section */}
            <div className="hidden md:flex items-center gap-4 border-l border-stone-200 pl-6">
              {currentUser ? (
                <>
                  <div className="flex flex-col items-end">
                      <span className="text-[9px] text-stone-400 uppercase font-bold tracking-[0.2em] mb-0.5">Account</span>
                      <select
                        className="text-xs font-bold text-stone-900 bg-transparent border-none focus:ring-0 p-0 cursor-pointer text-right hover:text-salmon transition-colors"
                        value={currentUser.id}
                        onChange={(e) => onSwitchUser(e.target.value)}
                      >
                        {users.map(u => (
                          <option key={u.id} value={u.id}>{u.name}</option>
                        ))}
                        <option value="logout">Sign Out</option>
                      </select>
                  </div>
                  <img src={currentUser.avatarUrl} alt="Avatar" className="h-9 w-9 rounded-full border border-stone-100 object-cover grayscale-[20%]" />
                </>
              ) : (
                <div className="flex items-center gap-6">
                  <button 
                    onClick={() => setIsLoginOpen(true)}
                    className="text-xs font-black text-stone-900 uppercase tracking-widest hover:text-salmon transition-colors"
                  >
                    Log In
                  </button>
                  <button 
                    onClick={() => setIsSignupOpen(true)}
                    className="bg-stone-900 text-white px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-stone-800 transition-all shadow-lg active:scale-95"
                  >
                    Create account
                  </button>
                </div>
              )}
            </div>

            {/* Mobile Auth Section - Top Right */}
            <div className="flex md:hidden items-center gap-3">
              {currentUser ? (
                <div className="flex items-center gap-3">
                  <select
                    className="text-[10px] font-black text-stone-900 bg-transparent border-none focus:ring-0 p-0 cursor-pointer text-right uppercase tracking-widest"
                    value={currentUser.id}
                    onChange={(e) => onSwitchUser(e.target.value)}
                  >
                    <option value={currentUser.id}>{currentUser.name.split(' ')[0]}</option>
                    <option value="logout">Sign Out</option>
                  </select>
                  <img src={currentUser.avatarUrl} alt="Avatar" className="h-8 w-8 rounded-full border border-stone-100 object-cover" />
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => setIsLoginOpen(true)}
                    className="text-[10px] font-black text-stone-900 uppercase tracking-widest px-2"
                  >
                    Log In
                  </button>
                  <button 
                    onClick={() => setIsSignupOpen(true)}
                    className="bg-stone-900 text-white px-3 py-2 rounded-lg text-[9px] font-black uppercase tracking-widest shadow-sm"
                  >
                    Sign Up
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {isLoginOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-stone-900/60 backdrop-blur-md" onClick={() => setIsLoginOpen(false)}></div>
          <div className="relative bg-white rounded-[2.5rem] shadow-2xl w-full max-w-md p-10 animate-slide-up">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-display font-bold text-stone-900 uppercase tracking-tight text-salmon">Welcome Back</h2>
              <button onClick={() => setIsLoginOpen(false)} className="text-stone-300 hover:text-stone-900 text-4xl leading-none font-light">&times;</button>
            </div>
            
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">Email Address</label>
                <input 
                  type="email" 
                  required 
                  className={inputClass} 
                  value={loginForm.email} 
                  onChange={e => setLoginForm({...loginForm, email: e.target.value})} 
                  placeholder="sarah@example.com" 
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">Password</label>
                <input 
                  type="password" 
                  required 
                  className={inputClass} 
                  value={loginForm.password} 
                  onChange={e => setLoginForm({...loginForm, password: e.target.value})} 
                  placeholder="••••••••"
                />
              </div>
              
              <button type="submit" className="w-full bg-stone-900 text-white py-5 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl hover:bg-stone-800 transition-colors mt-4">
                Sign In
              </button>
              
              <div className="pt-4 text-center">
                 <button type="button" onClick={() => { setIsLoginOpen(false); setIsSignupOpen(true); }} className="text-[10px] font-black text-stone-400 uppercase tracking-widest hover:text-salmon">Don't have an account? Sign up</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isSignupOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-stone-900/60 backdrop-blur-md" onClick={() => { if(!isSubmitting) { setIsSignupOpen(false); setSignupSuccess(null); } }}></div>
          <div className="relative bg-white rounded-[2.5rem] shadow-2xl w-full max-w-md p-10 animate-slide-up overflow-hidden">
            {signupSuccess ? (
              <div className="text-center space-y-8 py-4 animate-fade-in">
                <div className="w-20 h-20 bg-salmon/10 text-salmon rounded-full flex items-center justify-center text-4xl mx-auto mb-2">✉️</div>
                <div className="space-y-2">
                  <h2 className="text-3xl font-display font-bold text-stone-900 uppercase tracking-tight">Check your email</h2>
                  <p className="text-stone-500 font-medium italic">We've sent a confirmation link to <br/><strong>{signupSuccess.email}</strong>.</p>
                </div>
                
                <div className="bg-stone-50 p-6 rounded-2xl border border-dashed border-stone-200 text-left">
                  <p className="text-[9px] font-black text-stone-400 uppercase tracking-widest mb-3">Developer Preview Simulation</p>
                  <p className="text-xs text-stone-600 mb-4 font-medium italic">In a real app, you would click the link in your inbox. For this MVP, you can trigger the confirmation here:</p>
                  <button 
                    onClick={() => {
                      setIsSignupOpen(false);
                      setSignupSuccess(null);
                      navigate(`/verify/${signupSuccess.id}`);
                    }}
                    className="w-full bg-white text-salmon border border-salmon px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-salmon hover:text-white transition-all shadow-sm"
                  >
                    Simulate Clicking Email Link
                  </button>
                </div>

                <button 
                  onClick={() => { setIsSignupOpen(false); setSignupSuccess(null); }}
                  className="text-stone-300 hover:text-stone-900 text-[10px] font-black uppercase tracking-widest transition-colors"
                >
                  Close Window
                </button>
              </div>
            ) : (
              <>
                <div className="flex justify-between items-center mb-8">
                  <h2 className="text-2xl font-display font-bold text-stone-900 uppercase tracking-tight text-salmon">Join Brickie</h2>
                  <button onClick={() => !isSubmitting && setIsSignupOpen(false)} className="text-stone-300 hover:text-stone-900 text-4xl leading-none font-light">&times;</button>
                </div>
                
                <form onSubmit={handleSignupSubmit} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">Full Name</label>
                    <input type="text" required className={inputClass} value={signupForm.name} onChange={e => setSignupForm({...signupForm, name: e.target.value})} placeholder="e.g. Jane Doe" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">E-mail</label>
                    <input type="email" required className={inputClass} value={signupForm.email} onChange={e => setSignupForm({...signupForm, email: e.target.value})} placeholder="you@example.com" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">Password</label>
                    <input type="password" required className={inputClass} value={signupForm.password} onChange={e => setSignupForm({...signupForm, password: e.target.value})} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">Confirm Password</label>
                    <input type="password" required className={inputClass} value={signupForm.confirmPassword} onChange={e => setSignupForm({...signupForm, confirmPassword: e.target.value})} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">Postcode</label>
                    <input type="text" required className={inputClass} value={signupForm.postcode} onChange={e => setSignupForm({...signupForm, postcode: e.target.value})} placeholder="e.g. SW1A 1AA" />
                  </div>
                  
                  <button 
                    type="submit" 
                    disabled={isSubmitting} 
                    className={`w-full ${isSubmitting ? 'bg-salmon/50' : 'bg-salmon'} text-white py-5 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl hover:bg-salmon-600 transition-colors mt-4 flex items-center justify-center gap-3`}
                  >
                    {isSubmitting && <div className="w-3 h-3 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>}
                    {isSubmitting ? 'Saving...' : 'Create Account'}
                  </button>
                  <div className="pt-4 text-center">
                    <button type="button" onClick={() => { setIsSignupOpen(false); setIsLoginOpen(true); }} className="text-[10px] font-black text-stone-400 uppercase tracking-widest hover:text-salmon">Already have an account? Log in</button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      )}

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20">
        {children}
      </main>

      <footer className="bg-white border-t border-stone-100 mt-auto py-12">
        <div className="max-w-7xl auto px-4 text-center">
          <p className="text-[10px] text-stone-400 font-bold uppercase tracking-[0.3em]">
            &copy; 2025 Brickie. Curated excellence for your home.
          </p>
        </div>
      </footer>
    </div>
  );
};
