
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { User, UserRole, Job, JobStatus, Quote, FinancialRecord, Message, Review, SupportTicket } from '../types';

interface JobDetailProps {
  currentUser: User | null;
  users: User[];
  jobs: Job[];
  updateJob: (job: Job) => Promise<void>;
  onDeleteJob: (jobId: string) => void;
  addReview: (jobId: string, review: Review) => void;
  addFinancialRecord: (record: FinancialRecord) => void;
  addSupportTicket: (ticket: SupportTicket) => Promise<void>;
}

interface JobThread {
  user: User;
  lastMessage?: Message;
  timestamp: number;
}

export const JobDetail: React.FC<JobDetailProps> = ({ currentUser, users, jobs, updateJob, onDeleteJob, addReview, addFinancialRecord, addSupportTicket }) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const job = useMemo(() => jobs.find(j => j.id === id), [jobs, id]);
  
  const [messageText, setMessageText] = useState('');
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const [readThreads, setReadThreads] = useState<Set<string>>(new Set());
  const [isProcessing, setIsProcessing] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const reviewRef = useRef<HTMLDivElement>(null);

  const [isEditingQuote, setIsEditingQuote] = useState(false);
  const [inlineQuoteAmount, setInlineQuoteAmount] = useState('');
  const [inlineQuoteDescription, setInlineQuoteDescription] = useState('');
  
  const [rating, setRating] = useState({ quality: 0, communication: 0, timeliness: 0 });
  const [reviewComment, setReviewComment] = useState('');

  const [isSupportModalOpen, setIsSupportModalOpen] = useState(false);
  const [supportSubject, setSupportSubject] = useState('');
  const [supportDesc, setSupportDesc] = useState('');

  const isAdmin = currentUser?.role === UserRole.ADMIN;
  const isHomeowner = currentUser?.id === job?.homeownerId;
  const isTradesperson = currentUser?.role === UserRole.TRADESPERSON;

  const assignedPro = useMemo(() => users.find(u => u.id === job?.assignedTradespersonId), [users, job?.assignedTradespersonId]);
  const myQuote = useMemo(() => job?.quotes.find(q => q.tradespersonId === currentUser?.id), [job?.quotes, currentUser?.id]);

  const jobThreads = useMemo(() => {
    if (!isHomeowner || !job || !currentUser) return [];
    const participants = new Set<string>();
    
    job.messages.forEach(m => {
      if (m.senderId !== currentUser.id) participants.add(m.senderId);
      if (m.recipientId !== currentUser.id) participants.add(m.recipientId);
    });
    
    job.quotes.forEach(q => participants.add(q.tradespersonId));
    
    const threads: JobThread[] = [];
    participants.forEach(pid => {
      const u = users.find(user => user.id === pid);
      if (!u) return;
      const threadMsgs = job.messages.filter(m => 
        (m.senderId === pid && m.recipientId === currentUser.id) ||
        (m.senderId === currentUser.id && m.recipientId === pid)
      ).sort((a, b) => b.timestamp - a.timestamp);
      
      threads.push({
        user: u,
        lastMessage: threadMsgs[0],
        timestamp: threadMsgs[0]?.timestamp || job.postedDate
      });
    });
    
    return threads.sort((a, b) => b.timestamp - a.timestamp);
  }, [job, isHomeowner, users, currentUser?.id]);

  const visibleQuotes = useMemo(() => {
    if (!job) return [];
    if (isAdmin || isHomeowner) return job.quotes;
    return isTradesperson ? [] : [];
  }, [job, isAdmin, isHomeowner, isTradesperson]);

  const activeMessages = useMemo(() => {
    if (!job || !selectedThreadId || !currentUser) return [];
    return job.messages.filter(m => 
      (m.senderId === selectedThreadId && m.recipientId === currentUser.id) ||
      (m.senderId === currentUser.id && m.recipientId === selectedThreadId)
    ).sort((a, b) => a.timestamp - b.timestamp);
  }, [job?.messages, selectedThreadId, currentUser?.id]);

  useEffect(() => {
    if (!job) return;
    if (isTradesperson) {
      setSelectedThreadId(job.homeownerId);
    }
  }, [isTradesperson, job?.homeownerId]);

  useEffect(() => {
    if (myQuote) {
      setInlineQuoteAmount(myQuote.labor.toString());
      setInlineQuoteDescription(myQuote.description || job?.description || '');
    }
  }, [myQuote?.id, myQuote?.labor, myQuote?.description, job?.description]);

  if (!job) return <div className="text-center py-20 font-black text-stone-300 uppercase tracking-widest text-2xl">Job Not Found</div>;

  const handleThreadSelect = (uid: string) => {
    setSelectedThreadId(uid);
    setReadThreads(prev => new Set(prev).add(uid));
  };

  const handleSendMessage = async (text: string, recipientId: string) => {
    if (!text.trim() || !recipientId || !currentUser) return;
    const newMessage: Message = { id: `m${Date.now()}`, senderId: currentUser.id, recipientId, text, timestamp: Date.now() };
    await updateJob({ ...job, messages: [...job.messages, newMessage] });
    setReadThreads(prev => new Set(prev).add(recipientId));
  };

  const handleSendQuote = async () => {
    if (!inlineQuoteAmount.trim() || !currentUser || isProcessing) return;
    setIsProcessing(true);
    try {
      const existingQuoteIndex = job.quotes.findIndex(q => q.tradespersonId === currentUser.id);
      let updatedQuotes = [...job.quotes];
      
      if (existingQuoteIndex >= 0 && updatedQuotes[existingQuoteIndex].status === 'ACCEPTED_FULL') {
        const variation = { description: inlineQuoteDescription.trim() || job.description, labor: Number(inlineQuoteAmount) };
        const newMessage: Message = { 
          id: `m${Date.now()}`, 
          senderId: currentUser.id, 
          recipientId: job.homeownerId, 
          text: `Proposed variation: £${variation.labor}. Review on project board.`, 
          timestamp: Date.now() 
        };
        await updateJob({ ...job, pendingVariation: variation, messages: [...job.messages, newMessage] });
        setIsEditingQuote(false);
        return;
      }

      const newQuote: Quote = {
        id: existingQuoteIndex >= 0 ? updatedQuotes[existingQuoteIndex].id : `q${Date.now()}`,
        tradespersonId: currentUser.id,
        labor: Number(inlineQuoteAmount),
        description: inlineQuoteDescription.trim() || job.description,
        status: existingQuoteIndex >= 0 ? updatedQuotes[existingQuoteIndex].status : 'PENDING'
      };
      if (existingQuoteIndex >= 0) updatedQuotes[existingQuoteIndex] = newQuote;
      else updatedQuotes.push(newQuote);
      
      const newJobStatus = job.status === JobStatus.OPEN ? JobStatus.QUOTED : job.status;
      await updateJob({ ...job, quotes: updatedQuotes, status: newJobStatus });
      setIsEditingQuote(false);
    } finally { setIsProcessing(false); }
  };

  const handleAcceptQuote = async (quote: Quote) => {
    setIsProcessing(true);
    try {
      const updatedQuotes = job.quotes.map(q => ({ ...q, status: q.id === quote.id ? 'ACCEPTED_FULL' as const : 'REJECTED' as const }));
      await updateJob({ ...job, quotes: updatedQuotes, assignedTradespersonId: quote.tradespersonId, status: JobStatus.IN_PROGRESS });
    } finally { setIsProcessing(false); }
  };

  const handleAcceptVariation = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!job.pendingVariation || !job.assignedTradespersonId || !currentUser || isProcessing) return;
    setIsProcessing(true);
    try {
      const targetProId = job.assignedTradespersonId;
      const updatedQuotes = job.quotes.map(q => {
        if (q.tradespersonId === targetProId) {
          return { ...q, labor: job.pendingVariation!.labor, description: job.pendingVariation!.description };
        }
        return q;
      });
      const newMessage: Message = { id: `m${Date.now()}`, senderId: currentUser.id, recipientId: targetProId, text: "Variation accepted.", timestamp: Date.now() };
      await updateJob({ ...job, quotes: updatedQuotes, pendingVariation: undefined, messages: [...job.messages, newMessage] });
    } finally { setIsProcessing(false); }
  };

  const handleDeclineVariation = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!job.pendingVariation || !job.assignedTradespersonId || !currentUser || isProcessing) return;
    setIsProcessing(true);
    try {
      const targetProId = job.assignedTradespersonId;
      const newMessage: Message = { id: `m${Date.now()}`, senderId: currentUser.id, recipientId: targetProId, text: "Variation declined.", timestamp: Date.now() };
      await updateJob({ ...job, quotes: job.quotes, pendingVariation: undefined, messages: [...job.messages, newMessage] });
    } finally { setIsProcessing(false); }
  };

  const handleMarkComplete = async () => {
    const acceptedQuote = job.quotes.find(q => q.status === 'ACCEPTED_FULL');
    if (acceptedQuote && assignedPro) {
      addFinancialRecord({
        id: `inc-${Date.now()}`,
        tradespersonId: assignedPro.id,
        type: 'INCOME',
        amount: acceptedQuote.labor,
        category: 'Project Payment',
        date: Date.now(),
        description: `Final payment for project: ${job.title}`
      });
    }
    await updateJob({ ...job, status: JobStatus.COMPLETED });
    
    setTimeout(() => {
      reviewRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 200);
  };

  const handleSubmitReview = async () => {
    if (rating.quality === 0 || rating.communication === 0 || rating.timeliness === 0) {
      alert("Please provide a rating for all three categories.");
      return;
    }
    const finalReview: Review = { ...rating, comment: reviewComment || '', timestamp: Date.now() };
    addReview(job.id, finalReview);
    alert("Thank you for your review!");
  };

  const handleDeleteProject = () => {
    onDeleteJob(job.id);
    navigate('/jobs');
  };

  const handleSubmitSupport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supportSubject.trim() || !supportDesc.trim() || !currentUser) return;
    setIsProcessing(true);
    try {
      const ticket: SupportTicket = {
        id: `t-${Date.now()}`,
        userId: currentUser.id,
        jobId: job.id,
        subject: supportSubject,
        description: supportDesc,
        status: 'OPEN',
        type: 'SUPPORT',
        responses: []
      };
      await addSupportTicket(ticket);
      alert("Support request sent. We'll get back to you shortly.");
      setIsSupportModalOpen(false);
      setSupportSubject('');
      setSupportDesc('');
    } finally {
      setIsProcessing(false);
    }
  };

  const steps = [
    { id: JobStatus.OPEN, label: 'Brief' },
    { id: JobStatus.QUOTED, label: 'Quotes' },
    { id: JobStatus.IN_PROGRESS, label: 'Build' },
    { id: JobStatus.COMPLETED, label: 'Finished' }
  ];
  const currentStepIdx = steps.findIndex(s => s.id === job.status);
  const inputClass = "w-full bg-stone-50 border border-stone-200 rounded-xl px-5 py-4 text-sm font-medium outline-none focus:border-salmon transition-all shadow-sm";

  return (
    <div className={`mx-auto pb-20 animate-fade-in px-1 md:px-4 ${isTradesperson ? 'max-w-[1400px]' : 'max-w-6xl'}`}>
      <div className="mb-12">
        <div className="flex justify-between items-center mb-4 px-2">
           {steps.map((step, idx) => (
             <div key={step.id} className="flex flex-col items-center flex-1 relative">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-[10px] font-black z-10 transition-all duration-500 ${idx <= currentStepIdx ? 'bg-salmon text-white shadow-lg' : 'bg-stone-100 text-stone-300'}`}>
                  {idx < currentStepIdx ? '✓' : idx + 1}
                </div>
                <span className={`text-[8px] font-black uppercase tracking-[0.2em] mt-3 ${idx <= currentStepIdx ? 'text-stone-900' : 'text-stone-300'}`}>{step.label}</span>
                {idx < steps.length - 1 && (
                  <div className={`absolute top-5 left-1/2 w-full h-[2px] -z-0 ${idx < currentStepIdx ? 'bg-salmon' : 'bg-stone-100'}`}></div>
                )}
             </div>
           ))}
        </div>
      </div>

      <div className="bg-white rounded-3xl md:rounded-[3.5rem] px-5 py-10 md:p-16 border border-stone-200 shadow-brickie mb-12 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-10 hidden md:block">
           <span className={`px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-widest border ${job.status === JobStatus.IN_PROGRESS ? 'bg-green-50 text-green-600 border-green-100' : 'bg-stone-50 text-stone-400 border-stone-100'}`}>
             {job.status.replace(/_/g, ' ')}
           </span>
        </div>
        <div className="max-w-2xl">
          <span className="hidden md:block text-[10px] font-black text-salmon uppercase tracking-[0.3em] mb-3">{job.category} Project</span>
          <h1 className="text-2xl md:text-5xl font-display font-black text-stone-900 uppercase tracking-tighter leading-[0.9] mb-6">{job.title}</h1>
          <div className="space-y-4 md:space-y-0">
            {job.description.split('. ').map((part, i) => {
              const splitPoint = part.indexOf(': ');
              if (splitPoint !== -1) {
                const label = part.substring(0, splitPoint);
                const value = part.substring(splitPoint + 2);
                return (
                  <div key={i} className="flex flex-col md:block">
                    <span className="text-[10px] font-black text-stone-400 uppercase tracking-widest md:hidden">{label}</span>
                    <span className="text-lg text-stone-500 font-medium italic">
                      <span className="hidden md:inline font-bold">{label}: </span>
                      {value}
                    </span>
                  </div>
                );
              }
              return <p key={i} className="text-lg text-stone-500 font-medium italic">"{part}"</p>;
            })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 space-y-10">
           <div className="bg-white rounded-3xl md:rounded-[3.5rem] px-5 py-8 md:p-12 border border-stone-200 shadow-brickie">
              <div className="flex justify-between items-center mb-8 px-2 md:px-0">
                 <h2 className="text-2xl md:text-3xl font-display font-black uppercase tracking-tighter text-stone-900">
                    {isTradesperson ? 'Quote' : 'Project Quotes'}
                 </h2>
                 {!isTradesperson && (
                    <span className="text-[10px] font-black text-stone-300 uppercase tracking-widest">{(isHomeowner || isAdmin) ? job.quotes.length : (myQuote ? 1 : 0)} received</span>
                 )}
              </div>
              
              {isTradesperson && (
                <div className="mb-10 p-3 md:p-8 bg-stone-50 rounded-[2.5rem] border border-stone-100">
                  {myQuote ? (
                    <div className="space-y-6 p-4">
                      <div className="flex justify-between items-end">
                        <div>
                          <p className="text-[10px] font-black text-stone-300 uppercase tracking-widest mb-1">Your Submission</p>
                          <p className="text-4xl font-display font-black text-salmon">£{myQuote.labor}</p>
                        </div>
                        <span className={`px-4 py-2 rounded-xl text-[8px] font-black uppercase tracking-widest border border-stone-100 ${myQuote.status === 'ACCEPTED_FULL' ? 'bg-green-50 text-green-600' : 'bg-white text-stone-400'}`}>
                          Status: {myQuote.status === 'ACCEPTED_FULL' ? 'Accepted' : myQuote.status.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <p className="text-sm text-stone-500 italic">"{myQuote.description}"</p>
                      {job.pendingVariation && (
                        <div className="p-4 bg-amber-50 rounded-xl border border-amber-100 mt-4">
                           <p className="text-[8px] font-black text-amber-600 uppercase tracking-widest">Pending Homeowner Approval</p>
                           <p className="text-xs font-bold text-stone-600 mt-1">Proposed: £{job.pendingVariation.labor}</p>
                        </div>
                      )}
                      {!isEditingQuote && (
                        <button onClick={() => setIsEditingQuote(true)} className="text-[10px] font-black text-salmon uppercase tracking-widest hover:underline text-left mt-4">
                          {myQuote.status === 'ACCEPTED_FULL' ? 'Update scope & quote' : 'Revise quote'}
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-6">
                       <textarea className={`${inputClass} h-32 resize-none w-full`} placeholder="Leave blank if your quote only covers the described items in the project scope. Or add any further details" value={inlineQuoteDescription} onChange={e => setInlineQuoteDescription(e.target.value)} />
                       <div className="flex flex-col md:flex-row gap-4">
                         <input type="number" className={`${inputClass} w-full`} placeholder="Labor Total (£)" value={inlineQuoteAmount} onChange={e => setInlineQuoteAmount(e.target.value)} />
                         <button onClick={handleSendQuote} className="bg-salmon text-white w-full md:w-auto px-10 py-4 rounded-xl font-black uppercase text-[10px] shadow-lg">Send Quote</button>
                       </div>
                    </div>
                  )}
                  {isEditingQuote && (
                    <div className="space-y-6 pt-6 border-t border-stone-200 mt-6">
                       <textarea className={`${inputClass} h-32 resize-none w-full`} placeholder="Leave blank if your quote only covers the described items in the project scope. Or add any further details" value={inlineQuoteDescription} onChange={e => setInlineQuoteDescription(e.target.value)} />
                       <div className="flex flex-col md:flex-row gap-4">
                         <input type="number" className={`${inputClass} w-full`} value={inlineQuoteAmount} onChange={e => setInlineQuoteAmount(e.target.value)} />
                         <div className="flex gap-2 w-full md:w-auto">
                            <button onClick={handleSendQuote} className="flex-1 md:flex-none bg-stone-900 text-white px-8 py-4 rounded-xl font-black uppercase text-[10px]">Update</button>
                            <button onClick={() => setIsEditingQuote(false)} className="flex-1 md:flex-none text-[10px] font-black text-stone-300 uppercase px-4 bg-white border border-stone-100 rounded-xl">Cancel</button>
                         </div>
                       </div>
                    </div>
                  )}
                </div>
              )}

              <div className="space-y-6">
                 {visibleQuotes.map(q => {
                   const pro = users.find(u => u.id === q.tradespersonId);
                   const isAccepted = q.status === 'ACCEPTED_FULL';
                   const hasVariation = isAccepted && job.pendingVariation && isHomeowner;

                   return (
                     <div key={q.id} className={`p-8 rounded-[2.5rem] border transition-all ${isAccepted ? 'bg-salmon/5 border-salmon shadow-sm' : 'bg-white border-stone-100 hover:border-stone-200'}`}>
                        <div className="flex flex-col md:flex-row justify-between items-start gap-6">
                           <div className="flex gap-4 items-center">
                              <Link to={`/profile/${pro?.id}`} className="shrink-0 hover:scale-110 transition-transform">
                                <img src={pro?.avatarUrl} className="w-14 h-14 rounded-2xl object-cover shadow-sm border-2 border-white" alt="" />
                              </Link>
                              <div>
                                 <Link to={`/profile/${pro?.id}`} className="hover:text-salmon transition-colors">
                                    <h4 className="text-xl font-display font-black text-stone-900 uppercase tracking-tight">{pro?.name}</h4>
                                 </Link>
                                 <p className="text-[10px] font-black text-salmon uppercase tracking-widest">{pro?.tradeType} • ★ {pro?.rating || 'New'}</p>
                              </div>
                           </div>
                           <div className="text-left md:text-right">
                              <p className="text-3xl font-display font-black text-stone-900">£{q.labor}</p>
                              <p className="text-[10px] font-black text-stone-300 uppercase tracking-widest">Fixed Labor Quote</p>
                           </div>
                        </div>
                        
                        {hasVariation && (
                          <div className="mt-8 p-6 bg-amber-50 rounded-[2rem] border-2 border-amber-200 animate-up">
                            <span className="text-[9px] font-black text-amber-600 uppercase tracking-widest block mb-2">⚠️ Variation Approval Required</span>
                            <p className="text-sm font-bold text-stone-900 mb-1">New Total: £{job.pendingVariation!.labor}</p>
                            <p className="text-xs text-stone-600 italic mb-6">"{job.pendingVariation!.description}"</p>
                            <div className="flex gap-3">
                              <button onClick={handleAcceptVariation} className="flex-1 bg-stone-900 text-white py-3 rounded-xl font-black uppercase text-[9px]">Accept Variation</button>
                              <button onClick={handleDeclineVariation} className="flex-1 bg-white border border-amber-200 text-amber-600 py-3 rounded-xl font-black uppercase text-[9px]">Decline</button>
                            </div>
                          </div>
                        )}

                        {isHomeowner && job.status === JobStatus.QUOTED && !assignedPro && (
                          <div className="mt-8 flex gap-4">
                             <button onClick={() => handleAcceptQuote(q)} disabled={isProcessing} className="w-full bg-stone-900 text-white py-4 rounded-xl font-black uppercase text-[10px] tracking-widest shadow-xl">Accept Quote</button>
                          </div>
                        )}
                        
                        {isAccepted && !hasVariation && (
                          <div className="mt-6 bg-salmon text-white px-6 py-2 rounded-full text-[8px] font-black uppercase tracking-[0.2em] w-max">Project Assigned</div>
                        )}
                     </div>
                   );
                 })}
              </div>
           </div>

           {job.status === JobStatus.IN_PROGRESS && isHomeowner && (
             <div className="bg-stone-900 text-white rounded-3xl md:rounded-[3.5rem] p-10 md:p-12 shadow-2xl animate-fade-in">
                <h3 className="text-2xl font-display font-bold tracking-tight mb-4">Build Phase</h3>
                <p className="text-stone-400 text-sm mb-8 leading-relaxed">Ensure you communicate any variations through the chat. Once the physical works are finished, mark the project as complete.</p>
                <button onClick={handleMarkComplete} className="w-full bg-salmon text-white py-5 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl hover:scale-105 transition-transform">Complete project</button>
             </div>
           )}

           {job.status === JobStatus.COMPLETED && isHomeowner && !job.review && (
             <div ref={reviewRef} className="bg-white rounded-3xl md:rounded-[3.5rem] p-10 md:p-12 border border-stone-200 shadow-brickie animate-up scroll-mt-24">
                <h2 className="text-2xl md:text-3xl font-display font-black uppercase tracking-tighter text-stone-900 mb-2">Leave a Review</h2>
                <p className="text-stone-50 text-sm mb-8 italic font-medium">"{assignedPro?.name || 'Professional'} has completed the work. How was your experience?"</p>
                <div className="space-y-8">
                   <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {(['quality', 'communication', 'timeliness'] as const).map(key => (
                        <div key={key} className="space-y-2">
                           <label className="text-[9px] font-black text-stone-400 uppercase tracking-widest block text-center capitalize">{key}</label>
                           <div className="flex justify-center gap-1">
                              {[1, 2, 3, 4, 5].map(num => (
                                <button 
                                  key={num} 
                                  onClick={() => setRating({...rating, [key]: num})} 
                                  className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold transition-all ${rating[key] >= num ? 'bg-salmon text-white' : 'bg-stone-50 text-stone-300 hover:bg-stone-100'}`}
                                >
                                   {rating[key] >= num ? '★' : '☆'}
                                </button>
                              ))}
                           </div>
                        </div>
                      ))}
                   </div>
                   <textarea className={`${inputClass} h-32 resize-none`} placeholder="Tell others about your experience..." value={reviewComment} onChange={e => setReviewComment(e.target.value)} />
                   <button onClick={handleSubmitReview} className="w-full bg-stone-900 text-white py-5 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl">Post Review</button>
                </div>
             </div>
           )}

           {job.review && (
             <div className="bg-stone-50 px-6 py-10 md:p-10 rounded-3xl md:rounded-[3rem] border border-stone-100">
                <p className="text-[10px] font-black text-stone-300 uppercase tracking-widest mb-4">Your Review</p>
                <div className="flex gap-4 mb-6">
                   <div className="bg-white px-4 py-2 rounded-xl text-[10px] font-black">Quality: ★{job.review.quality}</div>
                   <div className="bg-white px-4 py-2 rounded-xl text-[10px] font-black">Comms: ★{job.review.communication}</div>
                   <div className="bg-white px-4 py-2 rounded-xl text-[10px] font-black">Timely: ★{job.review.timeliness}</div>
                </div>
                <p className="text-sm text-stone-800 font-medium italic">"{job.review.comment || 'No comment provided.'}"</p>
             </div>
           )}
        </div>

        <div className="lg:col-span-5 flex flex-col gap-6 sticky top-32">
           <div className="bg-white rounded-3xl md:rounded-[3.5rem] border border-stone-200 shadow-brickie flex flex-col h-[700px] overflow-hidden">
              <div className="px-6 md:px-10 py-6 md:py-8 bg-stone-50/50 border-b border-stone-100 flex justify-between items-center shrink-0">
                 <div className="flex items-center gap-4">
                   {isHomeowner && selectedThreadId && (
                     <button 
                       onClick={() => setSelectedThreadId(null)}
                       className="p-2 hover:bg-stone-100 rounded-full transition-colors text-stone-400 hover:text-stone-900"
                     >
                       <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" />
                       </svg>
                     </button>
                   )}
                   <div>
                     <h3 className="text-base font-black text-stone-900 uppercase tracking-widest">Project Chat</h3>
                     {selectedThreadId && <p className="text-[8px] font-black text-salmon uppercase tracking-[0.2em]">Talking to {users.find(u => u.id === selectedThreadId)?.name}</p>}
                   </div>
                 </div>
              </div>
              
              <div className="flex-1 flex overflow-hidden">
                 {/* Sidebar is only for Tradesperson View now */}
                 {isTradesperson && jobThreads.length > 0 && (
                   <div className="w-20 md:w-40 border-r border-stone-100 overflow-y-auto no-scrollbar bg-stone-50/10 shrink-0">
                      {jobThreads.map(thread => (
                         <button 
                            key={thread.user.id}
                            onClick={() => setSelectedThreadId(thread.user.id)}
                            className={`w-full p-4 flex flex-col items-center text-center transition-all border-b border-stone-50 hover:bg-stone-50 ${selectedThreadId === thread.user.id ? 'bg-salmon/5 border-l-4 border-l-salmon' : 'border-l-4 border-l-transparent'}`}
                         >
                            <img src={thread.user.avatarUrl} className="w-10 h-10 rounded-xl object-cover mb-2" alt="" />
                            <span className="text-[8px] font-black text-stone-900 uppercase truncate w-full">{thread.user.name.split(' ')[0]}</span>
                         </button>
                      ))}
                   </div>
                 )}

                 <div className="flex-1 flex flex-col overflow-hidden">
                    <div className="flex-1 overflow-y-auto p-2 md:p-4 space-y-6 no-scrollbar bg-stone-50/5">
                       {!selectedThreadId ? (
                          <div className="h-full flex flex-col items-center justify-start p-2 md:p-4 text-center animate-fade-in overflow-y-auto no-scrollbar">
                             {jobThreads.length === 0 ? (
                               <p className="text-[10px] font-black text-stone-300 uppercase tracking-widest mt-10">No messages yet</p>
                             ) : null}
                             
                             <div className="w-full space-y-4">
                                {jobThreads.map(thread => {
                                   const isUnread = thread.lastMessage && thread.lastMessage.senderId !== currentUser?.id && !readThreads.has(thread.user.id);
                                   return (
                                      <button 
                                         key={thread.user.id}
                                         onClick={() => handleThreadSelect(thread.user.id)}
                                         className={`w-full p-5 md:p-6 rounded-3xl flex items-center gap-4 hover:shadow-lg transition-all group border ${isUnread ? 'bg-salmon/10 border-salmon shadow-sm animate-pulse' : 'bg-white border-stone-100'}`}
                                      >
                                         <img src={thread.user.avatarUrl} className="w-12 h-12 rounded-2xl object-cover" alt="" />
                                         <div className="text-left">
                                            <p className="text-sm font-bold text-stone-900 group-hover:text-salmon transition-colors">{thread.user.name}</p>
                                         </div>
                                         <span className="ml-auto text-salmon text-lg opacity-0 group-hover:opacity-100 transition-opacity">→</span>
                                      </button>
                                   );
                                })}
                             </div>
                          </div>
                       ) : (
                          <>
                             {activeMessages.length === 0 ? (
                                <div className="h-full flex flex-col items-center justify-center text-stone-300 font-black uppercase tracking-widest text-[10px] text-center p-10">
                                   Start the conversation with {users.find(u => u.id === selectedThreadId)?.name}!
                                </div>
                             ) : (
                                activeMessages.map(msg => (
                                   <div key={msg.id} className={`flex flex-col ${msg.senderId === currentUser?.id ? 'items-end' : 'items-start'}`}>
                                      <div className={`max-w-[75%] p-4 md:p-5 rounded-[1.8rem] text-sm font-medium ${msg.senderId === currentUser?.id ? 'bg-salmon text-white rounded-tr-none shadow-md' : 'bg-white text-stone-800 border shadow-sm rounded-tl-none'}`}>
                                         {msg.text}
                                      </div>
                                      <span className="text-[8px] font-black text-stone-300 uppercase tracking-widest mt-1.5 px-2">
                                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                      </span>
                                   </div>
                                ))
                             )}
                          </>
                       )}
                       <div ref={chatEndRef} />
                    </div>

                    {selectedThreadId && (
                       <form onSubmit={(e) => { e.preventDefault(); handleSendMessage(messageText, selectedThreadId!); setMessageText(''); }} className={`p-5 md:p-8 bg-white border-t border-stone-100 flex ${isTradesperson ? 'flex-col' : 'gap-4'}`}>
                          <input 
                             type="text" 
                             placeholder="Type message..." 
                             className={`flex-1 bg-stone-50 border border-stone-200 rounded-2xl px-6 py-4 text-sm font-medium outline-none focus:border-salmon transition-all shadow-sm`} 
                             value={messageText} 
                             onChange={e => setMessageText(e.target.value)} 
                          />
                          <button 
                             type="submit" 
                             disabled={!messageText.trim()} 
                             className={`bg-stone-900 text-white px-8 py-4 rounded-2xl font-black uppercase text-[10px] shadow-xl ${isTradesperson ? 'w-full mt-4' : 'h-max'}`}
                          >
                             Send
                          </button>
                       </form>
                    )}
                 </div>
              </div>
           </div>
           
           {isHomeowner && (
             <div className="flex flex-col gap-4 animate-fade-in">
                <button 
                  onClick={() => setIsSupportModalOpen(true)} 
                  className="w-full py-5 bg-white border border-stone-200 rounded-3xl text-[10px] font-black uppercase tracking-widest text-stone-900 hover:border-salmon transition-colors shadow-sm"
                >
                  Contact Support
                </button>
                <button 
                  onClick={handleDeleteProject} 
                  className="w-full py-5 bg-white border border-stone-200 rounded-3xl text-[10px] font-black uppercase tracking-widest text-rose-500 hover:border-rose-500 transition-colors shadow-sm"
                >
                  Delete Project
                </button>
             </div>
           )}
        </div>
      </div>

      {/* Support Modal */}
      {isSupportModalOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
           <div className="absolute inset-0 bg-stone-900/60 backdrop-blur-md" onClick={() => !isProcessing && setIsSupportModalOpen(false)}></div>
           <div className="relative bg-white rounded-3xl md:rounded-[3rem] shadow-2xl w-full max-w-lg p-8 md:p-14 animate-slide-up">
              <div className="flex justify-between items-center mb-10">
                 <h2 className="text-2xl md:text-3xl font-display font-black text-stone-900 uppercase tracking-tighter">Support Request</h2>
                 <button onClick={() => !isProcessing && setIsSupportModalOpen(false)} className="text-stone-300 hover:text-stone-900 text-4xl leading-none font-light">&times;</button>
              </div>
              <form onSubmit={handleSubmitSupport} className="space-y-6">
                 <div className="space-y-1">
                    <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">Subject</label>
                    <input type="text" required placeholder="Project Help / Dispute / Question" className={inputClass} value={supportSubject} onChange={e => setSupportSubject(e.target.value)} />
                 </div>
                 <div className="space-y-1">
                    <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">Describe the issue</label>
                    <textarea required className="w-full bg-stone-50 border border-stone-200 rounded-xl px-6 py-4 text-sm font-medium outline-none focus:border-salmon transition-all shadow-sm resize-none h-40" placeholder="Please provide details about your request..." value={supportDesc} onChange={(e) => setSupportDesc(e.target.value)} />
                 </div>
                 <button type="submit" disabled={isProcessing} className="w-full bg-stone-900 text-white py-5 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl flex items-center justify-center gap-3">
                   {isProcessing && <div className="w-3 h-3 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>}
                   Submit Support Ticket
                 </button>
              </form>
           </div>
        </div>
      )}
    </div>
  );
};
