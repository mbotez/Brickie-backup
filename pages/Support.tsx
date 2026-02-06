
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { User, SupportTicket, Job, TicketResponse } from '../types';
import { Link } from 'react-router-dom';

interface SupportProps {
  currentUser: User;
  tickets: SupportTicket[];
  jobs: Job[];
  users: User[];
  addSupportTicket: (ticket: SupportTicket) => Promise<void>;
  respondToTicket: (ticketId: string, response: TicketResponse) => void;
}

export const Support: React.FC<SupportProps> = ({ currentUser, tickets, jobs, users, addSupportTicket, respondToTicket }) => {
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [responseText, setResponseText] = useState('');
  const [responsePhotos, setResponsePhotos] = useState<FileList | null>(null);
  const [isNewTicketModalOpen, setIsNewTicketModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // New Ticket Form State
  const [newSubject, setNewSubject] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [selectedJobId, setSelectedJobId] = useState<string>('');

  const userTickets = useMemo(() => {
    return tickets
      .filter(t => t.userId === currentUser.id)
      .sort((a, b) => {
        const timeA = a.responses && a.responses.length > 0 ? a.responses[a.responses.length - 1].timestamp : 0;
        const timeB = b.responses && b.responses.length > 0 ? b.responses[b.responses.length - 1].timestamp : 0;
        return timeB - timeA;
      });
  }, [tickets, currentUser.id]);

  const activeTicket = useMemo(() => {
    return userTickets.find(t => t.id === selectedTicketId) || null;
  }, [userTickets, selectedTicketId]);

  useEffect(() => {
    if (activeTicket) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [activeTicket?.responses]);

  const handleSendResponse = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!responseText.trim() && (!responsePhotos || responsePhotos.length === 0)) || !activeTicket) return;

    const photoUrls: string[] = [];
    if (responsePhotos) {
      for (let i = 0; i < responsePhotos.length; i++) {
        const file = responsePhotos[i];
        if (file) {
          photoUrls.push(URL.createObjectURL(file as Blob));
        }
      }
    }

    const response: TicketResponse = {
      id: `res-${Date.now()}`,
      senderId: currentUser.id,
      text: responseText,
      timestamp: Date.now(),
      photoUrls: photoUrls.length > 0 ? photoUrls : undefined
    };

    await respondToTicket(activeTicket.id, response);
    setResponseText('');
    setResponsePhotos(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubject.trim() || !newDescription.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const newTicket: SupportTicket = {
        id: `t-${Date.now()}`,
        userId: currentUser.id,
        jobId: selectedJobId || undefined,
        subject: newSubject,
        description: newDescription,
        status: 'OPEN',
        type: 'SUPPORT',
        responses: []
      };

      await addSupportTicket(newTicket);
      setIsNewTicketModalOpen(false);
      setNewSubject('');
      setNewDescription('');
      setSelectedJobId('');
      setSelectedTicketId(newTicket.id);
    } finally {
      setIsSubmitting(false);
    }
  };

  const myJobs = useMemo(() => {
    return jobs.filter(j => j.homeownerId === currentUser.id || j.assignedTradespersonId === currentUser.id);
  }, [jobs, currentUser.id]);

  const inputClass = "w-full bg-stone-50 border border-stone-200 rounded-xl px-5 py-4 text-sm font-medium outline-none focus:border-salmon transition-all shadow-sm";

  return (
    <div className="max-w-7xl mx-auto h-[calc(100vh-12rem)] flex gap-8 animate-fade-in px-4">
      {/* Sidebar: Ticket List */}
      <div className="w-full md:w-96 flex flex-col bg-white rounded-[2.5rem] border border-stone-200 shadow-brickie overflow-hidden">
        <div className="p-8 border-b border-stone-100 bg-stone-50/50 flex justify-between items-center">
          <div>
            <h2 className="text-xl font-display font-black text-stone-900 uppercase tracking-tight">Help & Support</h2>
            <p className="text-[10px] text-stone-400 font-bold uppercase tracking-widest mt-1">Manage your tickets</p>
          </div>
          <button 
            onClick={() => setIsNewTicketModalOpen(true)}
            className="w-10 h-10 bg-salmon text-white rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform text-2xl font-light"
          >
            +
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto no-scrollbar">
          {userTickets.length === 0 ? (
            <div className="p-20 text-center space-y-4">
              <div className="text-4xl">🛠️</div>
              <p className="text-[10px] font-black text-stone-300 uppercase tracking-widest">No support tickets found</p>
              <button 
                onClick={() => setIsNewTicketModalOpen(true)}
                className="text-xs font-black text-salmon uppercase tracking-widest hover:underline"
              >
                Raise a ticket
              </button>
            </div>
          ) : (
            userTickets.map((ticket) => {
              const isSelected = selectedTicketId === ticket.id;
              const lastMsg = ticket.responses && ticket.responses.length > 0 
                ? ticket.responses[ticket.responses.length - 1] 
                : { text: ticket.description, timestamp: ticket.id.split('-')[1] };

              return (
                <button 
                  key={ticket.id}
                  onClick={() => setSelectedTicketId(ticket.id)}
                  className={`w-full p-6 flex flex-col gap-1 transition-all border-b border-stone-50 text-left hover:bg-stone-50 ${isSelected ? 'bg-salmon/5 border-l-4 border-l-salmon' : 'border-l-4 border-l-transparent'}`}
                >
                  <div className="flex justify-between items-start mb-1">
                    <span className={`px-2 py-0.5 rounded-full text-[7px] font-black uppercase tracking-widest ${ticket.status === 'OPEN' ? 'bg-amber-100 text-amber-600' : 'bg-green-100 text-green-600'}`}>
                      {ticket.status}
                    </span>
                    <span className="text-[8px] font-black text-stone-300 uppercase shrink-0">
                      {new Date(Number(lastMsg.timestamp)).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-stone-900 truncate">{ticket.subject}</p>
                  <p className="text-[9px] font-black text-stone-400 uppercase tracking-widest truncate">ID: {ticket.id}</p>
                  <p className="text-xs text-stone-400 truncate mt-1 italic">{lastMsg.text}</p>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Main: Chat Window */}
      <div className="hidden md:flex flex-1 flex-col bg-white rounded-[2.5rem] border border-stone-200 shadow-brickie overflow-hidden relative">
        {activeTicket ? (
          <>
            <div className="px-10 py-6 border-b border-stone-100 bg-stone-50/30 flex justify-between items-center">
              <div>
                <span className="text-[9px] font-black text-salmon uppercase tracking-[0.2em]">{activeTicket.status === 'OPEN' ? 'Active Support Case' : 'Closed Ticket'}</span>
                <h3 className="text-base font-bold text-stone-900">{activeTicket.subject}</h3>
              </div>
              {activeTicket.jobId && (
                <Link 
                  to={`/jobs/${activeTicket.jobId}`}
                  className="text-[9px] font-black text-stone-400 hover:text-salmon uppercase tracking-widest border border-stone-100 px-4 py-2 rounded-lg transition-all"
                >
                  View Related Project
                </Link>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-10 space-y-6 no-scrollbar bg-stone-50/10">
              {/* Initial Request Bubble */}
              <div className="flex flex-col items-start">
                <div className="max-w-[85%] p-6 rounded-[2rem] bg-white border border-stone-100 text-sm font-medium shadow-sm">
                  <p className="text-[8px] font-black text-stone-300 uppercase tracking-widest mb-2">Original Request</p>
                  {activeTicket.description}
                  {activeTicket.photoUrls && activeTicket.photoUrls.length > 0 && (
                    <div className="mt-4 grid grid-cols-2 gap-2">
                      {activeTicket.photoUrls.map((url, idx) => (
                        <a key={idx} href={url} target="_blank" rel="noreferrer" className="aspect-video rounded-lg overflow-hidden border border-stone-100 bg-stone-50">
                          <img src={url} className="w-full h-full object-cover" alt="" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Responses */}
              {activeTicket.responses && activeTicket.responses.map(res => {
                const isMine = res.senderId === currentUser.id;
                return (
                  <div key={res.id} className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
                    <div className={`max-w-[75%] p-5 rounded-[1.8rem] text-sm font-medium ${isMine ? 'bg-stone-900 text-white rounded-tr-none' : 'bg-salmon text-white rounded-tl-none shadow-md'}`}>
                      {res.text}
                      {res.photoUrls && res.photoUrls.length > 0 && (
                        <div className="mt-3 grid grid-cols-1 gap-2">
                          {res.photoUrls.map((url, idx) => (
                            <a key={idx} href={url} target="_blank" rel="noreferrer" className="aspect-video rounded-xl overflow-hidden border border-white/20">
                              <img src={url} className="w-full h-full object-cover" alt="" />
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                    <span className="text-[8px] font-black text-stone-300 uppercase tracking-widest mt-1.5 px-2">
                      {isMine ? 'Me' : 'Brickie Support'} • {new Date(res.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                );
              })}
              <div ref={chatEndRef} />
            </div>

            {activeTicket.status === 'OPEN' && (
              <div className="p-8 border-t border-stone-100 bg-white space-y-4">
                {responsePhotos && responsePhotos.length > 0 && (
                  <div className="flex gap-2 p-2 bg-stone-50 rounded-xl border border-stone-100 animate-fade-in">
                    {Array.from(responsePhotos).map((file, i) => (
                      <div key={i} className="w-12 h-12 rounded-lg bg-stone-200 flex items-center justify-center text-[10px] font-black text-stone-500 overflow-hidden">
                        <img src={URL.createObjectURL(file as Blob)} className="w-full h-full object-cover" alt="" />
                      </div>
                    ))}
                    <button onClick={() => setResponsePhotos(null)} className="ml-auto p-2 text-stone-300 hover:text-salmon text-xl">&times;</button>
                  </div>
                )}
                <form onSubmit={handleSendResponse} className="flex gap-4">
                  <input 
                    type="file" 
                    multiple 
                    className="hidden" 
                    id="support-response-upload" 
                    ref={fileInputRef}
                    onChange={e => setResponsePhotos(e.target.files)}
                    accept="image/*"
                  />
                  <label 
                    htmlFor="support-response-upload" 
                    className="w-14 h-14 bg-stone-50 border border-stone-100 rounded-2xl flex items-center justify-center text-xl cursor-pointer hover:bg-stone-100 transition-colors shadow-sm"
                  >
                    📸
                  </label>
                  <input 
                    type="text" 
                    placeholder="Type a message to support..." 
                    className="flex-1 bg-stone-50 border border-stone-200 rounded-2xl px-6 py-4 text-sm font-medium outline-none focus:border-salmon transition-all shadow-sm"
                    value={responseText}
                    onChange={e => setResponseText(e.target.value)}
                  />
                  <button 
                    type="submit"
                    disabled={!responseText.trim() && (!responsePhotos || responsePhotos.length === 0)}
                    className="bg-stone-900 text-white px-10 py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl disabled:opacity-50 transition-all hover:scale-[1.02] active:scale-[0.98]"
                  >
                    Send
                  </button>
                </form>
              </div>
            )}
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-20 space-y-6">
            <div className="w-24 h-24 bg-stone-50 rounded-full flex items-center justify-center text-5xl animate-float">💡</div>
            <div className="space-y-2">
              <h3 className="text-2xl font-display font-black text-stone-900 uppercase tracking-tighter">Support Inbox</h3>
              <p className="text-stone-400 text-sm max-w-xs mx-auto italic">Select a ticket to view conversation or raise a new one.</p>
            </div>
            <button 
              onClick={() => setIsNewTicketModalOpen(true)}
              className="bg-salmon text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl hover:scale-105 transition-transform"
            >
              Raise a New Ticket
            </button>
          </div>
        )}
      </div>

      {/* New Ticket Modal */}
      {isNewTicketModalOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-stone-900/60 backdrop-blur-md" onClick={() => !isSubmitting && setIsNewTicketModalOpen(false)}></div>
          <div className="relative bg-white rounded-[3rem] shadow-2xl w-full max-w-lg p-10 animate-slide-up">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-display font-bold text-stone-900 uppercase tracking-tight text-salmon">Raise a Support Ticket</h2>
              <button onClick={() => !isSubmitting && setIsNewTicketModalOpen(false)} className="text-stone-300 hover:text-stone-900 text-4xl leading-none font-light">&times;</button>
            </div>

            <form onSubmit={handleCreateTicket} className="space-y-6">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">Related Project (Optional)</label>
                <select 
                  className={inputClass}
                  value={selectedJobId}
                  onChange={e => setSelectedJobId(e.target.value)}
                >
                  <option value="">General Support / No Specific Project</option>
                  {myJobs.map(job => (
                    <option key={job.id} value={job.id}>
                      {job.title} ({new Date(job.postedDate).toLocaleDateString()})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">Subject</label>
                <input 
                  type="text" 
                  required
                  placeholder="Brief summary of the issue..." 
                  className={inputClass}
                  value={newSubject}
                  onChange={e => setNewSubject(e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">Description</label>
                <textarea 
                  required
                  className="w-full bg-stone-50 border border-stone-200 rounded-xl px-6 py-4 text-sm font-medium outline-none focus:border-salmon h-40 resize-none"
                  placeholder="Please provide as much detail as possible..."
                  value={newDescription}
                  onChange={e => setNewDescription(e.target.value)}
                />
              </div>

              <button 
                type="submit"
                disabled={isSubmitting || !newSubject.trim() || !newDescription.trim()}
                className="w-full bg-salmon text-white py-5 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl hover:scale-105 transition-transform disabled:opacity-50"
              >
                {isSubmitting ? 'Creating...' : 'Submit Support Ticket'}
              </button>
            </form>
          </div>
        </div>
      )}

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        @keyframes slideUp { from { opacity: 0; transform: translateY(40px); } to { opacity: 1; transform: translateY(0); } }
        .animate-slide-up { animation: slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
      `}</style>
    </div>
  );
};
