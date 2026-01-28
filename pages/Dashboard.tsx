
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
  const [showStandards, setShowStandards] = useState(false);
  const [signupStep, setSignupStep] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [signupData, setSignupData] = useState({
    firstName: '',
    lastName: '',
    companyName: '',
    companyNumber: '',
    email: '',
    password: 'password123',
    phone: '',
    website: '',
    street: '',
    town: '',
    basePostcode: '',
    isSameAddress: true,
    opPostcode: '',
    radius: 3,
    skills: {} as Record<string, string>
  });

  const trades = [
    "Interior painting",
    "Exterior painting",
    "Wallpapering",
    "Plastering",
    "Tiling",
    "Floor fitting",
    "Drywall",
    "Rewiring/Electrical Works"
  ];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate('/jobs', { state: { openWizard: true, initialDescription: searchTerm, initialCategory: 'General' } });
    }
  };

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

  const handleSkillExpChange = (trade: string, exp: string) => {
    setSignupData(prev => ({
      ...prev,
      skills: { ...prev.skills, [trade]: exp }
    }));
  };

  const handleFinalSignup = async () => {
    setIsSubmitting(true);
    try {
      const result = await onSignup({
        name: `${signupData.firstName} ${signupData.lastName}`,
        email: signupData.email,
        password: signupData.password,
        postcode: signupData.basePostcode,
        tradeType: Object.keys(signupData.skills)[0] || 'Tradesperson',
        skills: Object.keys(signupData.skills),
        radius: signupData.radius
      }, UserRole.TRADESPERSON);

      if (result) {
        setShowSignup(false);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const matchingJobs = jobs.filter(j => {
    if (!user || user.role !== UserRole.TRADESPERSON) return false;
    if (j.status !== JobStatus.OPEN) return false;
    
    const jobCat = j.category.toLowerCase().trim();
    const categoryMatches = user.tradeType?.toLowerCase().trim() === jobCat;
    const skillMatches = user.skills?.some(s => s.toLowerCase().trim() === jobCat);
    
    return categoryMatches || skillMatches;
  });

  const inputClass = "w-full bg-white border border-stone-200 rounded-xl px-5 py-4 text-sm font-medium outline-none focus:ring-2 focus:ring-salmon/20 focus:border-salmon transition-all shadow-sm";

  // Icons
  const PaintbrushIcon = () => (
    <svg className="w-14 h-14" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 28C12 28 14 44 24 48C34 52 52 48 52 48L54 44L14 24L12 28Z" fill="#E9967A" fillOpacity="0.4"/>
      <rect x="18" y="10" width="28" height="12" rx="2" fill="#44403C" />
      <path d="M18 20V32C18 34.2091 19.7909 36 22 36H42C44.2091 36 46 34.2091 46 32V20H18Z" fill="#A8A29E" />
      <path d="M28 36V52C28 54.2091 29.7909 56 32 56C34.2091 56 36 54.2091 36 52V36H28Z" fill="#895948" />
      <rect x="22" y="32" width="20" height="4" fill="#E9967A" />
      <path d="M18 20H46" stroke="#1C1917" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );

  const StoveIcon = () => (
    <svg className="w-14 h-14" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="8" y="12" width="48" height="44" rx="4" fill="#1C1917" />
      <rect x="12" y="16" width="40" height="8" rx="2" fill="#44403C" />
      <circle cx="20" cy="20" r="2" fill="#E9967A" />
      <circle cx="32" cy="20" r="2" fill="#E9967A" />
      <circle cx="44" cy="20" r="2" fill="#E9967A" />
      <rect x="12" y="30" width="40" height="22" rx="2" fill="#292524" stroke="#44403C" strokeWidth="2" />
      <circle cx="22" cy="41" r="5" stroke="#3B82F6" strokeWidth="1.5" strokeDasharray="2 2" />
      <circle cx="42" cy="41" r="5" stroke="#3B82F6" strokeWidth="1.5" strokeDasharray="2 2" />
    </svg>
  );

  const HerringboneIcon = () => (
    <svg className="w-14 h-14" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M10 20L25 35L10 50" stroke="#895948" strokeWidth="8" strokeLinecap="square" />
      <path d="M25 20L40 35L25 50" stroke="#A16854" strokeWidth="8" strokeLinecap="square" />
      <path d="M40 20L55 35L40 50" stroke="#B97761" strokeWidth="8" strokeLinecap="square" />
      <path d="M25 5L10 20" stroke="#A16854" strokeWidth="8" strokeLinecap="square" />
      <path d="M40 5L25 20" stroke="#B97761" strokeWidth="8" strokeLinecap="square" />
      <path d="M55 5L40 20" stroke="#895948" strokeWidth="8" strokeLinecap="square" />
    </svg>
  );

  const TileIcon = () => (
    <svg className="w-14 h-14" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="8" y="8" width="22" height="22" rx="2" fill="#E9967A" fillOpacity="0.8" />
      <rect x="34" y="8" width="22" height="22" rx="2" fill="#A16854" />
      <rect x="8" y="34" width="22" height="22" rx="2" fill="#B97761" />
      <rect x="34" y="34" width="22" height="22" rx="2" fill="#E9967A" fillOpacity="0.4" />
      <path d="M8 31H56M31 8V56" stroke="#FAF9F6" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );

  const HeroSection = () => (
    <div className="relative overflow-hidden rounded-[2.5rem] bg-cream-100/90 backdrop-blur-sm min-h-[500px] mb-8 shadow-xl border border-white/50 animate-fade-in">
      <div className="splash-blob bg-salmon/10 w-80 h-80 top-[-100px] left-[5%] animate-splash" style={{ animationDelay: '0.2s' }}></div>
      <div className="splash-blob bg-white/40 w-96 h-96 bottom-[-150px] right-[10%] animate-splash" style={{ animationDelay: '0.5s' }}></div>

      <div className="relative z-10 p-8 md:p-10 flex flex-col justify-start pt-8 md:pt-10 h-full min-h-[500px]">
        <div className="max-w-5xl">
          <div className="inline-block px-8 py-4 bg-salmon rounded-xl mb-6 shadow-sm">
            <h1 className="text-3xl md:text-5xl font-display font-bold text-white leading-tight tracking-tight">
              {user?.role === UserRole.TRADESPERSON ? 'Find your next project' : 'Your home, in good hands'}
            </h1>
          </div>
          <div className="mb-10">
            <span className="text-stone-900 text-2xl font-medium italic">
              {user?.role === UserRole.TRADESPERSON ? `Ready for more work, ${user.name.split(' ')[0]}?` : "Connect with London's finest tradespeople"}
            </span>
            <p className="text-base md:text-lg font-normal text-stone-700 mt-4 max-w-md tracking-tight leading-relaxed">
              {user?.role === UserRole.TRADESPERSON ? 'Browse opportunities in your area that match your skills.' : 'Select a service below to start your project.'}
            </p>
          </div>
          
          {user?.role !== UserRole.TRADESPERSON ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-8">
              {[
                { label: 'Painting', cat: 'Painting', icon: <PaintbrushIcon /> },
                { label: 'Plastering', cat: 'Plastering', icon: <span className="text-5xl">🧱</span> },
                { label: 'Kitchen', cat: 'Kitchen', icon: <StoveIcon /> },
                { label: 'Flooring', cat: 'Flooring', icon: <HerringboneIcon /> },
                { label: 'Tiling', cat: 'Tiling', icon: <TileIcon /> },
                { label: 'Carpentry', cat: 'Carpentry', icon: <span className="text-5xl">🪚</span> }
              ].map(btn => (
                <button 
                  key={btn.label}
                  onClick={() => navigate('/jobs', { state: { openWizard: true, initialCategory: btn.cat } })}
                  className="flex flex-col items-center justify-center gap-4 transition-all group hover:scale-105"
                >
                  <div className="transition-transform group-hover:scale-110 flex items-center justify-center h-20 w-20">
                    {btn.icon}
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-stone-500 group-hover:text-salmon transition-colors">
                    {btn.label}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div className="flex gap-6 mt-6">
              <button 
                onClick={() => navigate('/browse')}
                className="bg-stone-900 text-white px-10 py-5 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl hover:scale-105 transition-transform"
              >
                Browse Marketplace
              </button>
              <button 
                onClick={() => navigate('/finance')}
                className="bg-white text-stone-900 border-2 border-stone-100 px-10 py-5 rounded-2xl font-black uppercase tracking-widest text-xs hover:border-salmon transition-colors"
              >
                View Earnings
              </button>
            </div>
          )}

          {user?.role !== UserRole.TRADESPERSON && (
            <div className="mt-12 max-w-2xl">
              <form onSubmit={handleSearchSubmit} className="relative group">
                <input 
                  type="text" 
                  placeholder="what are you looking for today?" 
                  className="w-full bg-white/80 backdrop-blur-md border border-stone-100 rounded-3xl px-10 py-6 text-lg font-medium outline-none focus:ring-4 focus:ring-salmon/10 focus:border-salmon transition-all shadow-xl placeholder:text-stone-400"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <button 
                  type="submit"
                  className="absolute right-4 top-1/2 -translate-y-1/2 bg-salmon text-white p-4 rounded-2xl shadow-lg hover:scale-105 transition-transform"
                >
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="relative min-h-screen">
      <div 
        className="fixed inset-0 z-0 bg-cover bg-center transition-opacity duration-1000 opacity-100 pointer-events-none"
        style={{ backgroundImage: 'url("https://cdn.apartmenttherapy.info/image/upload/f_auto,q_auto:eco,c_fit,w_1400/at%2Fhouse%20tours%2F2020-07%2FLee%20J%2FFFA206")' }}
      >
        <div className="absolute inset-0 bg-transparent"></div>
      </div>

      <div className="relative z-10 space-y-8 pb-20 -mt-10">
        <HeroSection />

        {/* Tradesperson Skills Matches */}
        {user?.role === UserRole.TRADESPERSON && (
          <div className="bg-white p-12 rounded-[3.5rem] border border-stone-200 shadow-brickie animate-fade-in-up">
             <div className="flex justify-between items-center mb-10">
               <div>
                  <h3 className="text-2xl font-display font-black text-stone-900 uppercase tracking-tighter">Opportunities matching your skills</h3>
                  <p className="text-xs text-stone-400 font-bold uppercase tracking-widest mt-1">Based on your expertise</p>
               </div>
               <Link to="/browse" className="text-xs font-black text-salmon uppercase tracking-widest hover:underline">View All &rarr;</Link>
             </div>
             
             {matchingJobs.length > 0 ? (
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                 {matchingJobs.map(job => (
                   <Link to={`/jobs/${job.id}`} key={job.id} className="p-8 rounded-[2rem] border border-stone-50 bg-stone-50 hover:bg-white hover:border-salmon transition-all group">
                      <div className="flex justify-between items-start mb-4">
                        <span className="text-[10px] font-black text-salmon uppercase tracking-widest">{job.category}</span>
                        <span className="text-[9px] font-bold text-stone-300 uppercase tracking-widest">New</span>
                      </div>
                      <h4 className="text-lg font-bold text-stone-900 mb-2">{job.title}</h4>
                      <p className="text-xs text-stone-500 line-clamp-2 italic mb-4">"{job.description}"</p>
                      <div className="flex justify-between items-center pt-4 border-t border-stone-100">
                        <span className="text-[9px] font-black text-stone-400 uppercase tracking-widest">{job.postcode}</span>
                        <span className="text-[9px] font-black text-salmon uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">Quote Now &rarr;</span>
                      </div>
                   </Link>
                 ))}
               </div>
             ) : (
               <div className="py-20 text-center border-2 border-dashed border-stone-100 rounded-[2.5rem]">
                  <p className="text-sm font-medium text-stone-400">No immediate matches in your primary skills today.</p>
                  <Link to="/browse" className="text-xs font-black text-salmon uppercase tracking-widest mt-4 inline-block hover:underline">Explore all marketplace leads</Link>
               </div>
             )}
          </div>
        )}

        {/* User Profile Table */}
        {user && (
          <div className="bg-white p-12 rounded-[3rem] border border-stone-200 shadow-brickie animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
             <h3 className="text-xl font-display font-black text-stone-900 uppercase tracking-tighter mb-6 flex items-center gap-3">
               <span className="w-2 h-2 bg-salmon rounded-full"></span>
               Private Account Credentials
             </h3>
             <div className="overflow-hidden border border-stone-100 rounded-2xl">
               <table className="min-w-full divide-y divide-stone-100">
                 <thead className="bg-stone-50">
                    <tr>
                      <th className="px-6 py-4 text-left text-[10px] font-black text-stone-400 uppercase tracking-widest">Property</th>
                      <th className="px-6 py-4 text-left text-[10px] font-black text-stone-400 uppercase tracking-widest">Stored Value</th>
                    </tr>
                 </thead>
                 <tbody className="divide-y divide-stone-100">
                    <tr>
                      <td className="px-6 py-4 text-xs font-black text-stone-500 uppercase tracking-widest">Account ID</td>
                      <td className="px-6 py-4 text-sm font-medium text-stone-900">{user.id}</td>
                    </tr>
                    <tr>
                      <td className="px-6 py-4 text-xs font-black text-stone-500 uppercase tracking-widest">Email Address</td>
                      <td className="px-6 py-4 text-sm font-medium text-stone-900">{user.email || 'Not provided'}</td>
                    </tr>
                    <tr>
                      <td className="px-6 py-4 text-xs font-black text-stone-500 uppercase tracking-widest">Password (MVP View)</td>
                      <td className="px-6 py-4 text-sm font-mono font-medium text-salmon tracking-widest">{user.password || '••••••••'}</td>
                    </tr>
                    <tr>
                      <td className="px-6 py-4 text-xs font-black text-stone-500 uppercase tracking-widest">Primary Postcode</td>
                      <td className="px-6 py-4 text-sm font-medium text-stone-900">{user.postcode || 'Not provided'}</td>
                    </tr>
                    <tr>
                      <td className="px-6 py-4 text-xs font-black text-stone-500 uppercase tracking-widest">Skills</td>
                      <td className="px-6 py-4 text-sm font-medium text-stone-900">{user.skills?.join(', ') || 'N/A'}</td>
                    </tr>
                 </tbody>
               </table>
             </div>
             <p className="text-[10px] text-stone-300 font-bold uppercase tracking-[0.2em] mt-4 italic text-right">Visible only to you for MVP verification</p>
          </div>
        )}

        {!user && (
          <div className="bg-cream-100/90 backdrop-blur-sm rounded-[2.5rem] p-8 md:p-12 text-stone-900 relative overflow-hidden shadow-xl border border-white/50 animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
            <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-6">
              <div className="flex-1 text-center md:text-left">
                <div className="flex flex-col md:flex-row md:items-center gap-4">
                  <h2 className="text-2xl font-display font-bold tracking-tight">Apply to join our curated network today.</h2>
                  <button 
                    onClick={() => { setShowSignup(true); setSignupStep(1); }}
                    className="bg-salmon text-white px-8 py-3 rounded-xl font-bold uppercase tracking-widest text-[10px] hover:scale-105 transition-transform shadow-lg whitespace-nowrap"
                  >
                    Join as a trader
                  </button>
                </div>
                <p className="text-stone-500 text-sm mt-2 font-medium">
                  Get access to projects and professional management tools.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {showSignup && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8">
          <div className="absolute inset-0 bg-stone-900/60 backdrop-blur-md" onClick={() => !isSubmitting && setShowSignup(false)}></div>
          <div className="relative w-full max-w-3xl bg-white rounded-[3rem] shadow-2xl overflow-hidden animate-slide-up">
            <div className="flex">
              <div className="w-2 bg-salmon h-full absolute left-0"></div>
              
              <div className="p-10 md:p-16 w-full max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center mb-12">
                   <div>
                     <span className="text-[10px] font-black text-salmon uppercase tracking-[0.2em] mb-2 block">Step {signupStep} of 3</span>
                     <h3 className="text-3xl font-display font-bold text-stone-900 tracking-tight">
                        {signupStep === 1 ? 'Contact Information' : signupStep === 2 ? 'Your Expertise' : 'Service & Address'}
                     </h3>
                   </div>
                   <button onClick={() => !isSubmitting && setShowSignup(false)} className="text-stone-300 hover:text-stone-600 transition-colors text-4xl font-light">&times;</button>
                </div>

                {signupStep === 1 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
                    <input type="text" placeholder="First Name" className={inputClass} value={signupData.firstName} onChange={e => setSignupData({...signupData, firstName: e.target.value})} />
                    <input type="text" placeholder="Last Name" className={inputClass} value={signupData.lastName} onChange={e => setSignupData({...signupData, lastName: e.target.value})} />
                    <input type="text" placeholder="Company Name (Optional)" className={inputClass} value={signupData.companyName} onChange={e => setSignupData({...signupData, companyName: e.target.value})} />
                    <input type="text" placeholder="Company Number (Optional)" className={inputClass} value={signupData.companyNumber} onChange={e => setSignupData({...signupData, companyNumber: e.target.value})} />
                    <input type="email" placeholder="Email Address" className={inputClass} value={signupData.email} onChange={e => setSignupData({...signupData, email: e.target.value})} />
                    <input type="tel" placeholder="Phone Number" className={inputClass} value={signupData.phone} onChange={e => setSignupData({...signupData, phone: e.target.value})} />
                    <div className="md:col-span-2">
                      <input type="text" placeholder="Website or Social Media (Optional)" className={inputClass} value={signupData.website} onChange={e => setSignupData({...signupData, website: e.target.value})} />
                    </div>
                  </div>
                )}

                {signupStep === 2 && (
                  <div className="space-y-4 animate-fade-in">
                    <p className="text-sm font-medium text-stone-500 mb-6 italic">Select your core services and years of experience.</p>
                    {trades.map(trade => (
                      <div key={trade} className={`p-6 rounded-2xl border transition-all ${signupData.skills[trade] !== undefined ? 'border-salmon bg-salmon/5' : 'border-stone-100 hover:border-stone-200'}`}>
                        <div className="flex items-center justify-between mb-2">
                           <label className="flex items-center gap-4 cursor-pointer select-none">
                              <input 
                                type="checkbox" 
                                className="w-5 h-5 rounded border-stone-300 text-salmon focus:ring-salmon"
                                checked={signupData.skills[trade] !== undefined}
                                onChange={() => handleSkillToggle(trade)}
                              />
                              <span className="font-bold text-stone-800">{trade}</span>
                           </label>
                        </div>
                        {signupData.skills[trade] !== undefined && (
                          <div className="mt-4 flex items-center gap-4 animate-fade-in">
                            <span className="text-xs font-bold text-stone-400 uppercase tracking-widest">Experience (Years)</span>
                            <input 
                              type="number" 
                              className="bg-white border border-stone-200 rounded-lg px-4 py-2 text-sm w-24 outline-none focus:ring-2 focus:ring-salmon/20"
                              placeholder="0"
                              value={signupData.skills[trade]}
                              onChange={(e) => handleSkillExpChange(trade, e.target.value)}
                            />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {signupStep === 3 && (
                  <div className="space-y-10 animate-fade-in">
                    <div className="space-y-6">
                      <h4 className="text-sm font-black text-stone-400 uppercase tracking-widest border-b border-stone-100 pb-2">Business Address</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="md:col-span-2">
                          <input type="text" placeholder="Street Address" className={inputClass} value={signupData.street} onChange={e => setSignupData({...signupData, street: e.target.value})} />
                        </div>
                        <input type="text" placeholder="Town" className={inputClass} value={signupData.town} onChange={e => setSignupData({...signupData, town: e.target.value})} />
                        <input type="text" placeholder="Postcode" className={inputClass} value={signupData.basePostcode} onChange={e => setSignupData({...signupData, basePostcode: e.target.value})} />
                      </div>
                    </div>

                    <div className="space-y-6">
                      <h4 className="text-sm font-black text-stone-400 uppercase tracking-widest border-b border-stone-100 pb-2">Area of Operation</h4>
                      <div className="flex items-center gap-3">
                        <input 
                          type="checkbox" 
                          id="same-address"
                          className="w-5 h-5 rounded border-stone-300 text-salmon focus:ring-salmon cursor-pointer"
                          checked={signupData.isSameAddress}
                          onChange={e => setSignupData({...signupData, isSameAddress: e.target.checked})}
                        />
                        <label htmlFor="same-address" className="text-sm font-bold text-stone-700 cursor-pointer select-none">Same as business address</label>
                      </div>

                      {!signupData.isSameAddress && (
                        <div className="animate-fade-in">
                          <input 
                            type="text" 
                            placeholder="Operating Postcode (e.g. SW1 1AA)" 
                            className={inputClass} 
                            value={signupData.opPostcode} 
                            onChange={e => setSignupData({...signupData, opPostcode: e.target.value})} 
                          />
                        </div>
                      )}

                      <div className="space-y-6 pt-4">
                         <div className="flex justify-between items-end">
                           <label className="block text-[10px] font-black text-stone-400 uppercase tracking-[0.2em]">Service Radius</label>
                           <span className="text-2xl font-display font-bold text-salmon">{signupData.radius}km</span>
                         </div>
                         <input 
                           type="range" 
                           min="1" 
                           max="10" 
                           step="1"
                           className="w-full h-2 bg-stone-100 rounded-lg appearance-none cursor-pointer accent-salmon"
                           value={signupData.radius}
                           onChange={(e) => setSignupData({...signupData, radius: parseInt(e.target.value)})}
                         />
                         <div className="flex justify-between text-[9px] font-black text-stone-300 uppercase tracking-widest">
                            <span>1km</span>
                            <span>5km</span>
                            <span>10km</span>
                         </div>
                      </div>
                    </div>

                    <div className="bg-stone-50 p-8 rounded-3xl border border-stone-100">
                       <p className="text-xs text-stone-500 italic leading-relaxed">
                         By submitting, you agree to our <button onClick={() => setShowStandards(true)} className="text-salmon font-bold underline hover:text-salmon-600 transition-colors">Professional standards</button>. We review applications within 2-3 business days.
                       </p>
                    </div>
                  </div>
                )}

                <div className="mt-16 flex justify-between items-center">
                   {signupStep > 1 ? (
                     <button disabled={isSubmitting} onClick={() => setSignupStep(s => s - 1)} className="text-stone-400 hover:text-stone-900 font-bold uppercase tracking-widest text-[10px] transition-colors disabled:opacity-50">Back</button>
                   ) : <div></div>}
                   
                   <button 
                     disabled={isSubmitting}
                     onClick={() => {
                        if (signupStep < 3) setSignupStep(s => s + 1);
                        else {
                          handleFinalSignup();
                        }
                     }}
                     className="bg-stone-900 text-white px-12 py-5 rounded-xl font-bold uppercase tracking-widest text-[10px] hover:bg-stone-800 transition-all shadow-xl disabled:opacity-50 flex items-center gap-3"
                   >
                     {isSubmitting && <div className="w-3 h-3 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>}
                     {signupStep === 3 ? 'Submit Application' : 'Continue'}
                   </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {showStandards && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-stone-900/40 backdrop-blur-sm" onClick={() => setShowStandards(false)}></div>
          <div className="relative w-full max-md bg-white rounded-3xl shadow-2xl p-10 animate-fade-in">
            <div className="flex justify-between items-center mb-6">
              <h4 className="text-xl font-display font-bold text-stone-900 uppercase tracking-tight">Professional Standards</h4>
              <button onClick={() => setShowStandards(false)} className="text-stone-300 hover:text-stone-600 text-3xl font-light leading-none">&times;</button>
            </div>
            <div className="space-y-4 text-sm text-stone-600 font-medium leading-relaxed">
              <p>1. <strong>Workmanship:</strong> All partners must deliver high-quality results consistent with industry standards.</p>
              <p>2. <strong>Reliability:</strong> Punctuality and clear communication with homeowners are essential.</p>
              <p>3. <strong>Integrity:</strong> Fair pricing and honest assessment of work required.</p>
              <p>4. <strong>Safety:</strong> Adherence to all relevant health and safety regulations on site.</p>
              <p>5. <strong>Respect:</strong> Treating client properties and residents with professional courtesy.</p>
            </div>
            <button 
              onClick={() => setShowStandards(false)}
              className="mt-8 w-full bg-stone-900 text-white py-4 rounded-xl font-bold uppercase tracking-widest text-[10px]"
            >
              Close Window
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(40px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(60px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fadeIn 0.4s ease-out forwards;
        }
        .animate-fade-in-up {
          animation: fadeInUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .animate-slide-up {
          animation: slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>
    </div>
  );
};
