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
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3 | 4>(1); 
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
  const [name, setName] = useState(currentUser?.name || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [urgency, setUrgency] = useState<'URGENT' | 'SOON' | 'LATER'>('SOON');

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const isTradesperson = currentUser?.role === UserRole.TRADESPERSON;

  // Marketplace: Only show projects that are NOT assigned and are either OPEN or QUOTED
  const browseJobs = useMemo(() => {
    return jobs.filter(j => !j.assignedTradespersonId && (j.status === JobStatus.OPEN || j.status === JobStatus.QUOTED));
  }, [jobs]);

  // Split Browse Jobs into New and Contacted for Tradespeople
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

  // Personal Board Jobs
  const personalJobs = useMemo(() => {
    if (!currentUser) return [];
    if (isTradesperson) {
      return jobs.filter(j => j.assignedTradespersonId === currentUser.id || j.quotes.some(q => q.tradespersonId === currentUser.id));
    }
    return jobs.filter(j => j.homeownerId === currentUser.id);
  }, [jobs, currentUser, isTradesperson]);

  // Tradesperson specific grouping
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
      j.assignedTradespersonId === currentUser?.id && 
      (j.status === JobStatus.COMPLETED || j.status === JobStatus.PAID)
    );
  }, [personalJobs, currentUser]);

  // Homeowner specific grouping: Ongoing vs Completed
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
    setPassword('');
    setConfirmPassword('');
    setLoginEmail('');
    setLoginPassword('');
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

  const handleNextStep1 = () => setWizardStep(2);
  const handleNextStep2 = () => currentUser ? handleFinalSubmit() : setWizardStep(3);

  const handleWizardLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const result = onLogin(loginEmail, loginPassword);
    if (result.user) handleFinalSubmit(result.user.id);
    else alert(result.error || "Login failed.");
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
      paintProc: answers["Paint Proc"] as 'OWN' | 'PRO',
      paintType: answers["Paint Type"],
      diagnosticData: answers,
      guestName: !currentUser ? name : undefined,
      guestEmail: !currentUser ? email : undefined,
      isPublic: false
    };
    
    try {
      await addJob(jobPayload);
      if (userIdOverride || currentUser) {
        setIsCreating(false);
        navigate('/jobs');
      } else {
        setPendingJob(jobPayload);
        setWizardStep(4);
        setGuestAccountNudge(true);
        setConversionStep(1);
      }
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    }
  };

  const handleGuestAccountConversion = async () => {
    if (password !== confirmPassword) { alert("Passwords match error"); return; }
    try {
      const result = await onSignup({ name, email, postcode, password }, UserRole.HOMEOWNER);
      if (result && pendingJob) {
        await updateJob({ ...pendingJob, homeownerId: result.id });
        setPendingJob(null);
        setIsCreating(false);
        navigate('/jobs');
      }
    } catch (error: any) {
      alert(`Signup Failed: ${error.message}`);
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
          {/* Redundancy check: Homeowners don't need to see their own name or postcode on their own board */}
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

  return (
    <div className="max-w-[1400px] mx-auto pb-20 px-4">
      {!selectedJobId && (
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-stone-200 pb-8 mb-12 gap-6">
          <h2 className="text-4xl font-display font-bold text-stone-900 tracking-tight uppercase tracking-tighter">
            {viewMode === 'browse' ? 'Marketplace' : (isTradesperson ? 'My jobs' : 'My Project Board')}
          </h2>
          {!isTradesperson && (
            <button onClick={() => setIsSelectingCategory(true)} className="bg-salmon text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl">Post New Job +</button>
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
              {/* Ongoing Homeowner Projects */}
              <div className="space-y-8">
                <h3 className="text-[10px] font-black text-stone-400 uppercase tracking-[0.3em] border-b border-stone-100 pb-2">Ongoing Projects</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                  {ongoingHomeownerJobs.map(job => (
                    <Link to={`/jobs/${job.id}`} key={job.id} className="bg-white rounded-[2.5rem] p-10 border border-stone-100 shadow-sm hover:shadow-xl transition-all">
                      <h3 className="font-display font-bold text-stone-900 text-xl uppercase tracking-tight">{job.title}</h3>
                      <p className="text-stone-500 text-xs italic line-clamp-2 mt-4">{job.description}</p>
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

              {/* Completed Homeowner Projects */}
              <div className="space-y-8">
                <h3 className="text-[10px] font-black text-stone-400 uppercase tracking-[0.3em] border-b border-stone-100 pb-2">Completed Projects</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 opacity-70">
                  {completedHomeownerJobs.map(job => (
                    <Link to={`/jobs/${job.id}`} key={job.id} className="bg-stone-50 rounded-[2.5rem] p-10 border border-stone-100 shadow-sm hover:opacity-100 transition-all">
                      <h3 className="font-display font-bold text-stone-900 text-xl uppercase tracking-tight">{job.title}</h3>
                      <p className="text-stone-500 text-xs italic line-clamp-2 mt-4">{job.description}</p>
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
      {/* Wizard Modals omitted for brevity */}
    </div>
  );
};
