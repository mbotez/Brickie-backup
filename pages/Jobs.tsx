
import React, { useState, useEffect } from 'react';
import { User, UserRole, Job, JobStatus } from '../types';
import { Link, useLocation, useParams, useNavigate } from 'react-router-dom';
import { JobDetail } from './JobDetail';

interface JobsProps {
  currentUser: User | null;
  users: User[];
  jobs: Job[];
  addJob: (job: Job) => void;
  updateJob: (job: Job) => void;
  addFinancialRecord: (record: any) => void;
  onSignup: (data: any, role?: UserRole) => Promise<User | null>;
  viewMode?: 'my-projects' | 'browse';
}

export const Jobs: React.FC<JobsProps> = ({ currentUser, users, jobs, addJob, updateJob, addFinancialRecord, onSignup, viewMode = 'my-projects' }) => {
  const { id: selectedJobId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [isCreating, setIsCreating] = useState(false);
  const [isSelectingCategory, setIsSelectingCategory] = useState(false);
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3>(1);
  const [activeCategory, setActiveCategory] = useState<string>('');
  const [showGuestForm, setShowGuestForm] = useState(false);
  const [guestAccountNudge, setGuestAccountNudge] = useState(false);
  const [showAllJobs, setShowAllJobs] = useState(false);
  
  // Wizard Form Data
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [postcode, setPostcode] = useState(currentUser?.postcode || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [name, setName] = useState(currentUser?.name || '');

  useEffect(() => {
    if (location.state && (location.state as any).openWizard) {
      const cat = (location.state as any).initialCategory || '';
      if (cat) startWizard(cat);
      else setIsSelectingCategory(true);
    }
  }, [location]);

  const startWizard = (category: string) => {
    setActiveCategory(category);
    setIsCreating(true);
    setIsSelectingCategory(false);
    setWizardStep(1);
    setAnswers({});
    setGuestAccountNudge(false);
    setShowGuestForm(false);
  };

  const resetForm = () => {
    setIsCreating(false);
    setIsSelectingCategory(false);
    setWizardStep(1);
    setActiveCategory('');
    setAnswers({});
    setGuestAccountNudge(false);
    navigate('/');
  };

  const handleNextStep1 = () => {
    if (currentUser) {
      handleFinalSubmit();
    } else {
      setWizardStep(2);
    }
  };

  const handleFinalSubmit = () => {
    const descParts = Object.entries(answers).map(([q, a]) => {
      const val = Array.isArray(a) ? a.join(', ') : (a === true ? 'Yes' : (a === false ? 'No' : a));
      return `${q}: ${val}`;
    });

    const newJob: Job = {
      id: `j${Date.now()}`,
      homeownerId: currentUser?.id || 'guest',
      title: `${activeCategory} Project`,
      description: descParts.join('. ') || `New ${activeCategory} project.`,
      location: postcode.toUpperCase().startsWith('SW') ? 'London' : 'UK',
      postcode: postcode,
      urgency: 'SOON',
      category: activeCategory,
      status: JobStatus.OPEN,
      postedDate: Date.now(),
      messages: [],
      quotes: [],
      associatedItems: []
    };
    
    addJob(newJob);

    if (!currentUser) {
      if (showGuestForm) {
        setWizardStep(3);
        setGuestAccountNudge(true);
      }
    } else {
      setIsCreating(false);
      navigate('/jobs');
    }
  };

  const handleGuestAccountConversion = async () => {
    await onSignup({
      name,
      email,
      postcode,
      password: 'password123' 
    });
    setIsCreating(false);
    navigate('/jobs');
  };

  const inputClass = "w-full bg-white border border-stone-200 rounded-xl p-5 focus:ring-2 focus:ring-salmon/20 focus:border-salmon outline-none transition-all text-base font-medium shadow-sm";
  const labelClass = "text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1 mb-2 block";

  const renderDiagnosticForm = () => {
    switch (activeCategory) {
      case 'Painting':
        return (
          <div className="space-y-8 animate-fade-in">
            <div className="space-y-4">
              <label className={labelClass}>Where do you need painting?</label>
              <div className="flex gap-4">
                {['Inside', 'Outside', 'Both'].map(opt => (
                  <button key={opt} onClick={() => setAnswers({...answers, "Location": opt})} className={`flex-1 py-4 px-6 rounded-2xl border-2 transition-all font-bold ${answers["Location"] === opt ? 'border-salmon bg-salmon/5 text-salmon' : 'border-stone-100 bg-white text-stone-500'}`}>
                    {opt}
                  </button>
                ))}
              </div>
            </div>
            {(answers["Location"] === 'Inside' || answers["Location"] === 'Both') && (
              <div className="space-y-6 animate-slide-up">
                <div className="space-y-2">
                  <label className={labelClass}>How many rooms inside?</label>
                  <select className={inputClass} onChange={e => setAnswers({...answers, "Room Count": e.target.value})}>
                    <option value="">Select option</option>
                    <option>Only small patch</option>
                    <option>1</option>
                    <option>2</option>
                    <option>3</option>
                    <option>4+</option>
                  </select>
                </div>
                <label className="flex items-center gap-3 cursor-pointer p-5 bg-white border border-stone-100 rounded-2xl shadow-sm">
                  <input type="checkbox" className="w-6 h-6 accent-salmon rounded" onChange={e => setAnswers({...answers, "Ceilings": e.target.checked})} />
                  <span className="font-bold text-stone-700">Ceilings too?</span>
                </label>
                <div className="space-y-2">
                  <label className={labelClass}>What kind of paint?</label>
                  <select className={inputClass} onChange={e => setAnswers({...answers, "Paint Type": e.target.value})}>
                    <option value="">Select quality</option>
                    <option>white basic</option>
                    <option>white premium</option>
                    <option>color basic</option>
                    <option>color premium</option>
                  </select>
                </div>
              </div>
            )}
          </div>
        );
      case 'Plastering':
        return (
          <div className="space-y-8 animate-fade-in">
            <div className="space-y-4">
              <label className={labelClass}>Where do you need plastering?</label>
              <div className="flex gap-4">
                {['Inside', 'Outside', 'Both'].map(opt => (
                  <button key={opt} onClick={() => setAnswers({...answers, "Location": opt})} className={`flex-1 py-4 px-6 rounded-2xl border-2 transition-all font-bold ${answers["Location"] === opt ? 'border-salmon bg-salmon/5 text-salmon' : 'border-stone-100 bg-white text-stone-500'}`}>
                    {opt}
                  </button>
                ))}
              </div>
            </div>
            {(answers["Location"] === 'Inside' || answers["Location"] === 'Both') && (
              <div className="space-y-6 animate-slide-up">
                <div className="space-y-2">
                  <label className={labelClass}>How many rooms inside?</label>
                  <select className={inputClass} onChange={e => setAnswers({...answers, "Room Count": e.target.value})}>
                    <option value="">Select option</option>
                    <option>1</option>
                    <option>2</option>
                    <option>3</option>
                    <option>4+</option>
                  </select>
                </div>
                <label className="flex items-center gap-3 cursor-pointer p-5 bg-white border border-stone-100 rounded-2xl shadow-sm">
                  <input type="checkbox" className="w-6 h-6 accent-salmon rounded" onChange={e => setAnswers({...answers, "Ceilings": e.target.checked})} />
                  <span className="font-bold text-stone-700">Ceilings too?</span>
                </label>
                <div className="space-y-3">
                   <label className={labelClass}>Do you need extra services?</label>
                   <div className="grid grid-cols-2 gap-3">
                     {['coving', 'plasterboarding'].map(svc => (
                       <label key={svc} className="flex items-center gap-3 p-4 bg-white border border-stone-100 rounded-2xl cursor-pointer">
                         <input type="checkbox" className="w-5 h-5 accent-salmon" onChange={e => {
                           const current = answers["Extra Services"] || [];
                           setAnswers({...answers, "Extra Services": e.target.checked ? [...current, svc] : current.filter((s: string) => s !== svc)});
                         }} />
                         <span className="font-bold text-stone-700 capitalize">{svc}</span>
                       </label>
                     ))}
                   </div>
                </div>
              </div>
            )}
          </div>
        );
      case 'Flooring':
        return (
          <div className="space-y-8 animate-fade-in">
             <div className="space-y-2">
              <label className={labelClass}>How many rooms to re-floor?</label>
              <select className={inputClass} onChange={e => setAnswers({...answers, "Room Count": e.target.value})}>
                <option value="">Select option</option>
                <option>1</option>
                <option>2</option>
                <option>3</option>
                <option>4+</option>
              </select>
            </div>
            <div className="space-y-4">
               <label className={labelClass}>What kind of flooring are you interested in?</label>
               <div className="grid grid-cols-2 gap-3">
                  {['Wooden flooring', 'Laminate', 'Skirting', 'Vinyl or vinyl tiles', 'Loft floor boarding', 'Floor sanding', 'Other/I\'m not sure'].map(f => (
                    <label key={f} className="flex items-center gap-3 p-4 bg-white border border-stone-100 rounded-2xl cursor-pointer">
                      <input type="checkbox" className="w-5 h-5 accent-salmon" onChange={e => {
                        const current = answers["Floor Types"] || [];
                        setAnswers({...answers, "Floor Types": e.target.checked ? [...current, f] : current.filter((t: string) => t !== f)});
                      }} />
                      <span className="text-xs font-bold text-stone-700">{f}</span>
                    </label>
                  ))}
               </div>
            </div>
            <div className="space-y-2">
               <label className={labelClass}>Give us a few more details:</label>
               <textarea 
                  className={`${inputClass} h-32 resize-none`} 
                  placeholder="I'd like to remove the living room carpet and replace it with houndstooth parquet"
                  onChange={e => setAnswers({...answers, "Details": e.target.value})}
               ></textarea>
            </div>
          </div>
        );
      case 'Carpentry':
        return (
          <div className="space-y-8 animate-fade-in">
            <div className="space-y-4">
               <label className={labelClass}>What do you need help with?</label>
               <div className="grid grid-cols-1 gap-3">
                  {['Windows & doors', 'Furniture, cupboards & shelves', 'Flooring & skirting', 'Staircases', 'Fencing & gates', 'Other/I\'m not sure'].map(c => (
                    <label key={c} className="flex items-center gap-3 p-4 bg-white border border-stone-100 rounded-2xl cursor-pointer">
                      <input type="checkbox" className="w-5 h-5 accent-salmon" onChange={e => {
                        const current = answers["Carpentry Services"] || [];
                        setAnswers({...answers, "Carpentry Services": e.target.checked ? [...current, c] : current.filter((t: string) => t !== c)});
                      }} />
                      <span className="font-bold text-stone-700">{c}</span>
                    </label>
                  ))}
               </div>
            </div>
            <div className="space-y-2">
               <label className={labelClass}>Give us a few more details:</label>
               <textarea 
                  className={`${inputClass} h-32 resize-none`} 
                  placeholder="I would like to mount two cabinets in the kitchen and replace the bathroom window"
                  onChange={e => setAnswers({...answers, "Details": e.target.value})}
               ></textarea>
            </div>
          </div>
        );
      default:
        return <div className="py-20 text-center text-stone-300 font-black uppercase tracking-widest">Trade wizard under development.</div>;
    }
  };

  const renderAuthGate = () => (
    <div className="space-y-8 text-center animate-fade-in py-6">
      <div className="space-y-4">
        <h4 className="text-3xl font-display font-bold text-stone-900 uppercase tracking-tighter">Secure Your Quotes</h4>
        <p className="text-stone-500 font-medium italic">Sign in to track your project or post as a guest.</p>
      </div>
      <div className="flex flex-col gap-4 max-w-sm mx-auto">
        <button onClick={() => setWizardStep(3)} className="w-full bg-stone-900 text-white py-5 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl">Log in to submit job</button>
        <button onClick={() => setShowGuestForm(true)} className="w-full bg-white text-stone-900 border-2 border-stone-100 py-5 rounded-2xl font-black uppercase tracking-widest text-xs hover:border-salmon transition-colors">Continue as guest</button>
      </div>
      {showGuestForm && (
        <div className="pt-10 space-y-4 text-left border-t border-stone-100 animate-slide-up">
          <input type="text" placeholder="Full Name" className={inputClass} value={name} onChange={e => setName(e.target.value)} />
          <input type="email" placeholder="Email Address" className={inputClass} value={email} onChange={e => setEmail(e.target.value)} />
          <input type="text" placeholder="Postcode" className={inputClass} value={postcode} onChange={e => setPostcode(e.target.value)} />
          <button onClick={handleFinalSubmit} disabled={!email || !postcode || !name} className="w-full bg-salmon text-white py-5 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl disabled:opacity-50 mt-4">Post Project</button>
        </div>
      )}
    </div>
  );

  const renderSignInStep = () => (
    <div className="space-y-8 text-center animate-fade-in py-10">
       <h3 className="text-3xl font-display font-bold text-stone-900 uppercase tracking-tighter">Welcome Back</h3>
       <div className="max-w-sm mx-auto space-y-4">
          <input type="email" placeholder="Email" className={inputClass} defaultValue="sarah@example.com" />
          <input type="password" placeholder="Password" className={inputClass} defaultValue="••••••••" />
          <button onClick={() => { handleFinalSubmit(); }} className="w-full bg-salmon text-white py-5 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl">Sign In & Submit</button>
       </div>
    </div>
  );

  const renderGuestSignupNudge = () => (
    <div className="space-y-8 text-center py-10 animate-fade-in">
       <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-4xl mx-auto mb-6">✓</div>
       <div className="space-y-2">
         <h3 className="text-3xl font-display font-bold text-stone-900">Project Received!</h3>
         <p className="text-stone-500 font-medium italic">Confirmation sent to <strong>{email}</strong>.</p>
       </div>
       <div className="bg-white p-12 rounded-[3.5rem] border border-stone-100 shadow-brickie space-y-6 max-w-md mx-auto">
          <h4 className="text-xl font-display font-bold text-stone-900 tracking-tight">Track Your Project</h4>
          <p className="text-sm text-stone-500 leading-relaxed font-medium italic">Create a free account to track your project in real-time. We'll use the info you just provided to sign you in.</p>
          <button onClick={handleGuestAccountConversion} className="w-full bg-salmon text-white py-5 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl">Yes, Create Account</button>
          <button onClick={resetForm} className="text-stone-300 hover:text-stone-900 text-[10px] font-black uppercase tracking-widest block mx-auto transition-colors">Maybe Later</button>
       </div>
    </div>
  );

  const filteredJobs = jobs.filter(j => {
    if (viewMode === 'browse') {
      const isAvailable = j.status === JobStatus.OPEN;
      if (!isAvailable) return false;
      
      // If tradesperson and "showAll" is NOT selected, filter by expertise
      if (currentUser?.role === UserRole.TRADESPERSON && !showAllJobs) {
        const categoryMatches = j.category.toLowerCase().trim() === currentUser.tradeType?.toLowerCase().trim();
        const skillMatches = currentUser.skills?.some(s => s.toLowerCase().trim() === j.category.toLowerCase().trim());
        return categoryMatches || skillMatches;
      }
      return true;
    } else {
      // My projects view: either I posted it or I am the assigned professional
      return j.homeownerId === currentUser?.id || j.assignedTradespersonId === currentUser?.id;
    }
  });

  if (!currentUser && viewMode === 'my-projects' && !isCreating && !selectedJobId) {
    return (
      <div className="max-w-4xl mx-auto text-center py-40 animate-fade-in">
        <h2 className="text-5xl font-display font-black text-stone-900 uppercase tracking-tighter mb-8">My Project Board</h2>
        <p className="text-xl text-stone-500 mb-12 font-medium italic">Log in to view your projects and manage active quotes.</p>
        <button 
          onClick={() => navigate('/', { state: { triggerLogin: true } })} 
          className="bg-salmon text-white px-12 py-5 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl hover:scale-105 transition-transform"
        >
          Log in to see your projects
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-[1400px] mx-auto pb-20 px-4">
      {!selectedJobId && (
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-stone-200 pb-8 mb-12 gap-6">
          <div>
            <h2 className="text-4xl font-display font-bold text-stone-900 tracking-tight">{viewMode === 'browse' ? 'Live Marketplace' : 'My Project Board'}</h2>
            {viewMode === 'browse' && currentUser?.role === UserRole.TRADESPERSON && (
              <p className="text-xs text-stone-400 font-bold uppercase tracking-widest mt-2">
                {showAllJobs ? 'Showing all leads' : `Filtered for your skills: ${currentUser.skills?.join(', ')}`}
              </p>
            )}
          </div>
          <div className="flex items-center gap-6">
            {viewMode === 'browse' && currentUser?.role === UserRole.TRADESPERSON && (
              <label className="flex items-center gap-2 cursor-pointer group">
                <input 
                  type="checkbox" 
                  checked={showAllJobs} 
                  onChange={(e) => setShowAllJobs(e.target.checked)}
                  className="w-4 h-4 rounded border-stone-300 text-salmon focus:ring-salmon"
                />
                <span className="text-[10px] font-black text-stone-500 uppercase tracking-widest group-hover:text-stone-900">Show all jobs</span>
              </label>
            )}
            {currentUser?.role !== UserRole.TRADESPERSON && <button onClick={() => setIsSelectingCategory(true)} className="btn-salmon text-sm">Post New Job</button>}
          </div>
        </div>
      )}

      {selectedJobId ? <JobDetail currentUser={currentUser} users={users} jobs={jobs} updateJob={updateJob} addFinancialRecord={addFinancialRecord} /> : (
        <>
          {filteredJobs.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
               {filteredJobs.map(job => (
                 <Link to={`/jobs/${job.id}`} key={job.id} className="bg-white rounded-[2.5rem] p-10 border border-stone-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all group">
                    <div className="flex justify-between items-start mb-6">
                      <div className="space-y-1">
                        <span className="text-[9px] font-black text-salmon uppercase tracking-widest">{job.category}</span>
                        <h3 className="font-display font-bold text-stone-900 text-xl uppercase tracking-tight group-hover:text-salmon transition-colors">{job.title}</h3>
                      </div>
                      <span className="bg-stone-50 text-stone-400 px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest">{job.status}</span>
                    </div>
                    <p className="text-stone-500 text-xs italic line-clamp-2">"{job.description}"</p>
                    <div className="flex justify-between items-center mt-8 pt-6 border-t border-stone-50">
                       <span className="text-[10px] font-black text-stone-300 uppercase tracking-widest">{job.postcode}</span>
                       <span className="text-[10px] font-black text-salmon uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">View Project &rarr;</span>
                    </div>
                 </Link>
               ))}
            </div>
          ) : (
            <div className="py-40 text-center bg-white rounded-[3rem] border border-stone-100 border-dashed">
              <p className="text-xl text-stone-300 font-display font-black uppercase tracking-tighter mb-4">No jobs match the current criteria</p>
              {viewMode === 'browse' && currentUser?.role === UserRole.TRADESPERSON && !showAllJobs && (
                <button onClick={() => setShowAllJobs(true)} className="text-xs font-black text-salmon uppercase tracking-widest hover:underline">See all marketplace leads</button>
              )}
            </div>
          )}
        </>
      )}

      {isSelectingCategory && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-stone-900/60 backdrop-blur-md" onClick={resetForm}></div>
          <div className="relative bg-white rounded-[3rem] w-full max-w-4xl p-12 shadow-2xl animate-slide-up">
            <h3 className="text-4xl font-display font-bold text-stone-900 uppercase tracking-tighter mb-10">Select a Trade</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
              {['Painting', 'Plastering', 'Kitchen', 'Flooring', 'Tiling', 'Carpentry'].map(cat => (
                <button key={cat} onClick={() => startWizard(cat)} className="p-10 rounded-[2rem] border border-stone-50 bg-stone-50 hover:bg-white hover:border-salmon transition-all text-xs font-black uppercase tracking-widest text-stone-500 hover:text-salmon flex items-center justify-center gap-4">
                   {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {isCreating && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-stone-900/60 backdrop-blur-md" onClick={resetForm}></div>
          <div className="relative bg-cream-50 rounded-[3.5rem] w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh] animate-slide-up">
             <div className="bg-white p-10 border-b border-stone-100 flex justify-between items-center">
                <h3 className="text-2xl font-display font-bold text-stone-900 uppercase tracking-tighter">{activeCategory} Wizard</h3>
                <button onClick={resetForm} className="text-stone-300 hover:text-stone-900 text-4xl">&times;</button>
             </div>
             <div className="flex-1 overflow-y-auto p-10">
                {wizardStep === 1 && renderDiagnosticForm()}
                {wizardStep === 2 && renderAuthGate()}
                {wizardStep === 3 && (guestAccountNudge ? renderGuestSignupNudge() : renderSignInStep())}
             </div>
             {wizardStep < 2 && (
               <div className="bg-white p-10 border-t border-stone-100 flex justify-between">
                  <div />
                  <button onClick={handleNextStep1} className="bg-salmon text-white px-12 py-5 rounded-2xl font-black uppercase tracking-widest text-xs ml-auto shadow-lg hover:bg-salmon-600 transition-colors">Continue</button>
               </div>
             )}
          </div>
        </div>
      )}
    </div>
  );
};
