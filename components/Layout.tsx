
import React, { useState, useEffect, useRef } from 'react';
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
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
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
  const mobileMenuRef = useRef<HTMLDivElement>(null);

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

  // Close mobile menu on navigation
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsProfileOpen(false);
    setIsResourcesOpen(false);
  }, [location.pathname]);

  // Handle outside click for mobile menu
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(event.target as Node)) {
        setIsMobileMenuOpen(false);
      }
    };
    if (isMobileMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isMobileMenuOpen]);

  const isActive = (path: string) => location.pathname === path 
    ? "bg-white text-stone-900 shadow-sm font-bold" 
    : "text-stone-700 hover:text-stone-900 hover:bg-stone-100";

  const navItems = [
    { name: 'My projects', path: '/jobs' },
    { name: 'Find a Pro', path: '/directory' },
    ...(currentUser?.role === UserRole.TRADESPERSON ? [{ name: 'Browse jobs', path: '/browse' }] : []),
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
      alert(`Signup Error: ${err.message || "An unexpected error occurred."}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass = "w-full bg-stone-50 border border-stone-200 rounded-xl px-5 py-4 text-sm font-medium outline-none focus:border-salmon transition-all shadow-sm";

  return (
    <div className="min-h-screen flex flex-col font-sans bg-cream-50">
      <header className="bg-white border-b border-stone-200 sticky top-0 z-50 h-20 flex items-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="flex justify-between items-center gap-4">
            <div className="flex items-center">
              <Link to="/" className="flex-shrink-0 flex items-center gap-2 sm:gap-4 group">
                <div className="w-8 h-8 sm:w-10 sm:h-10 bg-salmon rounded-lg flex items-center justify-center text-white font-display font-black text-xl sm:text-2xl shadow-sm group-hover:scale-105 transition-transform">B</div>
                <span className="font-display font-bold text-lg sm:text-2xl text-stone-900 tracking-tight uppercase transition-colors group-hover:text-salmon hidden xs:block">
                  Brickie
                </span>
              </Link>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex space-x-2 items-center h-full">
              {navItems.map((item) => (
                <Link 
                  key={item.path} 
                  to={item.path} 
                  className={`px-5 py-2 text-[11px] font-black rounded-md transition-all uppercase tracking-[0.1em] ${isActive(item.path)}`}
                >
                  {item.name}
                </Link>
              ))}
              
              <div 
                className="relative h-full flex items-center"
                onMouseEnter={() => setIsResourcesOpen(true)}
                onMouseLeave={() => setIsResourcesOpen(false)}
              >
                <button 
                  className={`px-5 py-2 text-[11px] font-black rounded-md transition-all uppercase tracking-[0.1em] flex items-center gap-1 ${location.pathname.startsWith('/community') || location.pathname.startsWith('/finance') || location.pathname.startsWith('/tools') || location.pathname.startsWith('/blog') ? 'bg-white text-stone-900 shadow-sm font-bold' : 'text-stone-700 hover:text-stone-900 hover:bg-stone-100'}`}
                >
                  Resources
                  <svg className={`w-3 h-3 transition-transform ${isResourcesOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {isResourcesOpen && (
                  <div className="absolute top-full left-0 w-56 bg-white border border-stone-100 shadow-xl rounded-xl py-2 mt-[-5px] animate-fade-in origin-top">
                    <Link to="/community" className="block px-6 py-3 text-[10px] font-black uppercase tracking-widest text-stone-600 hover:text-salmon hover:bg-stone-50 transition-colors">Community Hub</Link>
                    <Link to="/blog-and-info" className="block px-6 py-3 text-[10px] font-black uppercase tracking-widest text-stone-600 hover:text-salmon hover:bg-stone-50 transition-colors border-t border-stone-50">Blog & info</Link>
                    {currentUser?.role === UserRole.TRADESPERSON && (
                      <>
                        <Link to="/tools" className="block px-6 py-3 text-[10px] font-black uppercase tracking-widest text-stone-600 hover:text-salmon hover:bg-stone-50 transition-colors border-t border-stone-50">Professional Tools</Link>
                        <Link to="/finance" className="block px-6 py-3 text-[10px] font-black uppercase tracking-widest text-stone-600 hover:text-salmon hover:bg-stone-50 transition-colors">Earnings Dashboard</Link>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Desktop Auth Section */}
            <div className="hidden md:flex items-center gap-4 border-l border-stone-200 pl-6">
              {currentUser ? (
                <div className="flex items-center gap-3">
                   <div 
                      className="relative h-full flex items-center"
                      onMouseEnter={() => setIsProfileOpen(true)}
                      onMouseLeave={() => setIsProfileOpen(false)}
                   >
                     <button 
                        className={`bg-salmon text-white px-5 py-2.5 rounded-xl text-[11px] font-black uppercase tracking-[0.1em] flex items-center gap-2 transition-all shadow-sm hover:scale-[1.02] active:scale-[0.98] ${isProfileOpen ? 'ring-2 ring-salmon/20' : ''}`}
                     >
                       Profile
                       <svg className={`w-3 h-3 transition-transform ${isProfileOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" />
                       </svg>
                     </button>

                     {isProfileOpen && (
                        <div className="absolute top-full right-0 w-48 bg-white border border-stone-100 shadow-2xl rounded-xl py-2 mt-[-5px] animate-fade-in origin-top-right">
                          <Link to={`/profile/${currentUser.id}`} className="block px-6 py-3 text-[10px] font-black uppercase tracking-widest text-stone-600 hover:text-salmon hover:bg-stone-50 transition-colors">Profile</Link>
                          <Link to="/messages" className="block px-6 py-3 text-[10px] font-black uppercase tracking-widest text-stone-600 hover:text-salmon hover:bg-stone-50 transition-colors border-t border-stone-50">Messages</Link>
                          <Link to="/settings" className="block px-6 py-3 text-[10px] font-black uppercase tracking-widest text-stone-600 hover:text-salmon hover:bg-stone-50 transition-colors border-t border-stone-50">Settings</Link>
                          <Link to="/support" className="block px-6 py-3 text-[10px] font-black uppercase tracking-widest text-stone-600 hover:text-salmon hover:bg-stone-50 transition-colors border-t border-stone-50">Help</Link>
                          
                          <div className="border-t border-stone-50 mt-2 pt-2">
                             <div className="px-6 py-2">
                                <span className="text-[8px] font-black text-stone-300 uppercase tracking-widest block mb-2">Switch Account</span>
                                <select
                                  className="w-full text-[9px] font-black text-stone-900 bg-stone-50 border border-stone-100 rounded-lg p-2 outline-none"
                                  value={currentUser.id}
                                  onChange={(e) => onSwitchUser(e.target.value)}
                                >
                                  {users.map(u => (
                                    <option key={u.id} value={u.id}>{u.name}</option>
                                  ))}
                                  <option value="logout">Sign Out</option>
                                </select>
                             </div>
                          </div>
                        </div>
                     )}
                   </div>
                   <img src={currentUser.avatarUrl} alt="Avatar" className="h-10 w-10 rounded-xl border-2 border-white shadow-md object-cover grayscale-[10%]" />
                </div>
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

            {/* Mobile Navigation Dropdown Trigger */}
            <div className="flex md:hidden items-center gap-2 relative" ref={mobileMenuRef}>
              {currentUser ? (
                <div className="flex items-center gap-2">
                  <img src={currentUser.avatarUrl} alt="Avatar" className="h-8 w-8 rounded-full border border-stone-100 object-cover" />
                  <button 
                    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    className="flex items-center gap-1.5 bg-amber-100 text-stone-900 px-3 py-1.5 rounded-xl shadow-sm active:scale-95 transition-all"
                  >
                    <span className="text-[10px] font-black uppercase tracking-widest">Menu</span>
                    <svg className={`w-3 h-3 text-stone-900 transition-transform ${isMobileMenuOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-1.5">
                  <button 
                    onClick={() => setIsLoginOpen(true)}
                    className="bg-amber-100 text-stone-900 px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest shadow-sm active:scale-95 transition-all"
                  >
                    Sign In
                  </button>
                  <button 
                    onClick={() => setIsSignupOpen(true)}
                    className="bg-amber-100 text-stone-900 px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest shadow-sm active:scale-95 transition-all"
                  >
                    Sign Up
                  </button>
                  <button 
                    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    className="flex items-center gap-1.5 bg-amber-100 text-stone-900 px-3 py-1.5 rounded-xl shadow-lg active:scale-95 transition-all"
                  >
                    <span className="text-[10px] font-black uppercase tracking-widest">Menu</span>
                    <svg className={`w-3 h-3 text-stone-900 transition-transform ${isMobileMenuOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                </div>
              )}

              {/* Mobile Menu Content */}
              {isMobileMenuOpen && (
                <div className="absolute top-full right-0 mt-3 w-64 bg-white border border-stone-100 shadow-2xl rounded-2xl py-4 z-[100] animate-slide-up origin-top-right">
                  <div className="px-6 pb-3 mb-3 border-b border-stone-50">
                    <p className="text-[9px] font-black text-stone-300 uppercase tracking-widest mb-1">Navigation</p>
                    <div className="space-y-1">
                      {navItems.map(item => (
                        <Link 
                          key={item.path} 
                          to={item.path} 
                          className="block py-2 text-[11px] font-black text-stone-700 hover:text-salmon uppercase tracking-widest transition-colors"
                        >
                          {item.name}
                        </Link>
                      ))}
                    </div>
                  </div>

                  <div className="px-6 pb-3 mb-3 border-b border-stone-50">
                    <p className="text-[9px] font-black text-stone-300 uppercase tracking-widest mb-1">Account & Resources</p>
                    <div className="space-y-1">
                      <Link to="/messages" className="block py-2 text-[11px] font-black text-stone-700 hover:text-salmon uppercase tracking-widest">Messages</Link>
                      <Link to="/community" className="block py-2 text-[11px] font-black text-stone-700 hover:text-salmon uppercase tracking-widest">Community Hub</Link>
                      <Link to="/blog-and-info" className="block py-2 text-[11px] font-black text-stone-700 hover:text-salmon uppercase tracking-widest">Blog & Info</Link>
                      <Link to="/settings" className="block py-2 text-[11px] font-black text-stone-700 hover:text-salmon uppercase tracking-widest">Settings</Link>
                      <Link to="/support" className="block py-2 text-[11px] font-black text-stone-700 hover:text-salmon uppercase tracking-widest">Help</Link>
                    </div>
                  </div>

                  <div className="px-6 pt-1">
                    {currentUser ? (
                      <div className="space-y-3">
                        <p className="text-[9px] font-black text-stone-300 uppercase tracking-widest mb-1">Switch Identity</p>
                        <select
                          className="w-full text-[11px] font-black text-stone-900 bg-stone-50 border border-stone-100 rounded-lg p-2 uppercase tracking-widest mb-2"
                          value={currentUser.id}
                          onChange={(e) => onSwitchUser(e.target.value)}
                        >
                          {users.map(u => (
                            <option key={u.id} value={u.id}>{u.name}</option>
                          ))}
                          <option value="logout">Sign Out</option>
                        </select>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <button 
                          onClick={() => { setIsLoginOpen(true); setIsMobileMenuOpen(false); }}
                          className="w-full text-center py-3 text-[11px] font-black text-stone-900 uppercase tracking-widest border border-stone-200 rounded-xl"
                        >
                          Sign In
                        </button>
                        <button 
                          onClick={() => { setIsSignupOpen(true); setIsMobileMenuOpen(false); }}
                          className="w-full text-center py-3 text-[11px] font-black bg-salmon text-white uppercase tracking-widest rounded-xl shadow-lg"
                        >
                          Sign Up
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Auth Modals */}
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

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-20">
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
