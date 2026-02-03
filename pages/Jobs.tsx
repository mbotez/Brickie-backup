
import React, { useState, useEffect } from 'react';
import { User, UserRole, Job, JobStatus, Review, SupportTicket } from '../types';
import { Link, useLocation, useParams, useNavigate } from 'react-router-dom';
import { JobDetail } from './JobDetail';

interface JobsProps {
  currentUser: User | null;
  users: User[];
  jobs: Job[];
  addJob: (job: Job) => void;
  updateJob: (job: Job) => Promise<void>;
  deleteJob: (jobId: string) => void;
  addReview: (jobId: string, review: Review) => void;
  addFinancialRecord: (record: any) => void;
  addSupportTicket: (ticket: SupportTicket) => Promise<void>;
  onSignup: (data: any, role?: UserRole) => Promise<User | null>;
  onLogin: (email: string, password: string) => { user?: User; error?: string };
  viewMode?: 'my-projects' | 'browse';
}

export const Jobs: React.FC<JobsProps> = ({ currentUser, users, jobs, addJob, updateJob, deleteJob, addReview, addFinancialRecord, addSupportTicket, onSignup, onLogin, viewMode = 'my-projects' }) => {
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
  
  const [pendingJob, setPendingJob] = useState<Job | null>(null);

  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [additionalDetails, setAdditionalDetails] = useState('');
  const [selectedPhotos, setSelectedPhotos] = useState<FileList | null>(null);
  const [postcode, setPostcode] = useState(currentUser?.postcode || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [name, setName] = useState(currentUser?.name || '');

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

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
    setAdditionalDetails('');
    setSelectedPhotos(null);
    setGuestAccountNudge(false);
    setShowGuestForm(false);
    setPendingJob(null);
  };

  const resetForm = () => {
    setIsCreating(false);
    setIsSelectingCategory(false);
    setWizardStep(1);
    setActiveCategory('');
    setAnswers({});
    setAdditionalDetails('');
    setSelectedPhotos(null);
    setGuestAccountNudge(false);
    setPendingJob(null);
    navigate('/');
  };

  const handleNextStep1 = () => {
    if (currentUser) {
      handleFinalSubmit();
    } else {
      setWizardStep(2);
    }
  };

  const handleFinalSubmit = (userIdOverride?: string) => {
    const descParts = Object.entries(answers).map(([q, a]) => {
      const val = Array.isArray(a) ? a.join(', ') : (a === true ? 'Yes' : (a === false ? 'No' : a));
      return `${q}: ${val}`;
    });

    if (additionalDetails) {
      descParts.push(`Additional Info: ${additionalDetails}`);
    }

    const photoUrls: string[] = [];
    if (selectedPhotos) {
      for (let i = 0; i < selectedPhotos.length; i++) {
        photoUrls.push(URL.createObjectURL(selectedPhotos[i]));
      }
    }

    const newJob: Job = {
      id: `j${Date.now()}`,
      homeownerId: userIdOverride || currentUser?.id || 'guest',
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
      photoUrls: photoUrls.length > 0 ? photoUrls : undefined
    };
    
    if (userIdOverride || currentUser) {
      addJob(newJob);
      setIsCreating(false);
      navigate('/jobs');
    } else {
      setPendingJob(newJob);
      setWizardStep(3);
      setGuestAccountNudge(true);
    }
  };

  const handleGuestAccountConversion = async () => {
    try {
      const result = await onSignup({
        name,
        email,
        postcode,
        password: 'password123' 
      });
      if (result && pendingJob) {
        addJob({ ...pendingJob, homeownerId: result.id });
        setPendingJob(null);
        setIsCreating(false);
        navigate('/jobs');
      }
    } catch (error: any) {
      console.error("Guest conversion signup error:", error);
      alert(`Signup Failed: ${error.message || "Unknown error during guest account creation."}`);
    }
  };

  const inputClass = "w-full bg-white border border-stone-200 rounded-xl p-5 focus:ring-2 focus:ring-salmon/20 focus:border-salmon outline-none transition-all text-base font-medium shadow-sm";
  const labelClass = "text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1 mb-2 block";

  const renderDiagnosticForm = () => {
    let tradeSpecific = null;

    switch (activeCategory) {
      case 'Painting':
        tradeSpecific = (
          <div className="space-y-8">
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
        break;
      case 'Plastering':
        tradeSpecific = (
          <div className="space-y-8">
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
        break;
      case 'Flooring':
        tradeSpecific = (
          <div className="space-y-8">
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
          </div>
        );
        break;
      case 'Carpentry':
        tradeSpecific = (
          <div className="space-y-8">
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
          </div>
        );
        break;
      default:
        tradeSpecific = <div className="py-10 text-center text-stone-300 font-black uppercase tracking-widest text-[10px]">Capturing diagnostic data...</div>;
        break;
    }

    return (
      <div className="space-y-12 animate-fade-in">
        {tradeSpecific}

        <div className="space-y-10 pt-8 border-t border-stone-100">
           <div className="space-y-3">
             <label className={labelClass}>Any other details you'd like us to know about your project?</label>
             <textarea 
               className={`${inputClass} h-32 resize-none`} 
               placeholder="Describe your project, any quirks, or specific timing requirements..."
               value={additionalDetails}
               onChange={e => setAdditionalDetails(e.target.value)}
             ></textarea>
           </div>

           <div className="space-y-4">
             <label className={labelClass}>Optional: Add photos</label>
             <div className="relative">
                <input 
                  type="file" 
                  multiple 
                  className="hidden" 
                  id="wizard-photo-upload" 
                  onChange={e => setSelectedPhotos(e.target.files)}
                />
                <label 
                  htmlFor="wizard-photo-upload" 
                  className="flex flex-col items-center justify-center gap-3 p-10 bg-white border-2 border-dashed border-stone-100 rounded-[2.5rem] cursor-pointer hover:border-salmon hover:bg-salmon/5 transition-all group"
                >
                  <div className="w-16 h-16 bg-stone-50 rounded-2xl flex items-center justify-center text-3xl group-hover:scale-110 transition-transform">📸</div>
                  <p className="text-sm font-bold text-stone-900">
                    {selectedPhotos && selectedPhotos.length > 0 ? `${selectedPhotos.length} photos selected` : 'Click to select photos'}
                  </p>
                  <p className="text-[10px] font-black text-salmon uppercase tracking-widest text-center px-4">
                    Picture will help get you a faster, more accurate quote
                  </p>
                </label>
             </div>
           </div>
        </div>
      </div>
    );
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
          <button onClick={() => handleFinalSubmit()} disabled={!email || !postcode || !name} className="w-full bg-salmon text-white py-5 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl disabled:opacity-50 mt-4">Post Project</button>
        </div>
      )}
    </div>
  );

  const renderSignInStep = () => (
    <div className="space-y-8 text-center animate-fade-in py-10">
       <h3 className="text-3xl font-display font-bold text-stone-900 uppercase tracking-tighter">Welcome Back</h3>
       <div className="max-w-sm mx-auto space-y-4">
          <input 
            type="email" 
            placeholder="Email" 
            className={inputClass} 
            value={loginEmail}
            onChange={e => setLoginEmail(e.target.value)}
          />
          <input 
            type="password" 
            placeholder="Password" 
            className={inputClass} 
            value={loginPassword}
            onChange={e => setLoginPassword(e.target.value)}
          />
          <button 
            onClick={() => {
              const result = onLogin(loginEmail, loginPassword);
              if (result.user) {
                handleFinalSubmit(result.user.id);
              } else {
                alert(result.error || "Invalid email or password. Please try again.");
              }
            }} 
            className="w-full bg-salmon text-white py-5 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl"
          >
            Sign In & Submit
          </button>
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

  const formatStatus = (status: string) => {
    if (!status) return 'Unknown';
    return status.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
  };

  const isCompleted = (status: JobStatus) => status === JobStatus.COMPLETED || status === JobStatus.PAID;

  const filteredJobs = jobs.filter(j => {
    if (viewMode === 'browse') {
      const isAvailable = j.status === JobStatus.OPEN;
      if (!isAvailable) return false;
      
      if (currentUser?.role === UserRole.TRADESPERSON && !showAllJobs) {
        const categoryMatches = j.category.toLowerCase().trim() === currentUser.tradeType?.toLowerCase().trim();
        const skillMatches = currentUser.skills?.some(s => s.toLowerCase().trim() === j.category.toLowerCase().trim());
        return categoryMatches || skillMatches;
      }
      return true;
    } else {
      // "My Projects" should include homeowner jobs OR pros who are assigned, have quoted, or have messaged.
      const isParticipant = j.homeownerId === currentUser?.id || j.assignedTradespersonId === currentUser?.id;
      const hasQuoteFromMe = j.quotes.some(q => q.tradespersonId === currentUser?.id);
      const hasMessageFromMe = j.messages.some(m => m.senderId === currentUser?.id || m.recipientId === currentUser?.id);
      
      return isParticipant || hasQuoteFromMe || hasMessageFromMe;
    }
  });

  const activeProjects = filteredJobs.filter(j => !isCompleted(j.status));
  const completedProjects = filteredJobs.filter(j => isCompleted(j.status));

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

  const renderJobCard = (job: Job) => (
    <Link to={`/jobs/${job.id}`} key={job.id} className="bg-white rounded-[2.5rem] p-10 border border-stone-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all group">
      <div className="flex justify-between items-start mb-6">
        <div className="space-y-1">
          <span className="text-[9px] font-black text-salmon uppercase tracking-widest">{job.category}</span>
          <h3 className="font-display font-bold text-stone-900 text-xl uppercase tracking-tight group-hover:text-salmon transition-colors">{job.title}</h3>
        </div>
        <span className={`px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest ${isCompleted(job.status) ? 'bg-green-50 text-green-600' : job.status === JobStatus.CONTACTED ? 'bg-amber-50 text-amber-600 border border-amber-100' : 'bg-stone-50 text-stone-400'}`}>
          {formatStatus(job.status)}
        </span>
      </div>
      {job.photoUrls && job.photoUrls.length > 0 && (
        <div className="mb-4 aspect-video rounded-xl overflow-hidden border border-stone-50 bg-stone-50">
          <img src={job.photoUrls[0]} className="w-full h-full object-cover" alt="" />
        </div>
      )}
      <p className="text-stone-500 text-xs italic line-clamp-2">"{job.description}"</p>
      <div className="flex justify-between items-center mt-8 pt-6 border-t border-stone-50">
          <span className="text-[10px] font-black text-stone-300 uppercase tracking-widest">{job.postcode}</span>
          <span className="text-[10px] font-black text-salmon uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">View Project &rarr;</span>
      </div>
    </Link>
  );

  return (
    <div className="max-w-[1400px] mx-auto pb-20 px-4">
      {!selectedJobId && (
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-stone-200 pb-8 mb-12 gap-6">
          <div>
            <h2 className="text-4xl font-display font-bold text-stone-900 tracking-tight uppercase tracking-tighter">
              {viewMode === 'browse' ? 'Marketplace' : 'My Project Board'}
            </h2>
            <p className="text-stone-500 font-medium italic mt-1">
              {viewMode === 'browse' 
                ? (currentUser?.role === UserRole.TRADESPERSON && !showAllJobs ? `Live leads matching your '${currentUser.tradeType}' profile` : 'All live project leads across the UK')
                : `Manage ${activeProjects.length} active and ${completedProjects.length} archived projects.`}
            </p>
          </div>
          <div className="flex items-center gap-4">
            {viewMode === 'browse' && currentUser?.role === UserRole.TRADESPERSON && (
              <button 
                onClick={() => setShowAllJobs(!showAllJobs)}
                className="bg-white text-stone-900 border-2 border-stone-100 px-6 py-3 rounded-xl font-black uppercase tracking-widest text-[10px] hover:border-salmon transition-colors"
              >
                {showAllJobs ? 'Show Match Only' : 'Show All Trades'}
              </button>
            )}
            {currentUser?.role !== UserRole.TRADESPERSON && (
              <button 
                onClick={() => setIsSelectingCategory(true)}
                className="bg-salmon text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl hover:scale-105 transition-transform"
              >
                Post New Job +
              </button>
            )}
          </div>
        </div>
      )}

      {selectedJobId ? (
        <JobDetail 
          currentUser={currentUser} 
          users={users} 
          jobs={jobs} 
          updateJob={updateJob} 
          onDeleteJob={deleteJob} 
          addReview={addReview}
          addFinancialRecord={addFinancialRecord}
          addSupportTicket={addSupportTicket}
        />
      ) : (
        <div className="space-y-16 animate-fade-in">
          {activeProjects.length > 0 && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                {activeProjects.map(job => renderJobCard(job))}
              </div>
            </div>
          )}

          {completedProjects.length > 0 && (
            <div className="space-y-8 pt-12 border-t border-stone-100">
               <h3 className="text-xl font-display font-black text-stone-300 uppercase tracking-[0.2em]">Archived Projects</h3>
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 opacity-60 hover:opacity-100 transition-opacity">
                 {completedProjects.map(job => renderJobCard(job))}
               </div>
            </div>
          )}

          {filteredJobs.length === 0 && (
            <div className="text-center py-40 bg-white rounded-[3rem] border-2 border-dashed border-stone-100">
               <div className="w-20 h-20 bg-stone-50 rounded-full flex items-center justify-center text-4xl mx-auto mb-6">🏜️</div>
               <h3 className="text-xl font-display font-black text-stone-300 uppercase tracking-widest">No Projects Found</h3>
               <p className="text-stone-400 text-sm italic mt-2">Start a new project to see it here.</p>
               {currentUser?.role !== UserRole.TRADESPERSON && (
                 <button onClick={() => setIsSelectingCategory(true)} className="text-salmon font-black uppercase tracking-widest text-[10px] mt-6 hover:underline">Create a brief now &rarr;</button>
               )}
            </div>
          )}
        </div>
      )}

      {isSelectingCategory && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-stone-900/60 backdrop-blur-md" onClick={() => setIsSelectingCategory(false)}></div>
          <div className="relative w-full max-w-4xl bg-white rounded-[3rem] shadow-2xl p-12 animate-slide-up overflow-hidden">
             <div className="flex justify-between items-center mb-12">
                <h3 className="text-3xl font-display font-black text-stone-900 uppercase tracking-tighter text-salmon">Select a category</h3>
                <button onClick={() => setIsSelectingCategory(false)} className="text-stone-300 hover:text-stone-600 text-4xl font-light">&times;</button>
             </div>
             <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
                {['Painting', 'Plastering', 'Kitchen', 'Flooring', 'Tiling', 'Carpentry', 'Plumbing', 'Electrical'].map(cat => (
                  <button 
                    key={cat} 
                    onClick={() => startWizard(cat)}
                    className="flex flex-col items-center justify-center p-8 bg-stone-50 rounded-[2.5rem] border border-transparent hover:border-salmon hover:bg-white transition-all group"
                  >
                    <span className="text-4xl mb-4 group-hover:scale-110 transition-transform">
                      {cat === 'Painting' ? '🎨' : cat === 'Plastering' ? '🧱' : cat === 'Kitchen' ? '🍳' : cat === 'Flooring' ? '🪵' : cat === 'Tiling' ? '🏁' : cat === 'Carpentry' ? '🪚' : cat === 'Plumbing' ? '🔧' : '⚡'}
                    </span>
                    <span className="text-[10px] font-black text-stone-500 uppercase tracking-widest group-hover:text-salmon">{cat}</span>
                  </button>
                ))}
             </div>
          </div>
        </div>
      )}

      {isCreating && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-stone-900/60 backdrop-blur-md" onClick={() => !guestAccountNudge && resetForm()}></div>
          <div className="relative w-full max-w-2xl bg-white rounded-[3rem] shadow-2xl animate-slide-up overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-10 border-b border-stone-100 flex justify-between items-center shrink-0">
               <div>
                  <span className="text-[10px] font-black text-salmon uppercase tracking-[0.3em] mb-1.5 block">Project Briefing</span>
                  <h3 className="text-2xl font-display font-black text-stone-900 uppercase tracking-tight">{activeCategory} Expert Brief</h3>
               </div>
               {!guestAccountNudge && (
                 <button onClick={resetForm} className="text-stone-300 hover:text-stone-600 text-4xl font-light leading-none">&times;</button>
               )}
            </div>

            <div className="flex-1 overflow-y-auto p-10 no-scrollbar">
               {wizardStep === 1 && renderDiagnosticForm()}
               {wizardStep === 2 && renderAuthGate()}
               {wizardStep === 3 && (guestAccountNudge ? renderGuestSignupNudge() : renderSignInStep())}
            </div>

            {wizardStep === 1 && (
              <div className="p-8 border-t border-stone-100 flex justify-between items-center shrink-0 bg-stone-50/50">
                 <button onClick={resetForm} className="text-[10px] font-black text-stone-400 uppercase tracking-widest hover:text-stone-900">Cancel</button>
                 <button 
                  onClick={handleNextStep1}
                  className="bg-stone-900 text-white px-10 py-4 rounded-xl font-black uppercase tracking-widest text-[10px] shadow-xl hover:scale-105 transition-transform"
                 >
                   Continue &rarr;
                 </button>
              </div>
            )}
          </div>
        </div>
      )}

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideUp { from { opacity: 0; transform: translateY(40px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fade-in { animation: fadeIn 0.4s ease-out forwards; }
        .animate-slide-up { animation: slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
      `}</style>
    </div>
  );
};
