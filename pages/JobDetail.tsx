
import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { User, UserRole, Job, JobStatus, Quote, FinancialRecord, Contract, ShopItem, Message } from '../types';
import { extractProductInfo } from '../services/geminiService';
import { supabase } from '../services/supabase';

interface JobDetailProps {
  currentUser: User | null;
  users: User[];
  jobs: Job[];
  updateJob: (job: Job) => void;
  addFinancialRecord: (record: FinancialRecord) => void;
}

export const JobDetail: React.FC<JobDetailProps> = ({ currentUser, users, jobs, updateJob, addFinancialRecord }) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [job, setJob] = useState<Job | undefined>(jobs.find(j => j.id === id));
  const [messageText, setMessageText] = useState('');
  const [simpleQuote, setSimpleQuote] = useState('');
  const [productUrl, setProductUrl] = useState('');
  const [isExtractingProduct, setIsExtractingProduct] = useState(false);
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const foundJob = jobs.find(j => j.id === id);
    if (foundJob) {
      setJob(foundJob);
      fetchMessages(foundJob.id);
    }
    
    if (foundJob && currentUser?.role === UserRole.TRADESPERSON) {
      setSelectedThreadId(currentUser.id);
    }
  }, [jobs, id, currentUser]);

  const fetchMessages = async (jobId: string) => {
    const { data } = await supabase.from('messages').select('*').eq('job_id', jobId).order('timestamp', { ascending: true });
    if (data) {
      setJob(prev => prev ? { ...prev, messages: data as Message[] } : prev);
    }
  };

  useEffect(() => {
    if (!id) return;

    const channel = supabase
      .channel(`job-chat-${id}`)
      .on('postgres_changes', { 
        event: 'INSERT', 
        schema: 'public', 
        table: 'messages',
        filter: `job_id=eq.${id}`
      }, (payload) => {
        const newMessage = payload.new as Message;
        setJob(prev => {
          if (!prev) return prev;
          if (prev.messages.some(m => m.id === newMessage.id)) return prev;
          return { ...prev, messages: [...prev.messages, newMessage] };
        });
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [id]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [job?.messages, selectedThreadId]);

  if (!job) return <div className="text-center py-20 font-black text-stone-300 uppercase tracking-widest text-2xl">Job Not Found</div>;

  const isHomeowner = currentUser?.id === job.homeownerId;
  const isAssignedTradesperson = job.assignedTradespersonId === currentUser?.id;
  
  // Tradesperson has access if:
  // 1. They are the assigned tradesperson
  // 2. The job is unassigned AND matches their expertise (tradeType or skills)
  // 3. They have already submitted a quote for it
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
  
  const hasAccess = isHomeowner || isAssignedTradesperson || isLeadViewer || currentUser?.role === UserRole.ADMIN;

  if (!currentUser) {
    return <div className="text-center py-20 font-black text-stone-300 uppercase tracking-widest text-2xl">Please Log In to view details</div>;
  }

  if (!hasAccess) {
    return (
      <div className="max-w-xl mx-auto text-center py-20 bg-white rounded-[3rem] border border-stone-100 shadow-brickie">
        <h2 className="text-3xl font-display font-black text-stone-900 uppercase tracking-tighter mb-4">Access Denied</h2>
        <p className="text-stone-500 font-medium italic mb-8">This job lead is either restricted to specific trades or has already been assigned.</p>
        <Link to="/browse" className="text-xs font-black text-salmon uppercase tracking-widest hover:underline">Return to Marketplace</Link>
      </div>
    );
  }

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!messageText.trim() || !selectedThreadId) return;
    
    const recipientId = isHomeowner ? selectedThreadId : job.homeownerId;
    const msgId = `m${Date.now()}`;

    const newMessage: Message & { job_id: string } = { 
      id: msgId, 
      senderId: currentUser.id, 
      recipientId: recipientId,
      job_id: job.id,
      text: messageText, 
      timestamp: Date.now() 
    };

    setJob(prev => prev ? { ...prev, messages: [...prev.messages, newMessage] } : prev);
    setMessageText('');

    const { error } = await supabase.from('messages').insert([newMessage]);
    if (error) console.error("Send Message Error:", error);
  };

  const handleSendQuote = async () => {
    if (!simpleQuote || isNaN(Number(simpleQuote))) return;
    
    const existingQuoteIndex = job.quotes.findIndex(q => q.tradespersonId === currentUser.id);
    let updatedQuotes = [...job.quotes];
    
    if (existingQuoteIndex >= 0) {
      updatedQuotes[existingQuoteIndex] = {
        ...updatedQuotes[existingQuoteIndex],
        labor: Number(simpleQuote),
        timestamp: Date.now()
      } as any;
    } else {
      updatedQuotes.push({
        id: `q${Date.now()}`,
        tradespersonId: currentUser.id,
        labor: Number(simpleQuote),
        materialsCost: 0,
        materialsMarkup: 0,
        description: 'Initial Quote',
        status: 'PENDING'
      } as Quote);
    }

    updateJob({
      ...job,
      status: JobStatus.QUOTED,
      quotes: updatedQuotes
    });
    setSimpleQuote('');
  };

  const handleAcceptQuote = (quote: Quote) => {
    const terms = `Scope: ${job.description}. The price includes labour and standard prep work.\n\nCost: £${quote.labor}\n\nPayment: full payment is due immediately upon satisfactory completion of the project`;
    
    const newContract: Contract = {
      id: `c${Date.now()}`,
      terms,
      signedByHomeowner: false,
      signedByTradesperson: false,
      timestamp: Date.now()
    };
    
    updateJob({
      ...job,
      assignedTradespersonId: quote.tradespersonId,
      status: JobStatus.CONTRACT_PENDING,
      contract: newContract,
      quotes: job.quotes.map(q => q.id === quote.id ? { ...q, status: 'ACCEPTED_FULL' } : { ...q, status: 'REJECTED' }) as Quote[]
    });
  };

  const handleHomeownerSign = () => {
    if (!job.contract || !job.assignedTradespersonId) return;
    updateJob({
      ...job,
      contract: { ...job.contract, signedByHomeowner: true },
      status: job.contract.signedByTradesperson ? JobStatus.CONTRACT_SIGNED : JobStatus.CONTRACT_PENDING
    });
    alert('Agreement signed by Homeowner.');
  };

  const handleMakeChanges = () => {
    updateJob({
      ...job,
      status: JobStatus.QUOTED,
      assignedTradespersonId: undefined,
      contract: undefined,
      quotes: job.quotes.map(q => ({ ...q, status: 'PENDING' })) as Quote[]
    });
  };

  const handleTradespersonSign = () => {
    if (!job.contract) return;
    updateJob({
      ...job,
      contract: { ...job.contract, signedByTradesperson: true },
      status: job.contract.signedByHomeowner ? JobStatus.CONTRACT_SIGNED : JobStatus.CONTRACT_PENDING,
    });
    alert('Agreement signed by Tradesperson.');
  };

  const handleAddProduct = async () => {
    if (!productUrl || isExtractingProduct) return;
    setIsExtractingProduct(true);
    try {
      const info = await extractProductInfo(productUrl);
      const newItem: ShopItem = {
        id: `p-${Date.now()}`,
        name: info.name,
        price: info.price,
        brand: '',
        color: '#F1F5F9',
        tag: 'Project Material',
        sourceUrl: productUrl
      };
      updateJob({
        ...job,
        associatedItems: [...(job.associatedItems || []), newItem]
      });
      setProductUrl('');
    } catch (err) {
      alert("Could not pull details. Try again.");
    } finally {
      setIsExtractingProduct(false);
    }
  };

  const handleUpdatePrice = (itemId: string, newPrice: string) => {
    if (!job.associatedItems) return;
    const updatedItems = job.associatedItems.map(item => 
      item.id === itemId ? { ...item, price: newPrice } : item
    );
    updateJob({
      ...job,
      associatedItems: updatedItems
    });
    setEditingPriceId(null);
  };

  const renderActionRequiredContent = () => {
    if (isLeadViewer) {
      const myQuote = job.quotes.find(q => q.tradespersonId === currentUser.id);
      return (
        <div className="space-y-6 animate-fade-in">
          {myQuote && (
            <div className="bg-stone-50 border border-stone-100 p-8 rounded-[2.5rem] text-center">
               <p className="text-[10px] font-black text-stone-400 uppercase tracking-widest mb-2">Current Bid</p>
               <p className="text-xl font-bold text-stone-900">You've quoted £{myQuote.labor} on this project.</p>
            </div>
          )}
          <div className="bg-stone-50 border border-stone-100 p-8 rounded-[2.5rem] flex gap-4">
            <input 
              type="number" 
              placeholder={myQuote ? "New Price" : "Quote Price"}
              className="flex-1 bg-white border border-stone-200 rounded-2xl px-6 py-4 outline-none focus:border-salmon transition-colors text-stone-900 font-bold"
              value={simpleQuote}
              onChange={e => setSimpleQuote(e.target.value)}
            />
            <button 
              onClick={handleSendQuote}
              className="bg-salmon text-white px-10 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px]"
            >
              {myQuote ? 'Update quote' : 'Send Quote'}
            </button>
          </div>
        </div>
      );
    }
    if (isHomeowner && job.status === JobStatus.QUOTED) {
      return (
        <div className="space-y-4 animate-fade-in">
          {job.quotes.map(q => {
            const tradesperson = users.find(u => u.id === q.tradespersonId);
            return (
              <div key={q.id} className="bg-stone-50 border border-stone-100 p-6 rounded-[2rem] flex justify-between items-center group">
                <div>
                   <Link to={`/profile/${q.tradespersonId}`} className="text-[10px] font-black text-stone-400 uppercase tracking-widest mb-1 hover:text-salmon transition-colors">Quote from {tradesperson?.name || 'Tradesperson'}</Link>
                   <div className="text-2xl font-display font-black text-stone-900">£{q.labor}</div>
                </div>
                <button 
                  onClick={() => handleAcceptQuote(q)}
                  className="bg-salmon text-white px-8 py-3 rounded-xl font-black uppercase tracking-widest text-[10px] hover:scale-105 transition-transform"
                >
                  Accept
                </button>
              </div>
            );
          })}
        </div>
      );
    }
    if (job.status === JobStatus.CONTRACT_PENDING && job.contract) {
      return (
        <div className="space-y-6 animate-fade-in">
          <div className="space-y-4">
            <h4 className="text-sm font-black text-stone-900 uppercase tracking-widest ml-4">Service Agreement</h4>
            <div className="bg-stone-50 p-10 rounded-[2.5rem] border border-stone-100 text-stone-500 text-sm leading-relaxed whitespace-pre-wrap italic">
              {job.contract.terms}
            </div>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {isHomeowner ? (
              <>
                <button 
                  onClick={handleHomeownerSign}
                  disabled={job.contract.signedByHomeowner}
                  className="w-full bg-salmon text-white py-5 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl hover:bg-salmon-600 transition-colors disabled:opacity-50"
                >
                  {job.contract.signedByHomeowner ? 'Signed by you' : 'Sign & Send'}
                </button>
                <button onClick={handleMakeChanges} className="w-full bg-stone-900 text-white py-5 rounded-2xl font-black uppercase tracking-widest text-[10px]">Cancel / Re-quote</button>
              </>
            ) : (
              <button 
                onClick={handleTradespersonSign}
                disabled={job.contract.signedByTradesperson}
                className="w-full bg-salmon text-white py-5 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl hover:bg-salmon-600 transition-colors disabled:opacity-50"
              >
                {job.contract.signedByTradesperson ? 'You have signed' : 'Sign Agreement'}
              </button>
            )}
          </div>
        </div>
      );
    }
    return <div className="py-10 text-center text-stone-300 font-black uppercase tracking-widest text-[10px]">No active actions</div>;
  };

  const getThreadParticipants = () => {
    const tradeIds = new Set<string>();
    job.messages.forEach(m => {
      if (m.senderId !== job.homeownerId) tradeIds.add(m.senderId);
      if (m.recipientId !== job.homeownerId) tradeIds.add(m.recipientId);
    });
    job.quotes.forEach(q => tradeIds.add(q.tradespersonId));
    
    return Array.from(tradeIds).map(id => users.find(u => u.id === id)).filter(u => !!u) as User[];
  };

  const getThreadMessages = (tradespersonId: string) => {
    return job.messages.filter(m => 
      (m.senderId === tradespersonId && m.recipientId === job.homeownerId) ||
      (m.senderId === job.homeownerId && m.recipientId === tradespersonId)
    );
  };

  const participants = getThreadParticipants();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 animate-fade-in">
      <div className="lg:col-span-2 space-y-12">
        <div className="bg-white p-12 rounded-[3.5rem] border border-stone-200 shadow-brickie">
          <div className="flex justify-between items-start mb-6">
            <div>
              <span className="text-[10px] font-black text-salmon uppercase tracking-[0.3em] mb-2 block">Brief</span>
              <h1 className="text-5xl font-display font-black text-stone-900 uppercase tracking-tighter leading-none">{job.title}</h1>
              <div className="mt-4 flex items-center gap-2">
                <span className="text-[9px] font-black text-stone-400 uppercase tracking-widest">{job.location}</span>
                <span className="w-1 h-1 bg-stone-200 rounded-full"></span>
                <span className="text-[9px] font-black text-stone-400 uppercase tracking-widest">{job.postcode.slice(0, 3).toUpperCase()}</span>
              </div>
            </div>
            <div className="px-4 py-1.5 rounded-full bg-stone-50 text-stone-400 text-[10px] font-black uppercase tracking-widest">
              {job.status.replace('_', ' ')}
            </div>
          </div>
          <p className="text-stone-500 text-lg leading-relaxed italic">"{job.description}"</p>
        </div>

        <div className="bg-white p-12 rounded-[3.5rem] border border-stone-200 shadow-brickie">
           <h2 className="text-3xl font-display font-black uppercase tracking-tighter mb-8 text-salmon">
             {job.status === JobStatus.QUOTED && isHomeowner ? 'Quotes' : 'Next Step'}
           </h2>
           {renderActionRequiredContent()}
        </div>

        <div className="bg-white p-12 rounded-[3.5rem] border border-stone-200 shadow-brickie space-y-8">
           <div className="flex justify-between items-center">
             <h2 className="text-3xl font-display font-black uppercase tracking-tighter text-salmon">Materials List</h2>
             {isExtractingProduct && (
               <div className="flex items-center gap-2 animate-pulse">
                 <div className="w-2 h-2 bg-salmon rounded-full"></div>
                 <span className="text-[9px] font-black text-salmon uppercase tracking-widest">Reading URL...</span>
               </div>
             )}
           </div>
           
           <div className="flex gap-4">
             <input 
               type="text" 
               placeholder="Paste a product link..."
               className="flex-1 bg-stone-50 border border-stone-200 rounded-2xl px-6 py-4 outline-none focus:border-salmon transition-colors text-stone-900"
               value={productUrl}
               onChange={e => setProductUrl(e.target.value)}
               disabled={isExtractingProduct}
             />
             <button 
               onClick={handleAddProduct}
               disabled={!productUrl || isExtractingProduct}
               className="bg-stone-900 text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] disabled:opacity-20 min-w-[120px]"
             >
               {isExtractingProduct ? 'Working...' : 'Add Link'}
             </button>
           </div>

           {job.associatedItems && job.associatedItems.length > 0 ? (
             <div className="space-y-4 pt-4">
               {job.associatedItems.map(item => (
                 <div key={item.id} className="bg-stone-50 rounded-[1.5rem] px-8 py-6 flex justify-between items-center border border-stone-100 hover:border-salmon group transition-all">
                    <div className="max-w-[70%]">
                       <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer" className="font-bold text-stone-900 text-sm truncate block hover:text-salmon transition-colors">{item.name}</a>
                       <p className="text-[10px] text-stone-400 font-bold uppercase tracking-widest mt-1">Project Material</p>
                    </div>
                    <div className="text-right">
                       <span onClick={() => setEditingPriceId(item.id)} className="text-xl font-display font-black text-stone-900 cursor-pointer hover:bg-stone-200 px-3 py-1 rounded-lg transition-colors">{item.price}</span>
                    </div>
                 </div>
               ))}
             </div>
           ) : <div className="py-12 text-center border-2 border-dashed border-stone-100 rounded-[2.5rem]"><p className="text-[10px] font-black text-stone-300 uppercase tracking-widest">No materials linked</p></div>}
        </div>
      </div>

      <div className="bg-white rounded-[3.5rem] border border-stone-200 shadow-brickie flex flex-col h-[750px] overflow-hidden sticky top-32">
        <div className="px-10 py-8 bg-stone-50 border-b border-stone-100 flex items-center justify-between">
             <div>
               <h3 className="text-lg font-bold text-stone-900 uppercase tracking-widest">Project Chat</h3>
               <p className="text-[10px] font-black text-stone-300 uppercase tracking-widest mt-1">
                 {selectedThreadId ? `Conversation with ${users.find(u => u.id === (isHomeowner ? selectedThreadId : job.homeownerId))?.name}` : 'Select a thread'}
               </p>
             </div>
             {selectedThreadId && isHomeowner && <button onClick={() => setSelectedThreadId(null)} className="text-[9px] font-black uppercase text-salmon hover:underline">Back to threads</button>}
        </div>
        
        {!selectedThreadId ? (
          <div className="flex-1 overflow-y-auto bg-stone-50/20">
            {participants.length === 0 ? <div className="h-full flex items-center justify-center p-12 text-center text-stone-300"><p className="text-xs font-black uppercase tracking-widest">No conversations started yet.</p></div> : (
              <div className="divide-y divide-stone-100">
                {participants.map(p => {
                  const threadMessages = getThreadMessages(p.id);
                  const lastMsg = threadMessages[threadMessages.length - 1];
                  return (
                    <button key={p.id} onClick={() => setSelectedThreadId(p.id)} className="w-full p-8 flex gap-6 items-center hover:bg-white transition-colors text-left group">
                      <img src={p.avatarUrl} alt="" className="w-14 h-14 rounded-2xl object-cover shadow-sm group-hover:scale-105 transition-transform" />
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-baseline mb-1"><h4 className="font-bold text-stone-900 uppercase tracking-tight truncate">{p.name}</h4></div>
                        <p className="text-xs text-stone-500 truncate italic">{lastMsg ? `"${lastMsg.text}"` : 'No messages yet...'}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto p-10 space-y-8 bg-stone-50/20">
              {getThreadMessages(selectedThreadId).map(msg => (
                <div key={msg.id} className={`flex flex-col ${msg.senderId === currentUser.id ? 'items-end' : 'items-start'}`}>
                    <div className={`max-w-[80%] p-6 rounded-[2rem] text-sm font-medium ${msg.senderId === currentUser.id ? 'bg-salmon text-white rounded-tr-none' : 'bg-white text-stone-800 border border-stone-50 rounded-tl-none shadow-sm'}`}>
                      {msg.text}
                    </div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>

            <form onSubmit={handleSendMessage} className="p-10 bg-white border-t border-stone-100 flex gap-4">
              <input type="text" placeholder="Type a message..." className="flex-1 bg-stone-50 border border-stone-100 rounded-2xl px-6 py-4 text-sm font-medium outline-none" value={messageText} onChange={e => setMessageText(e.target.value)} />
              <button type="submit" className="bg-stone-900 text-white px-6 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px]">Send</button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
