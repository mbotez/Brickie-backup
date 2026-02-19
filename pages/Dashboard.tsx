
import React, { useState } from 'react';
import { User, UserRole, Job, JobStatus } from '../types';
import { Link, useNavigate } from 'react-router-dom';

interface DashboardProps {
  user: User | null;
  jobs: Job[];
  onSignup: (data: any, role: UserRole) => Promise<User | null>;
}

export const Dashboard: React.FC<DashboardProps> = ({ user, jobs, onSignup }) => {
  const navigate = useNavigate();
  const [showSignup, setShowSignup] = useState(false);
  const [signupStep, setSignupStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [signupData, setSignupData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    town: '',
    basePostcode: '',
    skills: {} as Record<string, string>, // trade -> years
    companiesHouseLink: '',
    street: '',
    radius: 3
  });

  const trades = [
    "Painting",
    "Plastering",
    "Kitchen",
    "Flooring",
    "Tiling",
    "Carpentry",
    "Electrical",
    "Plumbing",
    "Landscaping"
  ];

  const popularServices = [
    { 
      name: 'Painting', 
      icon: (
        <svg width="1em" height="1em" viewBox="0 0 512 512" fill="none" xmlns="http://www.w3.org/2000/svg" className="transform -rotate-12">
          <path d="M124.6 309.4L18.4 415.6C-6.1 440.1 -6.1 480 18.4 504.6C42.9 529.1 82.8 529.1 107.4 504.6L213.6 398.4C226.3 385.7 226.3 365.1 213.6 352.4L170.6 309.4C157.9 296.7 137.3 296.7 124.6 309.4Z" fill="#37474F"/>
          <path d="M152.1 230.9L292.1 370.9L401.5 261.5L261.5 121.5L152.1 230.9Z" fill="#CFD8DC"/>
          <circle cx="218.6" cy="301.6" r="10" fill="#90A4AE"/>
          <circle cx="253.3" cy="336.3" r="10" fill="#90A4AE"/>
          <circle cx="288" cy="371" r="10" fill="#90A4AE"/>
          <path d="M261.5 121.5L401.5 261.5L499.7 163.3C516 147 516 120.6 499.7 104.3L418.7 23.3C402.4 7 376 7 359.7 23.3L261.5 121.5Z" fill="#FAF9F6"/>
          <path d="M359.7 23.3L405.4 69L423.8 50.6C430.2 44.2 440.6 44.2 447 50.6L465.4 69L483.8 50.6C490.2 44.2 500.6 44.2 507 50.6L512 55.6V151C512 157.6 506.6 163 500 163H404.6L359.7 23.3Z" fill="#E9967A"/>
        </svg>
      ) 
    },
    { name: 'Plastering', icon: '🧱' },
    { name: 'Kitchen', icon: '🍳' },
    { name: 'Flooring', icon: '🪵' },
    { name: 'Tiling', icon: '🏁' },
    { name: 'Carpentry', icon: '🪚' },
    { name: 'Plumbing', icon: '🔧' },
    { name: 'Electrical', icon: '⚡' }
  ];

  const comingSoonServices = ['Kitchen', 'Tiling', 'Electrical'];

  const handleSkillToggle = (trade: string) => {
    setSignupData(prev => {
      const newSkills = { ...prev.skills };
      if (newSkills[trade] !== undefined) {
        delete newSkills[trade];
      } else {
        newSkills[trade] = '';
      }
      return { ...prev, skills: newSkills };
    });
  };

  const handleYearsChange = (trade: string, years: string) => {
    setSignupData(prev => ({
      ...prev,
      skills: { ...prev.skills, [trade]: years }
    }));
  };

  const isStep1Valid = !!(
    signupData.firstName && 
    signupData.lastName && 
    signupData.email && 
    signupData.phone && 
    signupData.password && 
    signupData.password === signupData.confirmPassword
  );
  // Fixed: Cast years to string to allow .trim() as TS may infer unknown in some environments
  const isStep2Valid = Object.keys(signupData.skills).length > 0 && 
                       Object.values(signupData.skills).every(years => (years as string).trim() !== '');
                       
  const isStep3Valid = !!(
    signupData.street && 
    signupData.town && 
    signupData.basePostcode && 
    signupData.companiesHouseLink
  );

  const handleFinalSignup = async () => {
    if (!isStep3Valid) return;
    setIsSubmitting(true);
    
    // Transform skills into "Trade (X years)" strings
    const formattedSkills = Object.entries(signupData.skills).map(
      ([trade, years]) => `${trade} (${years} ${Number(years) === 1 ? 'year' : 'years'})`
    );

    try {
      const result = await onSignup({
        name: `${signupData.firstName} ${signupData.lastName}`,
        email: signupData.email,
        password: signupData.password,
        phoneNumber: signupData.phone,
        postcode: signupData.basePostcode,
        tradeType: Object.keys(signupData.skills)[0] || 'General Tradesperson',
        skills: formattedSkills,
        radius: signupData.radius,
        location: signupData.town || 'London',
        companiesHouseLink: signupData.companiesHouseLink,
      }, UserRole.TRADESPERSON);

      if (result) {
        setSignupStep(4);
      }
    } catch (error: any) {
       alert(`Signup Failed: ${error.message || "An unknown error occurred."}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass = "w-full bg-white border border-stone-200 rounded-xl px-5 py-4 text-sm font-medium outline-none focus:ring-2 focus:ring-salmon/20 focus:border-salmon transition-all shadow-sm";

  return (
    <div className="relative animate-fade-in">
      {/* Background with requested URL and 50% opacity. */}
      <div 
        className="absolute inset-0 -z-10 bg-cover bg-center rounded-[3rem] overflow-hidden"
        style={{ 
          backgroundImage: 'url("https://st.hzcdn.com/simgs/f8b1cff600bdf144_8-1220/contemporary-kitchen.jpg")',
          opacity: 0.5
        }}
      />

      <div className="space-y-8 pb-12">
        <div className="relative overflow-hidden rounded-[3rem] bg-cream-100/80 backdrop-blur-md min-h-[500px] shadow-brickie border border-white/60">
          <div className="p-8 md:p-16 flex flex-col justify-center h-full max-w-6xl mx-auto">
            <div className="inline-block px-8 py-4 bg-salmon rounded-2xl mb-8 shadow-lg max-w-max">
              <h1 className="text-2xl md:text-4xl font-display font-black text-white leading-none tracking-tighter uppercase">
                {user?.role === UserRole.TRADESPERSON ? 'Find your next project' : 'Your home, in good hands'}
              </h1>
            </div>
            
            <div className="mb-10">
              <span className="text-stone-900 text-2xl md:text-3xl font-display font-black tracking-tight block">
                {user?.role === UserRole.TRADESPERSON 
                  ? `Ready for more work, ${(user?.name || '').split(' ')[0]}?` 
                  : "Connect with London's finest tradespeople"}
              </span>
              <p className="text-sm md:text-lg font-medium text-stone-600 mt-4 max-w-md italic leading-relaxed">
                {user?.role === UserRole.TRADESPERSON 
                  ? 'Browse current opportunities that match your specialized skills.' 
                  : 'Select a professional service below to launch your next project.'}
              </p>
            </div>
            
            {user?.role !== UserRole.TRADESPERSON ? (
              <div className="space-y-10">
                <div className="animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
                  <div className="mb-6">
                    <h2 className="text-[10px] font-black text-stone-400 uppercase tracking-[0.3em]">Popular Services</h2>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
                    {popularServices.map(svc => {
                      const isComingSoon = comingSoonServices.includes(svc.name);
                      return (
                        <button 
                          key={svc.name}
                          disabled={isComingSoon}
                          onClick={() => !isComingSoon && navigate('/jobs', { state: { openWizard: true, initialCategory: svc.name } })}
                          className={`flex flex-col items-center justify-center p-6 rounded-[2rem] border transition-all group relative overflow-hidden bg-white/70 shadow-sm ${isComingSoon ? 'opacity-40 cursor-not-allowed grayscale' : 'hover:shadow-xl hover:-translate-y-1 hover:bg-white border-white/50 hover:border-salmon/30'}`}
                        >
                          <span className={`text-3xl mb-3 transition-transform ${!isComingSoon ? 'group-hover:scale-110' : ''}`}>{svc.icon}</span>
                          <span className={`text-[9px] font-black uppercase tracking-widest transition-colors ${!isComingSoon ? 'text-stone-500 group-hover:text-salmon' : 'text-stone-400'}`}>{svc.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex gap-4 md:gap-6 mt-6 flex-wrap">
                <button 
                  onClick={() => navigate('/browse')}
                  className="bg-stone-900 text-white px-10 py-5 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl hover:scale-105 transition-transform"
                >
                  Browse Marketplace
                </button>
                <button 
                  onClick={() => navigate('/finance')}
                  className="bg-white text-stone-900 border border-stone-200 px-10 py-5 rounded-2xl font-black uppercase tracking-widest text-xs hover:border-salmon transition-colors shadow-sm"
                >
                  View Earnings
                </button>
              </div>
            )}
          </div>
        </div>

        {!user && (
          <div className="bg-white/90 backdrop-blur-sm text-stone-900 rounded-[3rem] border border-white/50 p-10 md:p-16 shadow-brickie animate-fade-in-up max-w-6xl mx-auto w-full text-center md:text-left">
            <div className="flex flex-col md:flex-row justify-between items-center gap-10">
              <div className="flex-1">
                <h2 className="text-xl md:text-2xl font-display font-black tracking-tight uppercase leading-none mb-4 text-stone-900">Apply to join our curated network.</h2>
              </div>
              <button 
                onClick={() => { setShowSignup(true); setSignupStep(1); }}
                className="bg-salmon text-white px-12 py-5 rounded-2xl font-black uppercase tracking-widest text-xs hover:scale-105 transition-transform shadow-xl whitespace-nowrap"
              >
                Join as Professional
              </button>
            </div>
          </div>
        )}
      </div>

      {showSignup && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-stone-900/60 backdrop-blur-md" onClick={() => !isSubmitting && setShowSignup(false)}></div>
          <div className="relative w-full max-w-2xl bg-white rounded-[3rem] shadow-2xl overflow-hidden animate-slide-up">
            <div className="p-10 md:p-16 max-h-[90vh] overflow-y-auto no-scrollbar">
              <div className="flex justify-between items-center mb-10">
                 <div>
                   <span className="text-[10px] font-black text-salmon uppercase tracking-[0.2em] mb-2 block">
                     {signupStep < 4 ? `Step ${signupStep} of 3` : 'Final Steps'}
                   </span>
                   <h3 className="text-2xl font-display font-bold text-stone-900 tracking-tight uppercase">
                      {signupStep === 1 ? 'Contact Details' : signupStep === 2 ? 'Professional Expertise' : signupStep === 3 ? 'Business Verification' : 'Verification Documents'}
                   </h3>
                 </div>
                 <button onClick={() => !isSubmitting && setShowSignup(false)} className="text-stone-300 hover:text-stone-900 text-4xl font-light">&times;</button>
              </div>

              {signupStep === 1 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">First Name</label>
                    <input type="text" className={inputClass} value={signupData.firstName} onChange={e => setSignupData({...signupData, firstName: e.target.value})} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">Last Name</label>
                    <input type="text" className={inputClass} value={signupData.lastName} onChange={e => setSignupData({...signupData, lastName: e.target.value})} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">Email</label>
                    <input type="email" className={inputClass} value={signupData.email} onChange={e => setSignupData({...signupData, email: e.target.value})} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">Phone Number</label>
                    <input type="tel" className={inputClass} value={signupData.phone} onChange={e => setSignupData({...signupData, phone: e.target.value})} placeholder="e.g. 07123456789" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">Password</label>
                    <input type="password" className={inputClass} value={signupData.password} onChange={e => setSignupData({...signupData, password: e.target.value})} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">Confirm Password</label>
                    <input type="password" className={inputClass} value={signupData.confirmPassword} onChange={e => setSignupData({...signupData, confirmPassword: e.target.value})} />
                  </div>
                </div>
              )}

              {signupStep === 2 && (
                <div className="space-y-4 animate-fade-in">
                  <p className="text-xs font-bold text-stone-400 uppercase tracking-widest mb-6 italic">Select your primary services and experience.</p>
                  <div className="grid grid-cols-1 gap-4">
                    {trades.map(trade => {
                      const isSelected = signupData.skills[trade] !== undefined;
                      return (
                        <div key={trade} className={`p-6 rounded-[2rem] border transition-all ${isSelected ? 'bg-white border-salmon shadow-lg' : 'bg-stone-50 text-stone-800 border-stone-100 hover:border-stone-200'}`}>
                           <div className="flex justify-between items-center mb-4">
                             <span className={`text-[11px] font-black uppercase tracking-widest ${isSelected ? 'text-salmon' : 'text-stone-500'}`}>{trade}</span>
                             <button 
                                onClick={() => handleSkillToggle(trade)}
                                className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${isSelected ? 'bg-salmon text-white' : 'bg-stone-200 text-stone-500'}`}
                             >
                               {isSelected ? 'Selected' : 'Select Trade'}
                             </button>
                           </div>
                           {isSelected && (
                             <div className="animate-fade-in pt-4 border-t border-stone-100">
                               <label className="text-[9px] font-black text-stone-400 uppercase tracking-widest block mb-2">Years of Experience</label>
                               <input 
                                 type="number" 
                                 placeholder="e.g. 5" 
                                 className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-3 text-sm font-medium outline-none focus:border-salmon"
                                 value={signupData.skills[trade]}
                                 onChange={e => handleYearsChange(trade, e.target.value)}
                               />
                             </div>
                           )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {signupStep === 3 && (
                <div className="space-y-8 animate-fade-in">
                  <div className="space-y-4">
                    <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">Companies House Public Link</label>
                    <input type="url" placeholder="https://..." className={inputClass} value={signupData.companiesHouseLink} onChange={e => setSignupData({...signupData, companiesHouseLink: e.target.value})} />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">Trading Address</label>
                      <input type="text" placeholder="Street Address" className={inputClass} value={signupData.street} onChange={e => setSignupData({...signupData, street: e.target.value})} />
                    </div>
                    <input type="text" placeholder="Town / City" className={inputClass} value={signupData.town} onChange={e => setSignupData({...signupData, town: e.target.value})} />
                    <input type="text" placeholder="Postcode" className={inputClass} value={signupData.basePostcode} onChange={e => setSignupData({...signupData, basePostcode: e.target.value})} />
                  </div>
                </div>
              )}

              {signupStep === 4 && (
                <div className="space-y-8 animate-fade-in text-center">
                  <div className="w-20 h-20 bg-green-50 text-green-500 rounded-full flex items-center justify-center mx-auto text-4xl shadow-sm mb-6">✓</div>
                  <div className="space-y-6 text-left bg-stone-50 p-8 rounded-3xl border border-stone-100 shadow-sm">
                    <p className="text-sm font-bold text-stone-900 leading-relaxed">
                      Please send the following documents to <span className="text-salmon font-black">brickie.platform.uk@gmail.com</span>:
                    </p>
                    <ul className="space-y-4">
                      {[
                        "Photo ID (passport, UK driver’s licence etc. — to verify your identity)",
                        "Proof of trading address (a recent utility bill, business registration, or similar)",
                        "Proof of public liability insurance"
                      ].map((item, i) => (
                        <li key={i} className="flex gap-4 items-start">
                          <span className="flex-shrink-0 w-6 h-6 rounded-full bg-stone-900 text-white text-[10px] font-black flex items-center justify-center">{i + 1}</span>
                          <span className="text-xs font-medium text-stone-600 leading-relaxed">{item}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="text-xs text-stone-500 italic mt-6 border-t border-stone-200 pt-6">
                      If applicable, please also send over any certificates for professional or regulated qualifications (e.g., Gas Safe, City & Guilds)
                    </p>
                  </div>
                  <button 
                    onClick={() => { setShowSignup(false); setSignupStep(1); }}
                    className="w-full bg-stone-900 text-white py-5 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl hover:scale-[1.02] transition-transform"
                  >
                    Go to Home
                  </button>
                </div>
              )}

              {signupStep < 4 && (
                <div className="mt-12 flex justify-between items-center">
                   {signupStep > 1 && (
                     <button onClick={() => setSignupStep(s => s - 1)} className="text-stone-400 hover:text-stone-900 font-black uppercase tracking-widest text-[10px]">Back</button>
                   )}
                   <div className="flex-1"></div>
                   <button 
                     disabled={isSubmitting || (signupStep === 1 && !isStep1Valid) || (signupStep === 2 && !isStep2Valid) || (signupStep === 3 && !isStep3Valid)}
                     onClick={() => signupStep < 3 ? setSignupStep(s => s + 1) : handleFinalSignup()}
                     className="bg-stone-900 text-white px-12 py-5 rounded-xl font-black uppercase tracking-widest text-[10px] shadow-xl hover:bg-stone-800 transition-all disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-3"
                   >
                     {isSubmitting && <div className="w-3 h-3 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>}
                     {signupStep === 3 ? 'Complete Application' : 'Continue'}
                   </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
