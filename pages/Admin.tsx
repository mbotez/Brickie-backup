
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, SupportTicket, UserRole, TicketResponse } from '../types';

interface AdminProps {
  users: User[];
  tickets: SupportTicket[];
  verifyUser: (userId: string) => void;
  resolveTicket: (ticketId: string) => void;
  respondToTicket: (ticketId: string, response: TicketResponse) => void;
  adminUser: User;
}

export const Admin: React.FC<AdminProps> = ({ users, tickets, verifyUser, resolveTicket, respondToTicket, adminUser }) => {
  const navigate = useNavigate();
  const pendingUsers = users.filter(u => u.role === UserRole.TRADESPERSON && !u.isVerified);
  const openTickets = tickets.filter(t => t.status === 'OPEN');
  
  // Use IDs to track selection so derived data updates when props change
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [adminResponseText, setAdminResponseText] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Derive current objects from props based on IDs
  const selectedUser = useMemo(() => 
    users.find(u => u.id === selectedUserId) || null
  , [users, selectedUserId]);

  const selectedTicket = useMemo(() => 
    tickets.find(t => t.id === selectedTicketId) || null
  , [tickets, selectedTicketId]);

  useEffect(() => {
    if (selectedTicket) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [selectedTicket?.responses]);

  const handleSendResponse = async () => {
    if (!selectedTicket || !adminResponseText.trim()) return;

    const response: TicketResponse = {
      id: `res-${Date.now()}`,
      senderId: adminUser.id,
      text: adminResponseText,
      timestamp: Date.now()
    };

    await respondToTicket(selectedTicket.id, response);
    setAdminResponseText('');
  };

  const StatCard = ({ title, value, color }: { title: string; value: number | string; color: string }) => (
    <div className="bg-white p-8 rounded-[2.5rem] border border-stone-200 shadow-sm flex flex-col justify-center">
      <span className="text-[10px] font-black text-stone-400 uppercase tracking-widest mb-1">{title}</span>
      <span className={`text-4xl font-display font-black ${color}`}>{value}</span>
    </div>
  );

  const getTicketUser = (userId: string) => users.find(u => u.id === userId);

  return (
    <div className="max-w-7xl mx-auto space-y-12 pb-20 animate-fade-in px-4">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end border-b border-stone-200 pb-8 gap-6">
        <div>
          <h1 className="text-4xl font-display font-black text-stone-900 uppercase tracking-tighter">Admin Console</h1>
          <p className="text-stone-500 font-medium italic mt-2">Manage network quality and resolve disputes.</p>
        </div>
        <div className="flex gap-4 w-full md:w-auto overflow-x-auto no-scrollbar pb-2">
          <StatCard title="Pending Applications" value={pendingUsers.length} color="text-salmon" />
          <StatCard title="Open Tickets" value={openTickets.length} color="text-blue-500" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Verification Queue & Active Tickets (Narrower List View) */}
        <div className="lg:col-span-5 space-y-8">
          <div className="bg-white rounded-[3rem] border border-stone-200 shadow-brickie overflow-hidden">
            <div className="px-8 py-6 bg-stone-50 border-b border-stone-100 flex justify-between items-center">
              <h2 className="text-lg font-display font-black text-stone-900 uppercase tracking-tight">Verification</h2>
              <span className="text-[8px] font-black text-stone-400 uppercase tracking-widest">{pendingUsers.length} pending</span>
            </div>
            
            {pendingUsers.length === 0 ? (
              <div className="p-10 text-center text-stone-300 font-black uppercase tracking-widest text-[10px]">All caught up!</div>
            ) : (
              <ul className="divide-y divide-stone-100 max-h-[300px] overflow-y-auto no-scrollbar">
                {pendingUsers.map(user => (
                  <li 
                    key={user.id} 
                    className={`p-6 transition-all cursor-pointer hover:bg-stone-50/50 ${selectedUserId === user.id ? 'bg-salmon/5 border-l-4 border-l-salmon' : 'border-l-4 border-l-transparent'}`}
                    onClick={() => { setSelectedUserId(user.id); setSelectedTicketId(null); }}
                  >
                    <div className="flex items-center gap-4">
                      <img src={user.avatarUrl} alt="" className="h-12 w-12 rounded-xl object-cover grayscale-[20%]" />
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-stone-900 truncate">{user.name}</p>
                        <p className="text-[9px] text-salmon font-black uppercase tracking-widest mt-0.5">{user.tradeType || 'General Pro'}</p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="bg-white rounded-[3rem] border border-stone-200 shadow-brickie overflow-hidden">
            <div className="px-8 py-6 bg-stone-50 border-b border-stone-100 flex justify-between items-center">
              <h2 className="text-lg font-display font-black text-stone-900 uppercase tracking-tight">Active Tickets</h2>
              <span className="text-[8px] font-black text-stone-400 uppercase tracking-widest">{openTickets.length} open</span>
            </div>
            
            {openTickets.length === 0 ? (
              <div className="p-10 text-center text-stone-300 font-black uppercase tracking-widest text-[10px]">No active support requests.</div>
            ) : (
              <ul className="divide-y divide-stone-100 max-h-[400px] overflow-y-auto no-scrollbar">
                {openTickets.map(ticket => {
                  const user = getTicketUser(ticket.userId);
                  return (
                    <li 
                      key={ticket.id} 
                      className={`p-6 transition-all cursor-pointer hover:bg-stone-50/50 ${selectedTicketId === ticket.id ? 'bg-blue-50/50 border-l-4 border-l-blue-500' : 'border-l-4 border-l-transparent'}`}
                      onClick={() => { setSelectedTicketId(ticket.id); setSelectedUserId(null); }}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`px-2 py-0.5 rounded-full text-[7px] font-black uppercase tracking-widest ${ticket.type === 'DISPUTE' ? 'bg-rose-500 text-white' : 'bg-blue-500 text-white'}`}>
                            {ticket.type}
                          </span>
                        </div>
                        <p className="text-sm font-bold text-stone-900 truncate">{ticket.subject}</p>
                        <p className="text-[10px] text-stone-400 font-bold uppercase tracking-widest mt-0.5 truncate">From: {user?.name || 'Unknown'}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>

        {/* Detail Panel (Wider Conversation View) */}
        <div className="lg:col-span-7 sticky top-32 h-[calc(100vh-10rem)] min-h-[500px]">
          {selectedUser ? (
            <div className="bg-white rounded-[3rem] border border-stone-200 shadow-brickie h-full overflow-hidden flex flex-col animate-slide-up">
              <div className="flex-1 overflow-y-auto p-10 space-y-8 no-scrollbar">
                <div className="text-center">
                  <img src={selectedUser.avatarUrl} className="w-24 h-24 rounded-[2rem] mx-auto border-4 border-white shadow-xl mb-4" />
                  <h3 className="text-xl font-display font-black text-stone-900 uppercase tracking-tight">{selectedUser.name}</h3>
                  <p className="text-[10px] text-stone-400 font-bold uppercase tracking-widest">{selectedUser.email}</p>
                </div>

                <div className="space-y-6">
                   <div>
                     <span className="text-[9px] font-black text-stone-300 uppercase tracking-widest block mb-2">Companies House</span>
                     <a href={selectedUser.companiesHouseLink} target="_blank" className="text-xs font-bold text-salmon underline block truncate">{selectedUser.companiesHouseLink || 'Not Provided'}</a>
                   </div>
                   <div className="grid grid-cols-2 gap-4">
                     <div>
                       <span className="text-[9px] font-black text-stone-300 uppercase tracking-widest block mb-2">Proof of Address</span>
                       <div className="aspect-square bg-stone-50 rounded-2xl overflow-hidden border border-stone-100">
                         {selectedUser.proofOfAddressUrl && <img src={selectedUser.proofOfAddressUrl} className="w-full h-full object-cover" />}
                       </div>
                     </div>
                     <div>
                       <span className="text-[9px] font-black text-stone-300 uppercase tracking-widest block mb-2">Identity Proof</span>
                       <div className="aspect-square bg-stone-50 rounded-2xl overflow-hidden border border-stone-100">
                         {selectedUser.proofOfIdentityUrl && <img src={selectedUser.proofOfIdentityUrl} className="w-full h-full object-cover" />}
                       </div>
                     </div>
                   </div>
                </div>
              </div>
              <div className="p-8 border-t border-stone-100 flex gap-4 bg-stone-50/50">
                <button onClick={() => { verifyUser(selectedUser.id); setSelectedUserId(null); }} className="flex-1 bg-stone-900 text-white py-4 rounded-xl font-black uppercase text-[10px] tracking-widest shadow-lg">Verify Pro</button>
                <button onClick={() => setSelectedUserId(null)} className="px-4 py-4 bg-white border border-stone-100 rounded-xl text-stone-300 font-black text-[10px] uppercase">Cancel</button>
              </div>
            </div>
          ) : selectedTicket ? (
            <div className="bg-white rounded-[3rem] border border-stone-200 shadow-brickie h-full flex flex-col animate-slide-up overflow-hidden">
               <div className="px-10 py-6 border-b border-stone-100 flex justify-between items-center bg-stone-50/50">
                 <div>
                   <span className="text-[9px] font-black text-salmon uppercase tracking-widest">Support Conversation</span>
                   <h3 className="text-base font-black text-stone-900 uppercase tracking-tight line-clamp-1">{selectedTicket.subject}</h3>
                 </div>
                 <button onClick={() => setSelectedTicketId(null)} className="text-stone-300 hover:text-stone-900 text-3xl leading-none">&times;</button>
               </div>

               <div className="flex-1 overflow-y-auto p-10 space-y-8 no-scrollbar bg-stone-50/20">
                  <div className="bg-white p-6 rounded-2xl border border-stone-100 shadow-sm">
                    <div className="flex justify-between items-start mb-2">
                       <p className="text-[10px] font-black text-stone-300 uppercase tracking-widest">Initial Request</p>
                       {selectedTicket.jobId && (
                         <button 
                           onClick={() => navigate(`/jobs/${selectedTicket.jobId}`)}
                           className="text-[9px] font-black text-salmon uppercase tracking-widest hover:underline flex items-center gap-1"
                         >
                           Inspect Project &rarr;
                         </button>
                       )}
                    </div>
                    <p className="text-xs text-stone-600 italic leading-relaxed">"{selectedTicket.description}"</p>
                    
                    {selectedTicket.photoUrls && selectedTicket.photoUrls.length > 0 && (
                      <div className="mt-4 grid grid-cols-4 gap-3">
                        {selectedTicket.photoUrls.map((url, idx) => (
                          <div key={idx} className="aspect-square rounded-lg overflow-hidden bg-stone-100 border border-stone-50 shadow-sm">
                            <img src={url} className="w-full h-full object-cover" />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="space-y-4">
                     {(selectedTicket.responses || []).map(res => {
                       const isSenderAdmin = res.senderId === adminUser.id;
                       return (
                         <div key={res.id} className={`flex flex-col ${isSenderAdmin ? 'items-end' : 'items-start'}`}>
                            <div className={`max-w-[85%] px-6 py-4 rounded-2xl text-sm font-medium ${isSenderAdmin ? 'bg-stone-900 text-white' : 'bg-white border border-stone-100 text-stone-800 shadow-sm'}`}>
                               {res.text}
                            </div>
                            <span className="text-[8px] font-black text-stone-300 uppercase tracking-widest mt-1.5 px-1">{isSenderAdmin ? 'Admin' : 'User'} • {new Date(res.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                         </div>
                       );
                     })}
                     <div ref={chatEndRef} />
                  </div>
               </div>

               <div className="p-8 border-t border-stone-100 space-y-4 bg-white">
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      placeholder="Type response..." 
                      className="flex-1 bg-stone-50 border border-stone-100 rounded-xl px-6 py-4 text-sm font-medium outline-none focus:border-salmon transition-colors shadow-sm"
                      value={adminResponseText}
                      onChange={e => setAdminResponseText(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleSendResponse()}
                    />
                    <button onClick={handleSendResponse} className="bg-salmon text-white px-8 py-4 rounded-xl font-black uppercase text-[10px] shadow-lg hover:scale-105 transition-transform">Send</button>
                  </div>
                  <button onClick={() => { resolveTicket(selectedTicket.id); setSelectedTicketId(null); }} className="w-full bg-stone-50 text-stone-400 hover:text-green-600 hover:bg-green-50 py-3 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all">Mark as Resolved</button>
               </div>
            </div>
          ) : (
            <div className="bg-white rounded-[3rem] border-4 border-stone-100 border-dashed p-12 text-center text-stone-300 font-black uppercase tracking-widest text-xs flex flex-col items-center justify-center h-full">
              <div className="w-16 h-16 bg-stone-50 rounded-full flex items-center justify-center mb-6">🔍</div>
              Select a task to review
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
