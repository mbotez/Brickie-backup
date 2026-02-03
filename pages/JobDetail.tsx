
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

const StarRating = ({ value, onChange, label }: { value: number; onChange: (v: number) => void; label: string }) => {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-[10px] font-black text-stone-400 uppercase tracking-widest">{label}</span>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            className={`text-3xl transition-all ${star <= value ? 'text-salmon scale-110' : 'text-stone-200 hover:text-salmon-300'}`}
          >
            ★
          </button>
        ))}
      </div>
    </div>
  );
};

export const JobDetail: React.FC<JobDetailProps> = ({ currentUser, users, jobs, updateJob, onDeleteJob, addReview, addFinancialRecord, addSupportTicket }) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const job = useMemo(() => jobs.find(j => j.id === id), [jobs, id]);
  
  const [messageText, setMessageText] = useState('');
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Quote State
  const [inlineQuoteAmount, setInlineQuoteAmount] = useState('');
  const [isQuoteModalOpen, setIsQuoteModalOpen] = useState(false);
  const [modalQuoteAmount, setModalQuoteAmount] = useState('');
  const [modalQuoteDescription, setModalQuoteDescription] = useState('');

  // Review State
  const [qualityRating, setQualityRating] = useState(0);
  const [commRating, setCommRating] = useState(0);
  const [timelyRating, setTimelyRating] = useState(0);

  // Support Modal State
  const [isSupportModalOpen, setIsSupportModalOpen] = useState(false);
  const [supportDescription, setSupportDescription] = useState('');
  const [supportPhotos, setSupportPhotos] = useState<FileList | null>(null);

  const isAdmin = currentUser?.role === UserRole.ADMIN;
  const isHomeowner = currentUser?.id === job?.homeownerId;
  const isAssignedTradesperson = job?.assignedTradespersonId === currentUser?.id;

  const homeowner = useMemo(() => users.find(u => u.id === job?.homeownerId), [users, job?.homeownerId]);

  const getThreadParticipants = (j: Job) => {
    const participantIds = new Set<string>();
    j.messages.forEach(m => {
      if (m.senderId !== currentUser?.id) participantIds.add(m.senderId);
      if (m.recipientId !== currentUser?.id) participantIds.add(m.recipientId);
    });
    if (isHomeowner) {
      if (j.assignedTradespersonId) participantIds.add(j.assignedTradespersonId);
      j.quotes.forEach(q => participantIds.add(q.tradespersonId));
    } else if (isAdmin) {
       participantIds.add(j.homeownerId);
       if (j.assignedTradespersonId) participantIds.add(j.assignedTradespersonId);
       j.quotes.forEach(q => participantIds.add(q.tradespersonId));
    } else {
       participantIds.add(j.homeownerId);
    }
    return users.filter(u => participantIds.has(u.id));
  };

  useEffect(() => {
    if (job && currentUser) {
      if (isAdmin || isHomeowner) {
        const participants = getThreadParticipants(job);
        if (participants.length > 0 && !selectedThreadId) {
          setSelectedThreadId(participants[0].id);
        }
      } else if (currentUser.role === UserRole.TRADESPERSON) {
        setSelectedThreadId(job.homeownerId);
      }
    }
  }, [id, currentUser, !!job, isAdmin, isHomeowner]);

  const myQuote = useMemo(() => job?.quotes.find(q => q.tradespersonId === currentUser?.id), [job?.quotes, currentUser?.id]);
  const acceptedQuote = useMemo(() => job?.quotes.find(q => q.status === 'ACCEPTED_FULL'), [job?.quotes]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [job?.messages, selectedThreadId]);

  if (!job) return <div className="text-center py-20 font-black text-stone-300 uppercase tracking-widest text-2xl">Job Not Found</div>;

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!messageText.trim() || !selectedThreadId || isAdmin) return;
    
    const recipientId = selectedThreadId;
    const msgId = `m${Date.now()}`;

    const newMessage: Message = { 
      id: msgId, 
      senderId: currentUser!.id, 
      recipientId: recipientId,
      text: messageText, 
      timestamp: Date.now() 
    };

    let newStatus = job.status;
    if (currentUser?.role === UserRole.TRADESPERSON && job.status === JobStatus.OPEN) {
      newStatus = JobStatus.CONTACTED;
    }

    await updateJob({
      ...job,
      status: newStatus,
      messages: [...job.messages, newMessage]
    });
    setMessageText('');
  };

  const openQuoteModal = () => {
    const currentBrief = acceptedQuote?.description || job.description;

    if (myQuote) {
      setModalQuoteAmount(String(myQuote.labor));
      setModalQuoteDescription(myQuote.description || currentBrief);
    } else {
      setModalQuoteAmount(inlineQuoteAmount);
      setModalQuoteDescription(currentBrief);
    }
    setIsQuoteModalOpen(true);
  };

  const handleSendQuote = async (amount: string, description?: string) => {
    const quoteVal = amount.trim();
    if (!quoteVal || isNaN(Number(quoteVal)) || isProcessing) return;
    
    setIsProcessing(true);
    try {
      const existingQuoteIndex = job.quotes.findIndex(q => q.tradespersonId === currentUser?.id);
      let updatedQuotes = [...job.quotes];
      
      const newQuote: Quote = {
        id: existingQuoteIndex >= 0 ? updatedQuotes[existingQuoteIndex].id : `q${Date.now()}`,
        tradespersonId: currentUser!.id,
        labor: Number(quoteVal),
        description: (description || myQuote?.description || job.description).trim(),
        status: 'PENDING'
      };
      
      if (existingQuoteIndex >= 0) {
        updatedQuotes[existingQuoteIndex] = newQuote;
      } else {
        updatedQuotes.push(newQuote);
      }

      let newStatus = job.status;
      if (job.status === JobStatus.OPEN || job.status === JobStatus.CONTACTED) {
        newStatus = JobStatus.QUOTED;
      }

      await updateJob({
        ...job,
        status: newStatus,
        quotes: updatedQuotes
      });
      setIsQuoteModalOpen(false);
      setInlineQuoteAmount('');
      alert(existingQuoteIndex >= 0 ? "Quote updated successfully!" : "Quote sent successfully!");
    } catch (error) {
      console.error("Quote error:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleAcceptQuote = async (quote: Quote) => {
    if (!isHomeowner || isProcessing) return;
    setIsProcessing(true);
    try {
      const updatedQuotes = job.quotes.map(q => ({
        ...q,
        status: q.id === quote.id ? 'ACCEPTED_FULL' : 'REJECTED'
      })) as Quote[];

      await updateJob({
        ...job,
        assignedTradespersonId: quote.tradespersonId,
        status: JobStatus.IN_PROGRESS,
        quotes: updatedQuotes
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRejectQuote = async (quote: Quote) => {
    if (!isHomeowner || isProcessing) return;
    setIsProcessing(true);
    try {
      const updatedQuotes = job.quotes.map(q => ({
        ...q,
        status: q.id === quote.id ? 'REJECTED' : q.status
      })) as Quote[];

      await updateJob({
        ...job,
        quotes: updatedQuotes
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleMarkAsComplete = async () => {
    if (isProcessing) return;
    setIsProcessing(true);
    try {
      await updateJob({
        ...job,
        status: JobStatus.COMPLETED
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSubmitReview = async () => {
    if (qualityRating === 0 || commRating === 0 || timelyRating === 0) {
      alert("Please provide a rating for all 3 categories.");
      return;
    }
    const review: Review = {
      quality: qualityRating,
      communication: commRating,
      timeliness: timelyRating,
      timestamp: Date.now()
    };
    
    setIsProcessing(true);
    try {
      await updateJob({
        ...job,
        status: JobStatus.PAID,
        review
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDelete = () => {
    onDeleteJob(job.id);
    navigate('/jobs');
  };

  const handleSendSupportTicket = async () => {
    if (!supportDescription.trim() || !currentUser || isProcessing) return;
    setIsProcessing(true);
    try {
      const photoUrls: string[] = [];
      if (supportPhotos) {
        for (let i = 0; i < supportPhotos.length; i++) {
          photoUrls.push(URL.createObjectURL(supportPhotos[i]));
        }
      }
      const newTicket: SupportTicket = {
        id: `t-${Date.now()}`,
        userId: currentUser.id,
        jobId: job.id,
        subject: `Assistance needed for: ${job.title}`,
        description: supportDescription,
        status: 'OPEN',
        type: 'SUPPORT',
        photoUrls: photoUrls.length > 0 ? photoUrls : undefined
      };
      await addSupportTicket(newTicket);
      setIsSupportModalOpen(false);
      setSupportDescription('');
      setSupportPhotos(null);
      alert('Support ticket sent.');
    } finally {
      setIsProcessing(false);
    }
  };

  const matchesExpertise = (u: User, j: Job) => {
    const jobCat = j.category.toLowerCase().trim();
    const tradeMatch = u.tradeType?.toLowerCase().trim() === jobCat;
    const skillMatch = u.skills?.some(s => s.toLowerCase().trim() === jobCat);
    return tradeMatch || skillMatch;
  };

  const isLeadViewer = !isAdmin && currentUser?.role === UserRole.TRADESPERSON && 
                      (matchesExpertise(currentUser, job) || !!myQuote || isAssignedTradesperson);

  const renderActionRequiredContent = () => {
    if (isAdmin) return <div className="p-10 text-center text-stone-300 font-black uppercase tracking-widest text-xs">Admin Insight Mode</div>;

    // Tradesperson View
    if (isLeadViewer && job.status !== JobStatus.COMPLETED && job.status !== JobStatus.PAID) {
      if (!myQuote) {
        return (
          <div className="space-y-6 animate-fade-in">
            <p className="text-stone-500 text-sm font-medium italic mb-2">Interested in this project? Send your first quote to the homeowner.</p>
            <div className="flex gap-4">
              <div className="relative flex-1">
                <span className="absolute left-6 top-1/2 -translate-y-1/2 font-bold text-stone-300">£</span>
                <input 
                  type="number" 
                  placeholder="0.00" 
                  className="w-full bg-stone-50 border border-stone-200 rounded-2xl pl-10 pr-6 py-4 font-bold outline-none focus:border-salmon transition-all shadow-sm"
                  value={inlineQuoteAmount}
                  onChange={e => setInlineQuoteAmount(e.target.value)}
                />
              </div>
              <button 
                onClick={() => handleSendQuote(inlineQuoteAmount)}
                disabled={isProcessing || !inlineQuoteAmount}
                className="bg-salmon text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl hover:scale-105 transition-transform"
              >
                Send Quote
              </button>
            </div>
          </div>
        );
      } else {
        return (
          <div className="space-y-6 animate-fade-in">
            <div className="flex justify-between items-center bg-stone-50 p-6 rounded-2xl border border-stone-100">
               <div>
                  <span className="text-[10px] font-black text-stone-300 uppercase tracking-widest">Your Current Quote</span>
                  <div className="text-2xl font-display font-black text-stone-900">£{myQuote.labor}</div>
                  <p className="text-[9px] text-stone-400 font-bold uppercase tracking-widest mt-1">Status: {myQuote.status.replace(/_/g, ' ')}</p>
               </div>
               <button 
                onClick={openQuoteModal}
                className="bg-white text-stone-900 border border-stone-200 px-6 py-3 rounded-xl font-black uppercase tracking-widest text-[10px] shadow-sm hover:border-salmon transition-colors"
               >
                 Update Quote
               </button>
            </div>
            {job.status === JobStatus.IN_PROGRESS && (
              <p className="text-stone-500 text-[11px] italic font-medium">Project is in progress. You can still update the quote if the scope changes.</p>
            )}
          </div>
        );
      }
    }

    // Homeowner View
    if (isHomeowner) {
      const pendingQuotes = job.quotes.filter(q => q.status === 'PENDING');
      
      if (job.status === JobStatus.OPEN || job.status === JobStatus.CONTACTED || job.status === JobStatus.QUOTED || job.status === JobStatus.IN_PROGRESS) {
        if (pendingQuotes.length === 0 && job.status !== JobStatus.IN_PROGRESS) {
          return <div className="py-10 text-center text-stone-300 font-black uppercase tracking-widest text-[10px]">Awaiting quotes from professionals</div>;
        }

        return (
          <div className="space-y-4 animate-fade-in">
            {pendingQuotes.map(q => {
              const pro = users.find(u => u.id === q.tradespersonId);
              const isUpdateForAssigned = job.assignedTradespersonId === q.tradespersonId;
              
              return (
                <div key={q.id} className="bg-stone-50 p-6 rounded-[2rem] border border-stone-100 flex flex-col gap-4 group">
                   <div className="flex justify-between items-center">
                     <div>
                        {isUpdateForAssigned && (
                          <span className="bg-salmon/10 text-salmon px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest mb-1 inline-block animate-pulse">New quote proposed</span>
                        )}
                        <Link to={`/profile/${q.tradespersonId}`} className="text-[10px] font-black text-stone-400 uppercase tracking-widest block hover:text-salmon">{pro?.name}</Link>
                        <div className="text-xl font-display font-black text-stone-900">£{q.labor}</div>
                     </div>
                     <div className="flex gap-2">
                       <button 
                         onClick={() => handleAcceptQuote(q)}
                         className="bg-salmon text-white px-6 py-3 rounded-xl font-black uppercase text-[10px] shadow-sm hover:scale-110 transition-transform"
                       >
                         Accept
                       </button>
                       <button 
                         onClick={() => handleRejectQuote(q)}
                         className="bg-white text-stone-400 border border-stone-100 px-6 py-3 rounded-xl font-black uppercase text-[10px] shadow-sm hover:text-stone-600 transition-colors"
                       >
                         Reject
                       </button>
                     </div>
                   </div>
                   {q.description && q.description !== 'Project Quote' && (
                     <div className="text-xs text-stone-500 italic border-t border-stone-100 pt-3">
                       "{q.description}"
                     </div>
                   )}
                </div>
              );
            })}
            
            {job.status === JobStatus.IN_PROGRESS && pendingQuotes.length === 0 && (
              <div className="bg-stone-50 p-10 rounded-[2.5rem] text-center space-y-6 animate-fade-in">
                <div className="w-16 h-16 bg-salmon/10 text-salmon rounded-full flex items-center justify-center text-3xl mx-auto">🛠️</div>
                <h3 className="text-xl font-display font-black text-stone-900 uppercase tracking-tight">Project is live</h3>
                {acceptedQuote && (
                  <div className="bg-white p-6 rounded-2xl border border-stone-100 shadow-sm">
                    <span className="text-[10px] font-black text-stone-300 uppercase tracking-widest">Active Quote</span>
                    <div className="text-2xl font-display font-black text-stone-900">£{acceptedQuote.labor}</div>
                  </div>
                )}
                <button 
                  onClick={handleMarkAsComplete}
                  className="w-full bg-stone-900 text-white py-5 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl hover:bg-stone-800 transition-all"
                >
                  Complete the project
                </button>
              </div>
            )}
          </div>
        );
      }

      if (job.status === JobStatus.COMPLETED) {
        return (
          <div className="bg-white p-10 rounded-[2.5rem] border-2 border-salmon shadow-brickie animate-fade-in space-y-10">
             <div className="text-center md:text-left">
               <h3 className="text-3xl font-display font-black text-stone-900 uppercase tracking-tight">Review Experience</h3>
               <p className="text-sm text-stone-500 italic mt-1">Rate the professional's work on this project.</p>
             </div>
             <div className="space-y-8">
                <StarRating label="Job quality" value={qualityRating} onChange={setQualityRating} />
                <StarRating label="Communication" value={commRating} onChange={setCommRating} />
                <StarRating label="Timeliness" value={timelyRating} onChange={setTimelyRating} />
             </div>
             <button 
               onClick={handleSubmitReview} 
               disabled={isProcessing}
               className="w-full bg-salmon text-white py-6 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl"
             >
               {isProcessing ? 'Submitting...' : 'Submit Review & Finish'}
             </button>
          </div>
        );
      }

      if (job.status === JobStatus.PAID) {
        return (
          <div className="bg-stone-50 p-10 rounded-[2.5rem] border border-stone-100 text-center animate-fade-in">
             <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-3xl mx-auto mb-6">✓</div>
             <h3 className="text-xl font-display font-black text-stone-900 uppercase tracking-tight">Project Archived</h3>
             <p className="text-xs text-stone-400 mt-2 italic">Feedback submitted successfully.</p>
          </div>
        );
      }
    }

    return <div className="py-10 text-center text-stone-300 font-black uppercase tracking-widest text-[10px]">Awaiting next step</div>;
  };

  const activeMessages = useMemo(() => {
    return job.messages.filter(m => 
      (m.senderId === currentUser?.id && m.recipientId === selectedThreadId) ||
      (m.senderId === selectedThreadId && m.recipientId === currentUser?.id)
    ).sort((a,b) => a.timestamp - b.timestamp);
  }, [job.messages, selectedThreadId, currentUser?.id]);

  const chatWithName = useMemo(() => users.find(u => u.id === selectedThreadId)?.name, [users, selectedThreadId]);

  return (
    <div className="max-w-6xl mx-auto pb-20 animate-fade-in px-4">
      {/* Overview Card */}
      <div className="bg-white rounded-[3.5rem] p-10 md:p-16 border border-stone-200 shadow-brickie mb-12">
        <div className="flex flex-col md:flex-row justify-between items-start gap-12">
           <div className="flex-1 space-y-6">
              <div className="flex items-center gap-3">
                 <span className="bg-salmon text-white px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest">{job.category}</span>
                 <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border transition-colors ${job.status === JobStatus.CONTACTED ? 'bg-amber-50 text-amber-600 border-amber-100' : 'bg-stone-50 text-stone-400 border-stone-100'}`}>
                    {job.status.replace(/_/g, ' ')}
                 </span>
              </div>
              <h1 className="text-5xl font-display font-black text-stone-900 uppercase tracking-tighter leading-none">{job.title}</h1>
              <p className="text-lg text-stone-500 font-medium italic">"{job.description}"</p>
              
              <div className="grid grid-cols-2 gap-8 pt-8 border-t border-stone-50">
                 <div>
                    <span className="text-[10px] font-black text-stone-300 uppercase tracking-widest block mb-1">Location</span>
                    <span className="font-display font-bold text-stone-900 text-xl">{job.postcode}</span>
                 </div>
                 <div>
                    <span className="text-[10px] font-black text-stone-300 uppercase tracking-widest block mb-1">Posted</span>
                    <span className="font-display font-bold text-stone-900 text-xl">{new Date(job.postedDate).toLocaleDateString()}</span>
                 </div>
              </div>
           </div>
           
           {job.photoUrls && job.photoUrls.length > 0 && (
             <div className="w-full md:w-80 space-y-4">
                <div className="aspect-square rounded-[3rem] overflow-hidden border-4 border-white shadow-xl bg-stone-50">
                   <img src={job.photoUrls[0]} className="w-full h-full object-cover" alt="" />
                </div>
             </div>
           )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 space-y-10">
           {/* Action Required Box */}
           <div className="bg-white rounded-[3.5rem] p-10 md:p-12 border border-stone-200 shadow-brickie">
              <h2 className="text-3xl font-display font-black uppercase tracking-tighter text-salmon mb-8">Action required</h2>
              {renderActionRequiredContent()}
           </div>

           {/* Project Scope Box */}
           <div className="bg-white rounded-[3.5rem] p-10 md:p-12 border border-stone-200 shadow-brickie">
              <h2 className="text-2xl font-display font-black text-stone-900 uppercase tracking-tight mb-6">Project scope</h2>
              <p className="text-stone-600 font-medium italic leading-relaxed bg-stone-50 p-8 rounded-[2rem]">
                "{acceptedQuote?.description || job.description}"
              </p>
              
              {(isHomeowner || isAdmin) && (
                <div className="pt-10 flex flex-col items-center gap-4 border-t border-stone-100 mt-10">
                   <button onClick={handleDelete} className="text-[10px] font-black text-stone-300 hover:text-salmon uppercase tracking-widest transition-colors">Delete Project</button>
                   {!isAdmin && <button onClick={() => setIsSupportModalOpen(true)} className="text-[10px] font-black text-stone-300 hover:text-stone-900 uppercase tracking-widest transition-colors">Contact support</button>}
                </div>
              )}
           </div>
        </div>

        {/* Messaging Box */}
        <div className="lg:col-span-5 bg-white rounded-[3.5rem] border border-stone-200 shadow-brickie flex flex-col h-[700px] overflow-hidden sticky top-32">
           <div className="px-10 py-8 bg-stone-50/50 border-b border-stone-100">
              <h3 className="text-base font-black text-stone-900 uppercase tracking-widest">Messages</h3>
              <p className="text-[9px] font-black text-stone-400 uppercase tracking-[0.2em] mt-1">
                 {currentUser?.role === UserRole.TRADESPERSON ? `Chat with Client: ${chatWithName || '...'}` : `Chat with Pro: ${chatWithName || '...'}`}
              </p>
           </div>

           <div className="flex-1 overflow-y-auto p-10 space-y-6 no-scrollbar bg-stone-50/10">
              {activeMessages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-stone-300 font-black uppercase tracking-widest text-[10px] text-center px-10">
                   No message history yet. Send a message to start.
                </div>
              ) : (
                activeMessages.map(msg => (
                  <div key={msg.id} className={`flex flex-col ${msg.senderId === currentUser?.id ? 'items-end' : 'items-start'}`}>
                      <div className={`max-w-[85%] p-5 rounded-[1.8rem] text-sm ${msg.senderId === currentUser?.id ? 'bg-salmon text-white rounded-tr-none shadow-md' : 'bg-white text-stone-800 border shadow-sm rounded-tl-none'}`}>
                        {msg.text}
                      </div>
                      <span className="text-[8px] font-black text-stone-300 uppercase tracking-widest mt-1.5 px-1">
                        {users.find(u => u.id === msg.senderId)?.name} • {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                  </div>
                ))
              )}
              <div ref={chatEndRef} />
           </div>

           {!isAdmin && (
             <form onSubmit={handleSendMessage} className="p-8 bg-white border-t border-stone-100 flex gap-4">
                <input 
                  type="text" 
                  placeholder="Type message..." 
                  className="flex-1 bg-stone-50 border border-stone-200 rounded-2xl px-6 py-4 text-sm font-medium outline-none focus:border-salmon transition-all shadow-sm"
                  value={messageText}
                  onChange={e => setMessageText(e.target.value)}
                />
                <button 
                  type="submit"
                  disabled={!messageText.trim()}
                  className="bg-stone-900 text-white px-8 py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl disabled:opacity-50"
                >
                  Send
                </button>
             </form>
           )}
        </div>
      </div>

      {/* Quote Modal */}
      {isQuoteModalOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
           <div className="absolute inset-0 bg-stone-900/60 backdrop-blur-md" onClick={() => setIsQuoteModalOpen(false)}></div>
           <div className="relative bg-white rounded-[3rem] shadow-2xl w-full max-w-lg p-10 animate-slide-up">
              <div className="flex justify-between items-center mb-8">
                 <h2 className="text-2xl font-display font-bold text-stone-900 uppercase tracking-tight text-salmon">
                   {myQuote ? 'Update your quote' : 'Send a quote'}
                 </h2>
                 <button onClick={() => setIsQuoteModalOpen(false)} className="text-stone-300 hover:text-stone-900 text-4xl leading-none font-light">&times;</button>
              </div>

              <div className="space-y-6">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">Labor Amount (£)</label>
                  <div className="relative">
                    <span className="absolute left-6 top-1/2 -translate-y-1/2 font-bold text-stone-300">£</span>
                    <input 
                      type="number" 
                      placeholder="0.00" 
                      className="w-full bg-stone-50 border border-stone-200 rounded-xl pl-10 pr-6 py-4 font-bold outline-none focus:border-salmon transition-colors"
                      value={modalQuoteAmount}
                      onChange={e => setModalQuoteAmount(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">Project scope</label>
                  <textarea 
                    className="w-full bg-stone-50 border border-stone-200 rounded-xl px-6 py-4 text-sm font-medium outline-none focus:border-salmon h-40 resize-none"
                    placeholder="Describe the scope of work, materials included, and timeline..."
                    value={modalQuoteDescription}
                    onChange={e => setModalQuoteDescription(e.target.value)}
                  />
                </div>

                <button 
                  onClick={() => handleSendQuote(modalQuoteAmount, modalQuoteDescription)}
                  disabled={isProcessing || !modalQuoteAmount}
                  className="w-full bg-salmon text-white py-5 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl hover:scale-105 transition-transform disabled:opacity-50"
                >
                  {isProcessing ? 'Submitting...' : (myQuote ? 'Update Quote' : 'Send Quote')}
                </button>
              </div>
           </div>
        </div>
      )}

      {/* Support Modal */}
      {isSupportModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-stone-900/60 backdrop-blur-md" onClick={() => setIsSupportModalOpen(false)}></div>
          <div className="relative bg-white rounded-[2.5rem] shadow-2xl w-full max-w-md p-10 animate-slide-up">
            <h2 className="text-2xl font-display font-bold text-stone-900 uppercase tracking-tight text-salmon mb-6">Contact Support</h2>
            <div className="space-y-6">
              <textarea 
                className="w-full bg-stone-50 border border-stone-200 rounded-xl px-5 py-4 text-sm font-medium outline-none focus:border-salmon h-32 resize-none"
                value={supportDescription}
                onChange={e => setSupportDescription(e.target.value)}
                placeholder="Describe the issue..."
              />
              <button onClick={handleSendSupportTicket} className="w-full bg-stone-900 text-white py-5 rounded-2xl font-black uppercase text-xs shadow-xl">Send Request</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
