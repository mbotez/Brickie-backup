import React, { useState, useEffect, useMemo } from 'react';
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
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [wizardStep, setWizardStep] = useState<1 | 1.5 | 2 | 3 | 4>(1); 
  const [conversionStep, setConversionStep] = useState<1 | 2>(1);
  const [activeCategory, setActiveCategory] = useState<string>('');
  const [showGuestForm, setShowGuestForm] = useState(false);
  const [isLoginModeInWizard, setIsLoginModeInWizard] = useState(false);
  const [guestAccountNudge, setGuestAccountNudge] = useState(false);
  const [pendingJob, setPendingJob] = useState<Job | null>(null);

  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [additionalDetails, setAdditionalDetails] = useState('');
  const [selectedPhotos, setSelectedPhotos] = useState<FileList | null>(null);
  const [postcode, setPostcode] = useState(currentUser?.postcode || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [urgency, setUrgency] = useState<'URGENT' | 'SOON' | 'LATER'>('SOON');

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [wizardLoginError, setWizardLoginError] = useState<string | null>(null);

  const isTradesperson = currentUser?.role === UserRole.TRADESPERSON;
  const isUnverifiedTradesperson = isTradesperson && !currentUser?.isVerified;

  const browseJobs = useMemo(() => {
    return jobs.filter(j => !j.assignedTradespersonId && (j.status === JobStatus.OPEN || j.status === JobStatus.QUOTED));
  }, [jobs]);

  const { newBrowseJobs, contactedBrowseJobs } = useMemo(() => {
    if (!currentUser || currentUser.role !== UserRole.TRADESPERSON) {
      return { newBrowseJobs: browseJobs, contactedBrowseJobs: [] };
    }
    
    const contacted = browseJobs.filter(j => 
      j.quotes.some(q => q.tradespersonId === currentUser.id) ||
      j.messages.some(m => m.senderId === currentUser.id || m.recipientId === currentUser.id)
    );
    
    const newJobs = browseJobs.filter(j => 
      !j.quotes.some(q => q.tradespersonId === currentUser.id) &&
      !j.messages.some(m => m.senderId === currentUser.id || m.recipientId === currentUser.id)
    );

    return { newBrowseJobs: newJobs, contactedBrowseJobs: contacted };
  }, [browseJobs, currentUser]);

  const personalJobs = useMemo(() => {
    if (!currentUser) return [];
    if (isTradesperson) {
      return jobs.filter(j => j.assignedTradespersonId === currentUser.id || j.quotes.some(q => q.tradespersonId === currentUser.id));
    }
    return jobs.filter(j => j.homeownerId === currentUser.id);
  }, [jobs, currentUser, isTradesperson]);

  const inProgressJobs = useMemo(() => {
    return personalJobs.filter(j => j.assignedTradespersonId === currentUser?.id && j.status === JobStatus.IN_PROGRESS);
  }, [personalJobs, currentUser]);

  const quotedJobs = useMemo(() => {
    return personalJobs.filter(j => 
      j.quotes.some(q => q.tradespersonId === currentUser?.id && q.status === 'PENDING') && 
      j.status !== JobStatus.IN_PROGRESS &&
      j.assignedTradespersonId !== currentUser?.id
    );
  }, [personalJobs, currentUser]);

  const completedJobs = useMemo(() => {
    return personalJobs.filter(j => 
      (j.assignedTradespersonId === currentUser?.id || j.homeownerId === currentUser?.id) && 
      (j.status === JobStatus.COMPLETED || j.status === JobStatus.PAID)
    );
  }, [personalJobs, currentUser]);

  const { ongoingHomeownerJobs, completedHomeownerJobs } = useMemo(() => {
    const ongoing = personalJobs.filter(j => j.status !== JobStatus.COMPLETED && j.status !== JobStatus.PAID);
    const completed = personalJobs.filter(j => j.status === JobStatus.COMPLETED || j.status === JobStatus.PAID);
    return { ongoingHomeownerJobs: ongoing, completedHomeownerJobs: completed };
  }, [personalJobs]);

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
    setUrgency('SOON');
    setGuestAccountNudge(false);
    setShowGuestForm(false);
    setIsLoginModeInWizard(false);
    setPendingJob(null);
    setConversionStep(1);
    setFirstName('');
    setLastName('');
    setPassword('');
    setConfirmPassword('');
    setLoginEmail('');
    setLoginPassword('');
    setWizardLoginError(null);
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
    setWizardLoginError(null);
    navigate('/jobs');
  };

  const handleNextStep1 = () => {
    if (activeCategory === 'Painting') {
      setWizardStep(1.5);
    } else {
      setWizardStep(2);
    }
  };
  
  const handleNextStep2 = () => currentUser ? handleFinalSubmit() : setWizardStep(3);

  const handleWizardLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setWizardLoginError(null);
    const result = onLogin(loginEmail, loginPassword);
    if (result.user) {
      handleFinalSubmit(result.user.id);
    } else {
      setWizardLoginError('Either e-mail or password incorrect');
    }
  };

  const handleSignupAndPost = async () => {
    if (!password || password !== confirmPassword) {
      alert("Please ensure passwords match and are provided.");
      return;
    }
    
    setIsSubmitting(true);
    try {
      const result = await onSignup({ 
        name: `${firstName} ${lastName}`.trim(), 
        email, 
        postcode, 
        password 
      }, UserRole.HOMEOWNER);
      
      if (result) {
        // Now call handleFinalSubmit with the new user's ID
        await handleFinalSubmit(result.id);
      }
    } catch (error: any) {
      alert(`Signup Failed: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFinalSubmit = async (userIdOverride?: string) => {
    const descParts = Object.entries(answers).map(([q, a]) => {
      const val = Array.isArray(a) ? a.join(", ") : (a === true ? "Yes" : (a === false ? "No" : a));
      return `${q}: ${val}`;
    });
    if (additionalDetails) descParts.push(`Additional Info: ${additionalDetails}`);

    const photoUrls: string[] = [];
    if (selectedPhotos) {
      for (let i = 0; i < selectedPhotos.length; i++) {
        photoUrls.push(URL.createObjectURL(selectedPhotos[i]));
      }
    }

    const jobID = `j${Date.now()}`;
    const jobPayload: Job = {
      id: jobID,
      homeownerId: userIdOverride || currentUser?.id || '', 
      title: `${activeCategory} Project`,
      description: descParts.join(". ") || `New ${activeCategory} project.`,
      location: postcode.toUpperCase().startsWith('SW') ? 'London' : 'UK',
      postcode: postcode,
      phoneNumber: currentUser?.phoneNumber,
      urgency: urgency,
      category: activeCategory,
      status: JobStatus.OPEN,
      postedDate: Date.now(),
      messages: [],
      quotes: [],
      photoUrls: photoUrls.length > 0 ? photoUrls : undefined,
      paintProc: answers["Paint Procurement"],
      paintType: answers["Paint Type"],
      diagnosticData: answers,
      guestName: !currentUser && !userIdOverride ? `${firstName} ${lastName}`.trim() : undefined,
      guestEmail: !currentUser && !userIdOverride ? email : undefined,
      isPublic: false
    };
    
    // If not already in a submitting state (like from handleSignupAndPost)
    if (!isSubmitting) setIsSubmitting(true);
    
    try {
      await addJob(jobPayload);
      setPendingJob(jobPayload);
      setWizardStep(4);
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass = "w-full bg-white border border-stone-200 rounded-xl p-5 focus:ring-2 focus:ring-salmon/20 focus:border-salmon outline-none transition-all text-base font-medium shadow-sm";
  const labelClass = "text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1 mb-2 block";

  const getClientName = (job: Job) => users.find(u => u.id === job.homeownerId)?.name || job.guestName || "Private Client";

  const renderJobCardDetails = (job: Job) => {
    const isBrowseMode = viewMode === 'browse';
    const isHomeownerBoard = !isTradesperson && viewMode === 'my-projects';
    const displayPostcode = job.postcode.split(' ')[0];

    return (
      <div className="mt-4 space-y-2 pt-4 border-t border-stone-50">
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          <p className="text-[10px] font-black text-stone-400 uppercase tracking-widest">
            Posted: <span className="text-stone-900">{new Date(job.postedDate).toLocaleDateString('en-GB')}</span>
          </p>
          {!isBrowseMode && !isHomeownerBoard && (
            <p className="text-[10px] font-black text-stone-400 uppercase tracking-widest">
              Client: <span className="text-stone-900">{getClientName(job)}</span>
            </p>
          )}
          {!isHomeownerBoard && (
            <p className="text-[10px] font-black text-stone-400 uppercase tracking-widest">
              Postcode: <span className="text-salmon">{displayPostcode}</span>
            </p>
          )}
        </div>
      </div>
    );
  };

  const categories = [
    { name: 'Painting', icon: '🎨' },
    { name: 'Plastering', icon: '🧱' },
    { name: 'Kitchen', icon: '🍳' },
    { name: 'Flooring', icon: '🪵' },
    { name: 'Tiling', icon: '🏁' },
    { name: 'Carpentry', icon: '🪚' },
    { name: 'Plumbing', icon: '🔧' },
    { name: 'Electrical', icon: '⚡' },
    { name: 'Landscaping', icon: '🌳' },
    { name: 'Builder', icon: '🏗️' }
  ];

  const handlePaintingLocationToggle = (loc: string) => {
    const current = answers["Painting Location"] || [];
    const updated = current.includes(loc) ? current.filter((l: string) => l !== loc) : [...current, loc];
    setAnswers({ ...answers, "Painting Location": updated });
  };

  // Restrict access to Browse Jobs for unverified tradespeople
  if (viewMode === 'browse' && isUnverifiedTradesperson && !selectedJobId) {
    return (
      <div className="max-w-4xl mx-auto py-20 px-4 animate-fade-in">
        <div className="bg-white p-12 md:p-20 rounded-[3.5rem] border border-stone-200 shadow-brickie text-center">
          <div className="w-24 h-24 bg-amber-50 text-amber-500 rounded-full flex items-center justify-center text-4xl mx-auto mb-8 shadow-sm">⏳</div>
          <h2 className="text-3xl font-display font-black text-stone-900 uppercase tracking-tighter mb-4">Verification Pending</h2>
          <p className="text-stone-500 font-medium italic text-lg leading-relaxed max-w-md mx-auto">
            Your profile is pending verification. You will be able to see the jobs after it's been completed.
          </p>
          <div className="mt-12 pt-10 border-t border-stone-50">
             <Link to="/settings" className="text-[10px] font-black text-salmon uppercase tracking-widest hover:underline">Complete your account settings &rarr;</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1400px] mx-auto pb-20 px-4">
      {!selectedJobId && (
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-stone-200 pb-8 mb-12 gap-6">
          <h2 className="text-4xl font-display font-bold text-stone-900 tracking-tight uppercase tracking-tighter">
            {viewMode === 'browse' ? 'Marketplace' : (isTradesperson ? 'My jobs' : 'My Project Board')}
          </h2>
          {!isTradesperson && (
            <button onClick={() => setIsSelectingCategory(true)} className="bg-salmon text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl hover:scale-105 transition-transform">Post New Job +</button>
          )}
        </div>
      )}

      {selectedJobId ? (
        <JobDetail currentUser={currentUser} users={users} jobs={jobs} updateJob={updateJob} onDeleteJob={deleteJob} addReview={addReview} addFinancialRecord={addFinancialRecord} addSupportTicket={addSupportTicket} />
      ) : (
        <div className="space-y-12">
          {viewMode === 'browse' ? (
            <div className="space-y-16">
              <div className="space-y-8">
                <h3 className="text-[10px] font-black text-stone-400 uppercase tracking-[0.3em] border-b border-stone-100 pb-2">New Projects</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                  {newBrowseJobs.map(job => (
                    <Link to={`/jobs/${job.id}`} key={job.id} className="bg-white rounded-[2.5rem] p-10 border border-stone-100 shadow-sm hover:shadow-xl transition-all">
                      <h3 className="font-display font-bold text-stone-900 text-xl uppercase tracking-tight">{job.title}</h3>
                      <p className="text-stone-500 text-xs italic line-clamp-2 mt-4">{job.description}</p>
                      {renderJobCardDetails(job)}
                    </Link>
                  ))}
                  {newBrowseJobs.length === 0 && (
                    <div className="col-span-full py-20 text-center opacity-40">
                       <p className="text-sm font-black uppercase tracking-widest text-stone-300">No new jobs available right now</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-8">
                <h3 className="text-[10px] font-black text-stone-400 uppercase tracking-[0.3em] border-b border-stone-100 pb-2">Contacted</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                  {contactedBrowseJobs.map(job => (
                    <Link to={`/jobs/${job.id}`} key={job.id} className="bg-white rounded-[2.5rem] p-10 border border-stone-100 shadow-sm hover:shadow-xl transition-all">
                      <div className="flex justify-between items-start mb-4">
                         <span className="text-[8px] font-black bg-stone-100 text-stone-400 px-3 py-1 rounded-full uppercase tracking-widest">Active Discussion</span>
                      </div>
                      <h3 className="font-display font-bold text-stone-900 text-xl uppercase tracking-tight">{job.title}</h3>
                      <p className="text-stone-500 text-xs italic line-clamp-2 mt-4">{job.description}</p>
                      {renderJobCardDetails(job)}
                    </Link>
                  ))}
                  {contactedBrowseJobs.length === 0 && (
                    <div className="col-span-full py-20 text-center opacity-40">
                       <p className="text-sm font-black uppercase tracking-widest text-stone-300">No contacted jobs yet</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : isTradesperson ? (
            <div className="space-y-16">
              <div className="space-y-8">
                <h3 className="text-[10px] font-black text-stone-400 uppercase tracking-[0.3em] border-b border-stone-100 pb-2">In progress</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                  {inProgressJobs.map(job => (
                    <Link to={`/jobs/${job.id}`} key={job.id} className="bg-white rounded-[2.5rem] p-10 border-2 border-salmon shadow-sm hover:shadow-xl transition-all">
                      <div className="flex justify-between items-start mb-4">
                         <span className="text-[8px] font-black bg-salmon text-white px-3 py-1 rounded-full uppercase tracking-widest">Active Project</span>
                      </div>
                      <h3 className="font-display font-bold text-stone-900 text-xl uppercase tracking-tight">{job.title}</h3>
                      <p className="text-stone-500 text-xs italic line-clamp-2 mt-4">{job.description}</p>
                      {renderJobCardDetails(job)}
                    </Link>
                  ))}
                  {inProgressJobs.length === 0 && (
                    <p className="col-span-full py-8 text-center text-stone-300 font-bold uppercase tracking-widest text-[9px] italic border-2 border-dashed border-stone-50 rounded-3xl">No projects in progress</p>
                  )}
                </div>
              </div>

              <div className="space-y-8">
                <h3 className="text-[10px] font-black text-stone-400 uppercase tracking-[0.3em] border-b border-stone-100 pb-2">Quoted</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                  {quotedJobs.map(job => (
                    <Link to={`/jobs/${job.id}`} key={job.id} className="bg-white rounded-[2.5rem] p-10 border border-stone-100 shadow-sm hover:shadow-xl transition-all">
                      <div className="flex justify-between items-start mb-4">
                         <span className="text-[8px] font-black bg-stone-100 text-stone-400 px-3 py-1 rounded-full uppercase tracking-widest">Waiting for feedback</span>
                      </div>
                      <h3 className="font-display font-bold text-stone-900 text-xl uppercase tracking-tight">{job.title}</h3>
                      <p className="text-stone-500 text-xs italic line-clamp-2 mt-4">{job.description}</p>
                      {renderJobCardDetails(job)}
                    </Link>
                  ))}
                  {quotedJobs.length === 0 && (
                    <p className="col-span-full py-8 text-center text-stone-300 font-bold uppercase tracking-widest text-[9px] italic border-2 border-dashed border-stone-50 rounded-3xl">No active quotes</p>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-16">
              <div className="space-y-8">
                <h3 className="text-[10px] font-black text-stone-400 uppercase tracking-[0.3em] border-b border-stone-100 pb-2">Ongoing Projects</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                  {ongoingHomeownerJobs.map(job => (
                    <Link to={`/jobs/${job.id}`} key={job.id} className="bg-white rounded-[2.5rem] p-10 border border-stone-100 shadow-sm hover:shadow-xl transition-all">
                      <h3 className="font-display font-bold text-stone-900 text-xl uppercase tracking-tight">{job.title}</h3>
                      <p className="text-stone-50 text-xs italic line-clamp-2 mt-4">{job.description}</p>
                      {renderJobCardDetails(job)}
                    </Link>
                  ))}
                  {ongoingHomeownerJobs.length === 0 && (
                    <div className="col-span-full py-20 text-center opacity-40">
                       <p className="text-sm font-black uppercase tracking-widest text-stone-300">No ongoing projects</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-8">
                <h3 className="text-[10px] font-black text-stone-400 uppercase tracking-[0.3em] border-b border-stone-100 pb-2">Completed Projects</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 opacity-70">
                  {completedHomeownerJobs.map(job => (
                    <Link key={job.id} to={`/jobs/${job.id}`} className="bg-stone-50 rounded-[2.5rem] p-10 border border-stone-100 shadow-sm hover:opacity-100 transition-all">
                      <h3 className="font-display font-bold text-stone-900 text-xl uppercase tracking-tight">{job.title}</h3>
                      <p className="text-stone-50 text-xs italic line-clamp-2 mt-4">{job.description}</p>
                      {renderJobCardDetails(job)}
                    </Link>
                  ))}
                  {completedHomeownerJobs.length === 0 && (
                    <div className="col-span-full py-20 text-center opacity-40">
                       <p className="text-sm font-black uppercase tracking-widest text-stone-300">No completed projects yet</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Category Selection Modal */}
      {isSelectingCategory && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-stone-900/60 backdrop-blur-md" onClick={() => setIsSelectingCategory(false)}></div>
          <div className="relative w-full max-w-4xl bg-white rounded-[3rem] shadow-2xl p-10 md:p-16 animate-slide-up overflow-y-auto max-h-[90vh] no-scrollbar">
            <div className="flex justify-between items-center mb-10">
              <h2 className="text-3xl font-display font-black text-stone-900 uppercase tracking-tighter">Choose a service</h2>
              <button onClick={() => setIsSelectingCategory(false)} className="text-stone-300 hover:text-stone-900 text-4xl leading-none font-light">&times;</button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-6">
              {categories.map(cat => (
                <button 
                  key={cat.name}
                  onClick={() => startWizard(cat.name)}
                  className="flex flex-col items-center justify-center p-8 rounded-[2rem] border border-stone-100 hover:border-salmon hover:bg-salmon/5 transition-all group"
                >
                  <span className="text-4xl mb-4 group-hover:scale-110 transition-transform">{cat.icon}</span>
                  <span className="text-[10px] font-black uppercase tracking-widest text-stone-500 group-hover:text-salmon">{cat.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Wizard Modal */}
      {isCreating && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-stone-900/60 backdrop-blur-md" onClick={() => !isSubmitting && resetForm()}></div>
          <div className="relative w-full max-w-2xl bg-white rounded-[3rem] shadow-2xl overflow-hidden animate-slide-up">
            <div className="p-10 md:p-14 max-h-[90vh] overflow-y-auto no-scrollbar">
              <div className="flex justify-between items-center mb-10">
                <div>
                  <span className="text-[10px] font-black text-salmon uppercase tracking-[0.2em] mb-2 block">{activeCategory} Project Wizard</span>
                  <h3 className="text-2xl font-display font-bold text-stone-900 tracking-tight uppercase">
                    {wizardStep === 1 ? 'Job Scope' : wizardStep === 1.5 ? 'Project Details' : wizardStep === 2 ? 'Project Details' : wizardStep === 3 ? 'Contact Info' : 'Success'}
                  </h3>
                </div>
                <button onClick={() => !isSubmitting && resetForm()} className="text-stone-300 hover:text-stone-900 text-4xl font-light">&times;</button>
              </div>

              {wizardStep === 1 && (
                <div className="space-y-8 animate-fade-in">
                  <div className="space-y-4">
                    <label className={labelClass}>When do you need this started?</label>
                    <div className="grid grid-cols-3 gap-4">
                      {(['URGENT', 'SOON', 'LATER'] as const).map(u => (
                        <button 
                          key={u}
                          onClick={() => setUrgency(u)}
                          className={`p-4 rounded-xl border text-center transition-all ${urgency === u ? 'bg-stone-900 text-white border-stone-900 shadow-md' : 'bg-stone-50 text-stone-800 border-stone-100 hover:border-salmon-200'}`}
                        >
                          <span className="text-[10px] font-black uppercase tracking-widest">
                            {u === 'SOON' ? 'Next two weeks' : u}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-4">
                    <label className={labelClass}>Where is the work located?</label>
                    <select className={inputClass} value={answers["Property Type"] || ''} onChange={e => setAnswers({...answers, "Property Type": e.target.value})}>
                      <option value="">Select Property Type</option>
                      <option value="House">House</option>
                      <option value="Apartment">Apartment</option>
                      <option value="Commercial">Commercial</option>
                    </select>
                  </div>
                  <button onClick={handleNextStep1} className="w-full bg-stone-900 text-white py-5 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl mt-4">Next Step &rarr;</button>
                </div>
              )}

              {wizardStep === 1.5 && (
                <div className="space-y-8 animate-fade-in">
                  <div className="space-y-4">
                    <label className={labelClass}>Where do you need painting?</label>
                    <div className="flex gap-4">
                      {['Inside', 'Outside'].map(loc => (
                        <label key={loc} className="flex items-center gap-2 cursor-pointer p-4 bg-stone-50 rounded-xl border border-stone-100 flex-1 hover:border-salmon transition-colors">
                          <input 
                            type="checkbox" 
                            className="w-5 h-5 accent-salmon" 
                            checked={(answers["Painting Location"] || []).includes(loc)}
                            onChange={() => handlePaintingLocationToggle(loc)}
                          />
                          <span className="text-[10px] font-black uppercase tracking-widest text-stone-900">{loc}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {((answers["Painting Location"] || []).includes('Inside') || (answers["Painting Location"] || []).includes('Both')) && (
                    <>
                      <div className="space-y-4 animate-fade-in">
                        <label className={labelClass}>How many rooms do you need painted inside?</label>
                        <select className={inputClass} value={answers["Room Count"] || ''} onChange={e => setAnswers({...answers, "Room Count": e.target.value})}>
                          <option value="">Select Option</option>
                          <option value="Only small patch">Only small patch</option>
                          <option value="1">1</option>
                          <option value="2">2</option>
                          <option value="3">3</option>
                          <option value="4+">4+</option>
                        </select>
                      </div>

                      <div className="space-y-4 animate-fade-in">
                         <label className="flex items-center gap-3 cursor-pointer">
                            <input 
                              type="checkbox" 
                              className="w-5 h-5 accent-salmon" 
                              checked={!!answers["Include Ceilings"]}
                              onChange={e => setAnswers({...answers, "Include Ceilings": e.target.checked})}
                            />
                            <span className="text-[10px] font-black uppercase tracking-widest text-stone-900">Ceilings too?</span>
                         </label>
                      </div>

                      <div className="space-y-4 animate-fade-in pt-4 border-t border-stone-100">
                        <label className={labelClass}>Paint Procurement</label>
                        <div className="space-y-3">
                           <label className="flex items-center gap-3 cursor-pointer p-4 bg-stone-50 rounded-xl border border-stone-100 hover:border-salmon transition-colors">
                              <input 
                                type="checkbox" 
                                className="w-5 h-5 accent-salmon" 
                                checked={answers["Paint Procurement"] === 'OWN'}
                                onChange={() => setAnswers({...answers, "Paint Procurement": 'OWN', "Paint Type": undefined})}
                              />
                              <span className="text-[10px] font-black uppercase tracking-widest text-stone-900">I will provide my own paint</span>
                           </label>
                           <label className="flex items-center gap-3 cursor-pointer p-4 bg-stone-50 rounded-xl border border-stone-100 hover:border-salmon transition-colors">
                              <input 
                                type="checkbox" 
                                className="w-5 h-5 accent-salmon" 
                                checked={answers["Paint Procurement"] === 'PRO'}
                                onChange={() => setAnswers({...answers, "Paint Procurement": 'PRO'})}
                              />
                              <span className="text-[10px] font-black uppercase tracking-widest text-stone-900">I want the tradesperson to bring the paint</span>
                           </label>
                        </div>
                      </div>

                      {answers["Paint Procurement"] === 'PRO' && (
                        <div className="space-y-4 animate-fade-in pt-4">
                           <label className={labelClass}>What kind of paint are you looking to use?</label>
                           <select className={inputClass} value={answers["Paint Type"] || ''} onChange={e => setAnswers({...answers, "Paint Type": e.target.value})}>
                              <option value="">Select Option</option>
                              <option value="white basic">white basic</option>
                              <option value="white premium">white premium</option>
                              <option value="color basic">color basic</option>
                              <option value="color premium">color premium</option>
                           </select>
                        </div>
                      )}
                    </>
                  )}

                  <div className="flex gap-4 pt-6">
                    <button onClick={() => setWizardStep(1)} className="px-10 bg-stone-50 text-stone-400 py-5 rounded-2xl font-black uppercase tracking-widest text-xs">Back</button>
                    <button onClick={() => setWizardStep(2)} className="flex-1 bg-stone-900 text-white py-5 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl">Next Step &rarr;</button>
                  </div>
                </div>
              )}

              {wizardStep === 2 && (
                <div className="space-y-8 animate-fade-in">
                  <div className="space-y-4">
                    <label className={labelClass}>Additional Project Details</label>
                    <textarea 
                      className={`${inputClass} h-40 resize-none`} 
                      placeholder="Sharing details such as the measurements of the room or the current state of the walls will help professionals give more accurate quotes" 
                      value={additionalDetails} 
                      onChange={e => setAdditionalDetails(e.target.value)}
                    />
                  </div>
                  <div className="space-y-4">
                    <label className={labelClass}>Attach Photos (Optional)</label>
                    <input 
                      type="file" 
                      multiple 
                      className="hidden" 
                      id="job-photo-upload" 
                      onChange={e => setSelectedPhotos(e.target.files)}
                    />
                    <label 
                      htmlFor="job-photo-upload" 
                      className="flex flex-col items-center justify-center p-10 bg-stone-50 border-2 border-dashed border-stone-200 rounded-2xl cursor-pointer hover:border-salmon transition-colors"
                    >
                      <span className="text-3xl mb-2">📸</span>
                      <p className="text-[10px] font-black text-stone-400 uppercase tracking-widest">
                        {selectedPhotos ? `${selectedPhotos.length} files selected` : 'Click to upload project photos'}
                      </p>
                    </label>
                  </div>
                  <div className="flex gap-4">
                    <button onClick={() => setWizardStep(activeCategory === 'Painting' ? 1.5 : 1)} className="px-10 bg-stone-50 text-stone-400 py-5 rounded-2xl font-black uppercase tracking-widest text-xs">Back</button>
                    <button onClick={handleNextStep2} className="flex-1 bg-stone-900 text-white py-5 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl">Post Job &rarr;</button>
                  </div>
                </div>
              )}

              {wizardStep === 3 && (
                <div className="space-y-8 animate-fade-in">
                  <div className="p-6 bg-salmon/5 border border-salmon/10 rounded-2xl mb-8">
                     <div className="flex gap-4 items-center">
                        <button 
                          onClick={() => { setIsLoginModeInWizard(false); setWizardLoginError(null); }}
                          className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${!isLoginModeInWizard ? 'bg-white text-salmon shadow-sm' : 'text-stone-400'}`}
                        >
                          I'm New
                        </button>
                        <button 
                          onClick={() => { setIsLoginModeInWizard(true); setWizardLoginError(null); }}
                          className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${isLoginModeInWizard ? 'bg-white text-salmon shadow-sm' : 'text-stone-400'}`}
                        >
                          I Have an Account
                        </button>
                     </div>
                  </div>

                  {isLoginModeInWizard ? (
                    <form onSubmit={handleWizardLogin} className="space-y-6">
                      {wizardLoginError && (
                        <div className="p-4 bg-rose-50 border border-rose-100 text-rose-600 text-xs font-bold rounded-xl animate-fade-in">
                          {wizardLoginError}
                        </div>
                      )}
                      <div className="space-y-1">
                        <label className={labelClass}>Email</label>
                        <input type="email" required className={inputClass} value={loginEmail} onChange={e => setLoginEmail(e.target.value)} />
                      </div>
                      <div className="space-y-1">
                        <label className={labelClass}>Password</label>
                        <input type="password" required className={inputClass} value={loginPassword} onChange={e => setLoginPassword(e.target.value)} />
                      </div>
                      <button type="submit" disabled={isSubmitting} className="w-full bg-stone-900 text-white py-5 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl flex items-center justify-center gap-3">
                        {isSubmitting && <div className="w-3 h-3 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>}
                        Sign In & Post Job
                      </button>
                    </form>
                  ) : (
                    <div className="space-y-6">
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className={labelClass}>Name</label>
                          <input type="text" className={inputClass} value={firstName} onChange={e => setFirstName(e.target.value)} />
                        </div>
                        <div className="space-y-1">
                          <label className={labelClass}>Surname</label>
                          <input type="text" className={inputClass} value={lastName} onChange={e => setLastName(e.target.value)} />
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                         <div className="space-y-1">
                           <label className={labelClass}>Email</label>
                           <input type="email" className={inputClass} value={email} onChange={e => setEmail(e.target.value)} />
                         </div>
                         <div className="space-y-1">
                           <label className={labelClass}>Postcode</label>
                           <input type="text" className={inputClass} value={postcode} onChange={e => setPostcode(e.target.value)} />
                         </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                         <div className="space-y-1">
                           <label className={labelClass}>Choose Password</label>
                           <input type="password" required className={inputClass} value={password} onChange={e => setPassword(e.target.value)} />
                         </div>
                         <div className="space-y-1">
                           <label className={labelClass}>Confirm Password</label>
                           <input type="password" required className={inputClass} value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} />
                         </div>
                      </div>
                      <button onClick={handleSignupAndPost} disabled={isSubmitting} className="w-full bg-stone-900 text-white py-5 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl flex items-center justify-center gap-3">
                        {isSubmitting && <div className="w-3 h-3 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>}
                        Create Account & Post Job &rarr;
                      </button>
                    </div>
                  )}
                </div>
              )}

              {wizardStep === 4 && (
                <div className="space-y-10 py-10 text-center animate-fade-in">
                   <div className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-4xl mx-auto shadow-sm">✓</div>
                   <div className="space-y-4 px-6">
                      <h3 className="text-3xl font-display font-black text-stone-900 uppercase tracking-tighter">Job Posted!</h3>
                      <p className="text-stone-500 font-medium italic leading-relaxed">
                        Your job has now been posted and is available for local professionals to quote
                      </p>
                   </div>
                   
                   <div className="flex flex-col gap-4 px-10">
                      <button 
                        onClick={() => resetForm()} 
                        className="w-full bg-salmon text-white py-5 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl hover:scale-105 transition-transform"
                      >
                        Go to Project Board &rarr;
                      </button>
                   </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes slideUp { from { opacity: 0; transform: translateY(40px); } to { opacity: 1; transform: translateY(0); } }
        .animate-slide-up { animation: slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};