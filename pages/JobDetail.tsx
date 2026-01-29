
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { User, UserRole, Job, JobStatus, Quote, FinancialRecord, ShopItem, Message, Review } from '../types';
import { extractProductInfo } from '../services/geminiService';

interface JobDetailProps {
  currentUser: User | null;
  users: User[];
  jobs: Job[];
  updateJob: (job: Job) => void;
  onDeleteJob: (jobId: string) => void;
  addReview: (jobId: string, review: Review) => void;
  addFinancialRecord: (record: FinancialRecord) => void;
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

export const JobDetail: React.FC<JobDetailProps> = ({ currentUser, users, jobs, updateJob, onDeleteJob, addReview, addFinancialRecord }) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  // Directly derive the job from the prop to ensure UI reacts to status changes
  const job = useMemo(() => jobs.find(j => j.id === id), [jobs, id]);
  
  const [messageText, setMessageText] = useState('');
  const [simpleQuote, setSimpleQuote] = useState('');
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Variation state
  const [showVariationForm, setShowVariationForm] = useState(false);
  const [variationDesc, setVariationDesc] = useState('');
  const [variationLabor, setVariationLabor] = useState('');

  // Review State
  const [qualityRating, setQualityRating] = useState(0);
  const [commRating, setCommRating] = useState(0);
  const [timelyRating, setTimelyRating] = useState(0);

  useEffect(() => {
    if (job && currentUser?.role === UserRole.TRADESPERSON) {
      setSelectedThreadId(currentUser.id);
    } else if (job && currentUser?.id === job.homeownerId && !selectedThreadId) {
      const participants = getThreadParticipants(job);
      if (participants.length > 0) setSelectedThreadId(participants[0].id);
    }
  }, [id, currentUser, !!job]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [job?.messages, selectedThreadId]);

  if (!job) return <div className="text-center py-20 font-black text-stone-300 uppercase tracking-widest text-2xl">Job Not Found</div>;

  const isHomeowner = currentUser?.id === job.homeownerId;
  const isAssignedTradesperson = job.assignedTradespersonId === currentUser?.id;
  
  const matchesExpertise = (u: User, j: Job) => {
    const jobCat = j.category.toLowerCase().trim();
    const tradeMatch = u.tradeType?.toLowerCase().trim() === jobCat;
    const skillMatch = u.skills?.some(s => s.toLowerCase().trim() === jobCat);
    return tradeMatch || skillMatch;
  };

  const hasQuote = job.quotes.some(q => q.tradespersonId === currentUser?.id);
  const isLeadViewer = currentUser?.role === UserRole.TRADESPERSON && 
                      !job.assignedTradespersonId && 
                      (matchesExpertise(currentUser, job) || hasQuote);
  
