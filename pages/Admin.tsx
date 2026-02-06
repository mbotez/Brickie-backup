
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { User, SupportTicket, UserRole, TicketResponse, Job } from '../types';

interface AdminProps {
  users: User[];
  tickets: SupportTicket[];
  jobs: Job[];
  verifyUser: (userId: string) => void;
  resolveTicket: (ticketId: string) => void;
  respondToTicket: (ticketId: string, response: TicketResponse) => void;
  adminUser: User;
}

export const Admin: React.FC<AdminProps> = ({ users, tickets, jobs, verifyUser, resolveTicket, respondToTicket, adminUser }) => {
  const navigate = useNavigate();
  const pendingUsers = users.filter(u => u.role === UserRole.TRADESPERSON && !u.isVerified);
  const openTickets = tickets.filter(t => t.status === 'OPEN');
  
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [adminResponseText, setAdminResponseText] = useState('');
  const [adminResponsePhotos, setAdminResponsePhotos] = useState<FileList | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedUser = useMemo(() => 
    users.find(u => u.id === selectedUserId) || null
  , [users, selectedUserId]);

  const selectedTicket = useMemo(() => 
    tickets.find(t => t.id === selectedTicketId) || null
  , [tickets, selectedTicketId]);

  const connectedJob = useMemo(() => 
    selectedTicket?.jobId ? jobs.find(j => j.id === selectedTicket.jobId) : null
  , [jobs, selectedTicket]);

  useEffect(() => {
    if (selectedTicket) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [selectedTicket?.responses, selectedTicketId]);

  const handleSendResponse = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!selectedTicket || (!adminResponseText.trim() && (!adminResponsePhotos || adminResponsePhotos.length === 0))) return;

    const photoUrls: string[] = [];
    if (adminResponsePhotos) {
      for (let i = 0; i < adminResponsePhotos.length; i++) {
        const file = adminResponsePhotos[i];
        if (file) {
          photoUrls.push(URL.createObjectURL(file as Blob));
        }
      }
    }

    const response: TicketResponse = {
      id: `res-${Date.now()}`,
      senderId: adminUser.id,
      text: adminResponseText,
      timestamp: Date.now(),
      photoUrls: photoUrls.length > 0 ? photoUrls : undefined
    };

    await respondToTicket(selectedTicket.id, response);
    setAdminResponseText('');
    setAdminResponsePhotos(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const StatCard = ({ title, value, color }: { title: string; value: number | string; color: string }) => (
    <div className="bg-white p-8 rounded-[2.5rem] border border-stone-200 shadow-sm flex flex-col justify-center min-w-[180px]">
      <span className="text-[10px] font-black text-stone-400 uppercase tracking-widest mb-1">{title}</span>
      <span className={`text-4xl font-display font-black ${color}`}>{value}</span>
    </div>
  );

  const getTicketUser = (userId: string) => users.find(u => u.id === userId);

  const inputClass = "w-full bg-white border border-stone-200 rounded-xl px-5 py-4 text-sm font-medium outline-none focus:border-salmon transition-all shadow-sm";

  return (
    <div className="max-w-7xl mx-auto space-y-12 pb-20 animate-fade-in px-4">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end border-b border-stone-200 pb-8 gap-6">
        <div>
          <h1 className="text-4xl font-display font-black text-stone-900 uppercase tracking-tighter leading-none">Admin Console</h1>
          <p className="text-stone-500 font-medium italic mt-4">Manage network quality and resolve support tickets.</p>
        </div>
        <div className="flex gap-4 w-full md:w-auto overflow-x-auto no-scrollbar pb-2">
          <StatCard title="Pending Pros" value={pendingUsers.length} color="text-salmon" />
          <StatCard title="Open Tickets" value={openTickets.length} color="text-blue-500" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Sidebar: Lists */}
        <div className="lg:col-span-4 space-y-8">
          {/* Professional Verifications List */}
          <div className="bg-white rounded-[2.5rem] border border-stone-200 shadow-brickie overflow-hidden">
            <div className="px-8 py-6 bg-stone-50 border-b border-stone-100 flex justify-between items-center">
              <h2 className="text-sm font-display font-black text-stone-900 uppercase tracking-tight">Verifications</h2>
              <span className="text-[8px] font-black text-stone-400 uppercase tracking-widest">{pendingUsers.length} pending</span>
            </div>
            
            <div className="max-h-[300px] overflow-y-auto no-scrollbar">
              {pendingUsers.length === 0 ? (
                <div className="p-10 text-center text-stone-300 font-black uppercase tracking-widest text-[10px]">All verified</div>
              ) : (
                pendingUsers.map(user => (
                  <button 
                    key={user.id} 
                    className={`w-full p-6 transition-all text-left flex items-center gap-4 border-b border-stone-50 ${selectedUserId === user.id ? 'bg-salmon/5 border-l-4 border-l-salmon' : 'border-l-4 border-l-transparent hover:bg-stone-50'}`}
                    onClick={() => { setSelectedUserId(user.id); setSelectedTicketId(null); }}
                  >
                    <img src={user.avatarUrl} alt="" className="h-10 w-10 rounded-xl object-cover grayscale-[20%]" />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-stone-900 truncate">{user.name}</p>
                      <p className="text-[9px] font-black text-salmon uppercase tracking-widest">{user.tradeType}</p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Support Tickets List */}
          <div className="bg-white rounded-[2.5rem] border border-stone-200 shadow-brickie overflow-hidden">
            <div className="px-8 py-6 bg-stone-50 border-b border-stone-100 flex justify-between items-center">
              <h2 className="text-sm font-display font-black text-stone-900 uppercase tracking-tight">Open Tickets</h2>
              <span className="text-[8px] font-black text-stone-400 uppercase tracking-widest">{openTickets.length} open</span>
            </div>
            
            <div className="max-h-[400px] overflow-y-auto no-scrollbar">
              {openTickets.length === 0 ? (
                <div className="p-10 text-center text-stone-300 font-black uppercase tracking-widest text-[10px]">Queue clear</div>
              ) : (
                openTickets.map(ticket => {
                  const user = getTicketUser(ticket.userId);
                  const isSelected = selectedTicketId === ticket.id;
                  return (
                    <button 
                      key={ticket.id} 
                      className={`w-full p-6 transition-all text-left flex flex-col gap-1 border-b border-stone-50 ${isSelected ? 'bg-blue-50/50 border-l-4 border-l-blue-500' : 'border-l-4 border-l-transparent hover:bg-stone-50'}`}
                      onClick={() => { setSelectedTicketId(ticket.id); setSelectedUserId(null); }}
                    >
                      <div className="flex justify-between items-start mb-1">
                        <span className="text-[8px] font-black text-stone-300 uppercase">{user?.name}</span>
                        <span className="text-[8px] font-black text-stone-400 uppercase shrink-0">#{ticket.id.slice(-4)}</span>
                      </div>
                      <p className="text-sm font-bold text-stone-900 truncate">{ticket.subject}</p>
                      <p className="text-xs text-stone-400 italic truncate">{ticket.description}</p>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Main: Details Pane */}
        <div className="lg:col-span-8 flex flex-col">
          {selectedUser ? (
            <div className="bg-white rounded-[3rem] p-12 border border-stone-200 shadow-brickie animate-slide-up h-full">
              <div className="flex justify-between items-start mb-10">
                <div className="flex gap-6 items-center">
                  <img src={selectedUser.avatarUrl} className="w-24 h-24 rounded-[2rem] object-cover shadow-xl" alt="" />
                  <div>
                    <h3 className="text-3xl font-display font-black text-stone-900 uppercase tracking-tighter leading-none">{selectedUser.name}</h3>
                    <p className="text-salmon font-black text-xs uppercase tracking-[0.2em] mt-2">{selectedUser.tradeType}</p>
                  </div>
                </div>
                <button onClick={() => verifyUser(selectedUser.id)} className="bg-green-600 text-white px-8 py-4 rounded-xl font-black uppercase text-[10px] shadow-lg hover:scale-105 transition-all">Approve Professional &rarr;</button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-6">
                  <h4 className="text-[10px] font-black text-stone-400 uppercase tracking-[0.3em] border-b border-stone-100 pb-2">Business Info</h4>
                  <div className="space-y-4">
                    <p className="text-sm"><strong>Location:</strong> {selectedUser.location} {selectedUser.postcode}</p>
                    <p className="text-sm"><strong>Phone:</strong> {selectedUser.phoneNumber || 'Not provided'}</p>
                    {selectedUser.companiesHouseLink && (
                      <a href={selectedUser.companiesHouseLink} target="_blank" rel="noreferrer" className="text-salmon font-bold text-xs underline block">Companies House Profile ↗</a>
                    )}
                  </div>
                </div>
                <div className="space-y-6">
                  <h4 className="text-[10px] font-black text-stone-400 uppercase tracking-[0.3em] border-b border-stone-100 pb-2">Verification Assets</h4>
                  <div className="grid grid-cols-2 gap-4">
                     <div className="aspect-square bg-stone-50 rounded-2xl flex items-center justify-center text-xs text-stone-400 text-center p-4 border border-stone-100 italic">ID Document Provided</div>
                     <div className="aspect-square bg-stone-50 rounded-2xl flex items-center justify-center text-xs text-stone-400 text-center p-4 border border-stone-100 italic">Address Proof Provided</div>
                  </div>
                </div>
              </div>
            </div>
          ) : selectedTicket ? (
            <div className="bg-white rounded-[3rem] border border-stone-200 shadow-brickie flex flex-col h-[700px] overflow-hidden animate-slide-up">
              <div className="px-10 py-8 bg-stone-50 border-b border-stone-100 flex justify-between items-center">
                <div className="flex-1">
                   <span className="text-[9px] font-black text-blue-500 uppercase tracking-widest">Support Case Manager</span>
                   <h3 className="text-xl font-display font-black text-stone-900 uppercase tracking-tight">{selectedTicket.subject}</h3>
                   {connectedJob && (
                     <Link to={`/jobs/${connectedJob.id}`} className="text-[9px] font-black text-salmon uppercase tracking-[0.2em] hover:underline mt-1 block">View Connected Project Board &rarr;</Link>
                   )}
                </div>
                <button onClick={() => resolveTicket(selectedTicket.id)} className="px-6 py-3 bg-white border border-stone-100 rounded-xl text-green-600 font-black text-[10px] uppercase shadow-sm hover:border-green-500">Close as Resolved</button>
              </div>

              <div className="flex-1 overflow-y-auto p-10 space-y-6 no-scrollbar bg-stone-50/10">
                 {/* Original Request Bubble */}
                 <div className="flex flex-col items-start mb-8">
                    <div className="max-w-[90%] p-8 rounded-[2.5rem] bg-white border border-stone-100 text-sm font-medium shadow-sm">
                      <p className="text-[8px] font-black text-stone-300 uppercase tracking-widest mb-3">User Request (from {getTicketUser(selectedTicket.userId)?.name})</p>
                      {selectedTicket.description}
                    </div>
                 </div>

                 {selectedTicket.responses && selectedTicket.responses.map(res => {
                   const isMe = res.senderId === adminUser.id;
                   return (
                     <div key={res.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                        <div className={`max-w-[80%] p-5 rounded-[1.8rem] text-sm font-medium ${isMe ? 'bg-stone-900 text-white rounded-tr-none' : 'bg-blue-500 text-white rounded-tl-none shadow-md'}`}>
                          {res.text}
                        </div>
                        <span className="text-[8px] font-black text-stone-300 uppercase tracking-widest mt-1.5 px-2">
                           {isMe ? 'Admin Team' : getTicketUser(res.senderId)?.name} • {new Date(res.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                     </div>
                   );
                 })}
                 <div ref={chatEndRef} />
              </div>

              <form onSubmit={handleSendResponse} className="p-8 bg-white border-t border-stone-100 flex gap-4 items-end">
                <div className="flex-1 space-y-3">
                  <input 
                    type="file" 
                    multiple 
                    className="hidden" 
                    id="admin-ticket-upload" 
                    ref={fileInputRef}
                    onChange={e => setAdminResponsePhotos(e.target.files)}
                  />
                  <textarea 
                    placeholder="Type official support response..." 
                    className="w-full bg-stone-50 border border-stone-200 rounded-2xl px-6 py-4 text-sm font-medium outline-none focus:border-salmon transition-all shadow-sm resize-none h-24"
                    value={adminResponseText}
                    onChange={e => setAdminResponseText(e.target.value)}
                  />
                </div>
                <button type="submit" className="bg-stone-900 text-white px-10 py-5 rounded-2xl font-black uppercase text-[10px] shadow-xl h-max mb-1">Send Reply</button>
              </form>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-20 bg-stone-50/50 rounded-[3rem] border border-dashed border-stone-200 opacity-60">
               <div className="text-6xl mb-6">🛡️</div>
               <h3 className="text-2xl font-display font-black text-stone-400 uppercase tracking-tighter">Selection Required</h3>
               <p className="text-stone-300 text-sm max-w-xs mx-auto italic">Select a verification request or support ticket from the sidebar to manage.</p>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};