  const handleSendMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!messageText.trim() || !selectedThreadId) return;
    
    const recipientId = isHomeowner ? selectedThreadId : job.homeownerId;
    const msgId = `m${Date.now()}`;

    const newMessage: Message = { 
      id: msgId, 
      senderId: currentUser!.id, 
      recipientId: recipientId,
      text: messageText, 
      timestamp: Date.now() 
    };

    updateJob({
      ...job,
      messages: [...job.messages, newMessage]
    });
    setMessageText('');
  };

  const handleSendQuote = async () => {
    if (!simpleQuote || isNaN(Number(simpleQuote))) return;
    
    const existingQuoteIndex = job.quotes.findIndex(q => q.tradespersonId === currentUser?.id);
    let updatedQuotes = [...job.quotes];
    
    const newQuote: Quote = {
      id: existingQuoteIndex >= 0 ? updatedQuotes[existingQuoteIndex].id : `q${Date.now()}`,
      tradespersonId: currentUser!.id,
      labor: Number(simpleQuote),
      materialsCost: 0,
      materialsMarkup: 0,
      description: 'Project Quote',
      status: 'PENDING'
    };

    if (existingQuoteIndex >= 0) {
      updatedQuotes[existingQuoteIndex] = newQuote;
    } else {
      updatedQuotes.push(newQuote);
    }

    updateJob({
      ...job,
      status: JobStatus.QUOTED,
      quotes: updatedQuotes
    });
    setSimpleQuote('');
  };

  const handleAcceptQuote = async (quote: Quote) => {
    updateJob({
      ...job,
      assignedTradespersonId: quote.tradespersonId,
      status: JobStatus.IN_PROGRESS,
      quotes: job.quotes.map(q => q.id === quote.id ? { ...q, status: 'ACCEPTED_FULL' } : { ...q, status: 'REJECTED' }) as Quote[]
    });
  };

  const handleProposeVariation = () => {
    if (!variationDesc || !variationLabor) return;
    updateJob({
      ...job,
      pendingVariation: {
        description: variationDesc,
        labor: Number(variationLabor)
      }
    });
    setShowVariationForm(false);
  };

  const handleAcceptVariation = () => {
    if (!job.pendingVariation) return;
    const { description, labor } = job.pendingVariation;
    
    // Update the active quote to reflect the new price
    const updatedQuotes = job.quotes.map(q => 
      q.tradespersonId === job.assignedTradespersonId ? { ...q, labor: labor } : q
    ) as Quote[];

    updateJob({
      ...job,
      description: description,
      quotes: updatedQuotes,
      pendingVariation: undefined
    });
  };

  const handleRejectVariation = () => {
    updateJob({
      ...job,
      pendingVariation: undefined
    });
  };

  const handleMarkAsComplete = () => {
    updateJob({
      ...job,
      status: JobStatus.COMPLETED
    });
  };

  const handleSubmitReview = () => {
    if (qualityRating === 0 || commRating === 0 || timelyRating === 0) {
      alert("Please provide a rating for all 3 categories before submitting.");
      return;
    }

    const review: Review = {
      quality: qualityRating,
      communication: commRating,
      timeliness: timelyRating,
      timestamp: Date.now()
    };

    addReview(job.id, review);
  };

  const handleDelete = () => {
    onDeleteJob(job.id);
    navigate('/jobs');
  };

  const formatStatus = (status: string) => {
    if (!status) return 'Unknown';
    return status.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
  };

  const getThreadParticipants = (j: Job) => {
    const ids = new Set<string>();
    j.messages.forEach(m => {
      if (m.senderId !== j.homeownerId) ids.add(m.senderId);
      if (m.recipientId !== j.homeownerId) ids.add(m.recipientId);
    });
    j.quotes.forEach(q => ids.add(q.tradespersonId));
    return Array.from(ids).map(id => users.find(u => u.id === id)).filter(u => !!u) as User[];
  };

  const renderActionRequiredContent = () => {
    if (isLeadViewer) {
      const myQuote = job.quotes.find(q => q.tradespersonId === currentUser?.id);
      return (
        <div className="space-y-4 animate-fade-in">
          {myQuote && (
            <div className="bg-stone-50 border border-stone-100 p-6 rounded-[2rem] text-center">
               <p className="text-[10px] font-black text-stone-400 uppercase tracking-widest mb-1">Your Quote</p>
               <p className="text-lg font-bold text-stone-900">£{myQuote.labor}</p>
            </div>
          )}
          <div className="bg-stone-50 border border-stone-100 p-6 rounded-[2rem] flex gap-3">
            <input 
              type="number" 
              placeholder={myQuote ? "Update Price" : "Enter Quote £"}
              className="flex-1 bg-white border border-stone-200 rounded-xl px-5 py-3 outline-none focus:border-salmon transition-colors text-stone-900 font-bold"
              value={simpleQuote}
              onChange={e => setSimpleQuote(e.target.value)}
            />
            <button 
              onClick={handleSendQuote}
              className="bg-salmon text-white px-6 py-3 rounded-xl font-black uppercase tracking-widest text-[10px]"
            >
              {myQuote ? 'Update' : 'Send'}
            </button>
          </div>
        </div>
      );
    }
    
    if (isHomeowner && job.status === JobStatus.QUOTED) {
      return (
        <div className="space-y-3 animate-fade-in">
          {job.quotes.map(q => {
            const tradesperson = users.find(u => u.id === q.tradespersonId);
            return (
              <div key={q.id} className="bg-stone-50 border border-stone-100 p-5 rounded-[1.5rem] flex justify-between items-center group">
                <div>
                   <Link to={`/profile/${q.tradespersonId}`} className="text-[10px] font-black text-stone-400 uppercase tracking-widest mb-0.5 hover:text-salmon transition-colors">{tradesperson?.name || 'Tradesperson'}</Link>
                   <div className="text-xl font-display font-black text-stone-900">£{q.labor}</div>
                </div>
                <button 
                  onClick={() => handleAcceptQuote(q)}
                  className="bg-salmon text-white px-6 py-2 rounded-xl font-black uppercase tracking-widest text-[10px] hover:scale-105 transition-transform"
                >
                  Hire
                </button>
              </div>
            );
          })}
        </div>
      );
    }
    
    if (job.status === JobStatus.IN_PROGRESS) {
      const acceptedQuote = job.quotes.find(q => q.status === 'ACCEPTED_FULL');
      return (
        <div className="bg-stone-50 p-10 rounded-[2.5rem] border border-stone-100 animate-fade-in space-y-8">
           {/* Pending Variation Alert for Homeowner */}
           {isHomeowner && job.pendingVariation && (
             <div className="bg-white p-8 rounded-[2rem] border-2 border-salmon shadow-xl animate-pulse-subtle">
                <span className="text-[9px] font-black text-salmon uppercase tracking-[0.2em] mb-4 block">New Variation Proposal</span>
                <div className="space-y-4">
                  <div>
                    <p className="text-[10px] font-black text-stone-400 uppercase tracking-widest mb-1">Proposed Scope</p>
                    <p className="text-sm font-medium italic text-stone-700">"{job.pendingVariation.description}"</p>
                  </div>
                  <div className="flex justify-between items-center bg-stone-50 p-4 rounded-xl">
                    <div>
                      <p className="text-[10px] font-black text-stone-400 uppercase tracking-widest">New Quote</p>
                      <p className="text-xl font-display font-black text-stone-900">£{job.pendingVariation.labor}</p>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={handleAcceptVariation} className="bg-salmon text-white px-6 py-2 rounded-lg font-black uppercase text-[9px] shadow-sm">Accept</button>
                      <button onClick={handleRejectVariation} className="bg-white border border-stone-100 text-stone-400 px-6 py-2 rounded-lg font-black uppercase text-[9px]">Reject</button>
                    </div>
                  </div>
                </div>
             </div>
           )}

           <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
             <div className="flex-1">
               <p className="text-[10px] font-black text-stone-400 uppercase tracking-widest mb-2">Ongoing Project Brief:</p>
               <p className="text-stone-600 font-medium italic leading-relaxed">"{job.description}"</p>
             </div>
             {acceptedQuote && (
               <div className="bg-white px-8 py-4 rounded-2xl border border-stone-100 shadow-sm text-center">
                  <p className="text-[9px] font-black text-stone-400 uppercase tracking-widest mb-1">Agreed Labor</p>
                  <p className="text-xl font-display font-black text-stone-900">£{acceptedQuote.labor}</p>
               </div>
             )}
           </div>

           {(isHomeowner || isAssignedTradesperson) && (
             <div className="space-y-4 pt-4 border-t border-stone-100">
               {isAssignedTradesperson && !showVariationForm && (
                 <button 
                  onClick={() => {
                    setShowVariationForm(true);
                    setVariationDesc(job.description);
                    setVariationLabor(String(acceptedQuote?.labor || ''));
                  }}
                  className="w-full bg-white text-stone-900 border-2 border-stone-100 py-4 rounded-xl font-black uppercase tracking-widest text-[9px] hover:border-salmon transition-colors mb-2"
                 >
                   Update scope and quote
                 </button>
               )}

               {isAssignedTradesperson && showVariationForm && (
                 <div className="bg-white p-8 rounded-3xl border border-stone-200 shadow-inner animate-slide-up space-y-6">
                    <div className="space-y-1">
                      <label className="text-[9px] font-black text-stone-300 uppercase tracking-widest ml-1">Proposed New Scope</label>
                      <textarea 
                        className="w-full bg-stone-50 border border-stone-100 rounded-xl p-4 text-xs font-medium focus:border-salmon outline-none h-32 resize-none"
                        value={variationDesc}
                        onChange={e => setVariationDesc(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] font-black text-stone-300 uppercase tracking-widest ml-1">New Labor Quote (£)</label>
                      <input 
                        type="number"
                        className="w-full bg-stone-50 border border-stone-100 rounded-xl p-4 text-xs font-medium focus:border-salmon outline-none"
                        value={variationLabor}
                        onChange={e => setVariationLabor(e.target.value)}
                      />
                    </div>
                    <div className="flex gap-3">
                      <button onClick={handleProposeVariation} className="flex-1 bg-salmon text-white py-3 rounded-lg font-black uppercase text-[9px] shadow-lg">Send proposal</button>
                      <button onClick={() => setShowVariationForm(false)} className="px-6 bg-white border border-stone-100 text-stone-400 rounded-lg font-black uppercase text-[9px]">Cancel</button>
                    </div>
                 </div>
               )}

               {!showVariationForm && (
                 <button 
                  onClick={handleMarkAsComplete}
                  className="w-full bg-stone-900 text-white py-5 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl hover:bg-stone-800 transition-all active:scale-[0.98]"
                 >
                  Mark as complete
                 </button>
               )}
             </div>
           )}
        </div>
      );
    }

    if (job.status === JobStatus.COMPLETED) {
      if (isHomeowner) {
        return (
          <div className="bg-white p-10 rounded-[2.5rem] border-2 border-salmon shadow-brickie animate-fade-in space-y-10">
             <div className="text-center md:text-left">
               <div className="flex items-center gap-4 mb-2">
                 <div className="w-12 h-12 bg-salmon/10 text-salmon rounded-full flex items-center justify-center text-2xl">✓</div>
                 <h3 className="text-3xl font-display font-black text-stone-900 uppercase tracking-tight">Project completed</h3>
               </div>
               <p className="text-sm text-stone-500 font-medium italic">Help others by rating your experience with the professional.</p>
             </div>
             
             <div className="space-y-8">
                <StarRating label="Job quality" value={qualityRating} onChange={setQualityRating} />
                <StarRating label="Communication" value={commRating} onChange={setCommRating} />
                <StarRating label="Was the entire job completed within the promised timeframe?" value={timelyRating} onChange={setTimelyRating} />
             </div>

             <button 
               onClick={handleSubmitReview}
               className="w-full bg-salmon text-white py-6 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl hover:bg-salmon-600 transition-all active:scale-[0.98] mt-4"
             >
               Submit Review & Finish
             </button>
          </div>
        );
      } else {
        return (
          <div className="bg-stone-50 p-10 rounded-[2.5rem] border border-stone-100 text-center animate-fade-in">
             <div className="w-16 h-16 bg-salmon/10 text-salmon rounded-full flex items-center justify-center text-3xl mx-auto mb-6">✓</div>
             <h3 className="text-xl font-display font-black text-stone-900 uppercase tracking-tight">Project completed</h3>
             <p className="text-xs text-stone-400 mt-2 italic">Awaiting final homeowner review and feedback.</p>
          </div>
        );
      }
    }

    if (job.status === JobStatus.PAID) {
      return (
        <div className="bg-stone-50 p-10 rounded-[2.5rem] border border-stone-100 text-center animate-fade-in">
           <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-3xl mx-auto mb-6">✓</div>
           <h3 className="text-xl font-display font-black text-stone-900 uppercase tracking-tight">Project Archived</h3>
           <p className="text-xs text-stone-400 mt-2 italic">Feedback submitted successfully. Thank you for using Brickie.</p>
        </div>
      );
    }

    return <div className="py-8 text-center text-stone-300 font-black uppercase tracking-widest text-[9px]">Awaiting next step</div>;
  };

  const participants = getThreadParticipants(job);
  const threadMessages = selectedThreadId ? job.messages.filter(m => 
    (m.senderId === selectedThreadId && m.recipientId === job.homeownerId) ||
    (m.senderId === job.homeownerId && m.recipientId === selectedThreadId)
  ) : [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in pb-20">
      <div className="lg:col-span-7 space-y-6">
        <div className="bg-white p-8 rounded-[3.5rem] border border-stone-200 shadow-brickie">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[9px] font-black text-salmon uppercase tracking-[0.3em] mb-1.5 block">Project Management</span>
              <h1 className="text-4xl font-display font-black text-stone-900 uppercase tracking-tighter leading-none">{job.title}</h1>
              <div className="mt-3 flex items-center gap-2">
                <span className="text-[8px] font-black text-stone-400 uppercase tracking-widest">{job.location}</span>
                <span className="w-1 h-1 bg-stone-200 rounded-full"></span>
                <span className="text-[8px] font-black text-stone-400 uppercase tracking-widest">{job.postcode.toUpperCase()}</span>
              </div>
            </div>
            <div className={`px-5 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm transition-colors ${job.status === JobStatus.COMPLETED || job.status === JobStatus.PAID ? 'bg-green-500 text-white' : 'bg-stone-50 text-stone-400'}`}>
              {formatStatus(job.status)}
            </div>
          </div>
        </div>

        {job.photoUrls && job.photoUrls.length > 0 && (
          <div className="bg-white p-8 rounded-[3.5rem] border border-stone-200 shadow-brickie">
            <h2 className="text-[10px] font-black text-stone-400 uppercase tracking-[0.3em] mb-6">Project Photos</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {job.photoUrls.map((url, idx) => (
                <div key={idx} className="aspect-square rounded-2xl overflow-hidden border border-stone-50 bg-stone-50">
                  <img src={url} className="w-full h-full object-cover" alt="" />
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="bg-white p-8 rounded-[3.5rem] border border-stone-200 shadow-brickie">
           <h2 className="text-2xl font-display font-black uppercase tracking-tighter mb-6 text-salmon">Workflow Action</h2>
           {renderActionRequiredContent()}
        </div>

        <div className="bg-white p-8 rounded-[3.5rem] border border-stone-200 shadow-brickie">
           <h2 className="text-2xl font-display font-black uppercase tracking-tighter text-salmon mb-4">Brief History</h2>
           <p className="text-stone-600 font-medium italic leading-relaxed bg-stone-50 p-6 rounded-2xl">"{job.description}"</p>
           
           {(isHomeowner || currentUser?.role === UserRole.ADMIN) && (
             <div className="pt-8 border-t border-stone-100 flex justify-center mt-8">
               <button 
                 onClick={handleDelete}
                 className="text-[10px] font-black text-stone-300 hover:text-rose-500 uppercase tracking-[0.2em] transition-colors active:scale-95"
               >
                 Delete Project
               </button>
             </div>
           )}
        </div>
      </div>

      <div className="lg:col-span-5 bg-white rounded-[3.5rem] border border-stone-200 shadow-brickie flex flex-col h-[700px] overflow-hidden sticky top-32">
        <div className="px-8 py-6 bg-stone-50 border-b border-stone-100">
           <h3 className="text-base font-bold text-stone-900 uppercase tracking-widest">Live Messenger</h3>
           {selectedThreadId ? (
             <div className="flex justify-between items-center mt-1">
               <span className="text-[9px] font-black text-stone-400 uppercase tracking-widest">Chat with {users.find(u => u.id === selectedThreadId)?.name}</span>
               {isHomeowner && <button onClick={() => setSelectedThreadId(null)} className="text-[9px] font-black text-salmon hover:underline">Switch Thread</button>}
             </div>
           ) : <p className="text-[9px] font-black text-stone-400 uppercase mt-1">Select a participant to chat</p>}
        </div>
        
        {!selectedThreadId ? (
          <div className="flex-1 overflow-y-auto p-4 space-y-2">
            {participants.map(p => (
              <button key={p.id} onClick={() => setSelectedThreadId(p.id)} className="w-full p-6 flex gap-4 items-center bg-stone-50/50 rounded-2xl hover:bg-white border border-transparent hover:border-stone-100 transition-all">
                <img src={p.avatarUrl} className="w-10 h-10 rounded-xl" />
                <div className="text-left"><p className="font-bold text-stone-900 uppercase text-xs">{p.name}</p><p className="text-[10px] text-stone-400 italic">Discussion Thread</p></div>
              </button>
            ))}
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto p-8 space-y-6 bg-stone-50/10">
              {threadMessages.map(msg => (
                <div key={msg.id} className={`flex flex-col ${msg.senderId === currentUser?.id ? 'items-end' : 'items-start'}`}>
                    <div className={`max-w-[85%] p-5 rounded-[1.8rem] text-sm ${msg.senderId === currentUser?.id ? 'bg-salmon text-white rounded-tr-none' : 'bg-white text-stone-800 border shadow-sm rounded-tl-none'}`}>
                      {msg.text}
                    </div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>
            <form onSubmit={handleSendMessage} className="p-6 bg-white border-t border-stone-100 flex gap-3">
              <input type="text" placeholder="Type message..." className="flex-1 bg-stone-50 border rounded-xl px-5 py-3 text-sm" value={messageText} onChange={e => setMessageText(e.target.value)} />
              <button type="submit" className="bg-stone-900 text-white px-6 py-3 rounded-xl font-black uppercase text-[9px]">Send</button>
            </form>
          </>
        )}
      </div>

      <style>{`
        @keyframes pulse-subtle {
          0%, 100% { border-color: rgba(233, 150, 122, 1); }
          50% { border-color: rgba(233, 150, 122, 0.4); }
        }
        .animate-pulse-subtle {
          animation: pulse-subtle 2s infinite ease-in-out;
        }
      `}</style>
    </div>
  );
};
