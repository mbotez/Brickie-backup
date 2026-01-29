
import React, { useState } from 'react';
import { User, SupportTicket, UserRole } from '../types';

interface AdminProps {
  users: User[];
  tickets: SupportTicket[];
  verifyUser: (userId: string) => void;
  resolveTicket: (ticketId: string) => void;
}

export const Admin: React.FC<AdminProps> = ({ users, tickets, verifyUser, resolveTicket }) => {
  const pendingUsers = users.filter(u => u.role === UserRole.TRADESPERSON && !u.isVerified);
  const openTickets = tickets.filter(t => t.status === 'OPEN');
  
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const StatCard = ({ title, value, color }: { title: string; value: number | string; color: string }) => (
    <div className="bg-white p-8 rounded-[2.5rem] border border-stone-200 shadow-sm flex flex-col justify-center">
      <span className="text-[10px] font-black text-stone-400 uppercase tracking-widest mb-1">{title}</span>
      <span className={`text-4xl font-display font-black ${color}`}>{value}</span>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto space-y-12 pb-20 animate-fade-in">
      <div className="flex justify-between items-end border-b border-stone-200 pb-8">
        <div>
          <h1 className="text-4xl font-display font-black text-stone-900 uppercase tracking-tighter">Admin Console</h1>
          <p className="text-stone-500 font-medium italic mt-2">Manage network quality and resolve disputes.</p>
        </div>
        <div className="flex gap-4">
          <StatCard title="Pending Applications" value={pendingUsers.length} color="text-salmon" />
          <StatCard title="Open Tickets" value={openTickets.length} color="text-blue-500" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Verification Queue */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white rounded-[3rem] border border-stone-200 shadow-brickie overflow-hidden">
            <div className="px-10 py-6 border-b border-stone-100 bg-stone-50 flex justify-between items-center">
              <h2 className="text-xl font-display font-black text-stone-900 uppercase tracking-tight">Verification Queue</h2>
              <span className="text-[9px] font-black text-stone-400 uppercase tracking-widest">{pendingUsers.length} waiting</span>
            </div>
            
            {pendingUsers.length === 0 ? (
              <div className="p-20 text-center text-stone-300 font-black uppercase tracking-widest text-sm">All caught up!</div>
            ) : (
              <ul className="divide-y divide-stone-100">
                {pendingUsers.map(user => (
                  <li 
                    key={user.id} 
                    className={`p-10 transition-colors cursor-pointer hover:bg-stone-50/50 ${selectedUser?.id === user.id ? 'bg-salmon/5' : ''}`}
                    onClick={() => setSelectedUser(user)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-6">
                        <img src={user.avatarUrl} alt="" className="h-16 w-16 rounded-2xl object-cover grayscale-[20%]" />
                        <div>
                          <p className="text-lg font-bold text-stone-900">{user.name}</p>
                          <p className="text-[10px] text-salmon font-black uppercase tracking-widest mt-1">{user.tradeType || 'General Pro'}</p>
                          <p className="text-[9px] text-stone-400 font-bold uppercase tracking-widest mt-0.5">{user.location} • {user.postcode}</p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <span className="text-[8px] font-black text-stone-300 uppercase tracking-widest">Awaiting Review</span>
                        <div className="flex gap-2">
                           <button 
                            onClick={(e) => { e.stopPropagation(); setSelectedUser(user); }}
                            className="px-4 py-2 text-[9px] font-black text-stone-900 border-2 border-stone-100 rounded-lg uppercase tracking-widest hover:border-salmon transition-colors"
                          >
                            Details
                          </button>
                           <button 
                            onClick={(e) => { e.stopPropagation(); verifyUser(user.id); if(selectedUser?.id === user.id) setSelectedUser(null); }} 
                            className="px-4 py-2 text-[9px] font-black bg-salmon text-white rounded-lg uppercase tracking-widest shadow-lg hover:scale-105 transition-all"
                          >
                            Verify
                          </button>
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Selected User Detail Panel */}
        <div className="lg:col-span-4 sticky top-32 h-fit">
          {selectedUser ? (
            <div className="bg-white rounded-[3rem] border border-stone-200 shadow-brickie overflow-hidden animate-slide-up">
              <div className="p-10 space-y-8">
                <div className="text-center">
                  <img src={selectedUser.avatarUrl} className="w-24 h-24 rounded-[2rem] mx-auto border-4 border-white shadow-xl mb-4" />
                  <h3 className="text-xl font-display font-black text-stone-900 uppercase tracking-tight">{selectedUser.name}</h3>
                  <a href={`mailto:${selectedUser.email}`} className="text-[10px] text-stone-400 font-bold hover:text-salmon transition-colors">{selectedUser.email}</a>
                </div>

                <div className="space-y-6">
                  <div className="space-y-2">
                    <span className="text-[9px] font-black text-stone-300 uppercase tracking-widest block">Companies House Link</span>
                    {selectedUser.companiesHouseLink ? (
                      <a 
                        href={selectedUser.companiesHouseLink} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="text-xs font-bold text-salmon hover:underline truncate block p-4 bg-salmon/5 rounded-xl border border-salmon/10"
                      >
                        Visit Profile &rarr;
                      </a>
                    ) : (
                      <div className="p-4 bg-stone-50 text-stone-300 text-[9px] font-black uppercase tracking-widest rounded-xl text-center">Not Provided</div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <span className="text-[9px] font-black text-stone-300 uppercase tracking-widest block">Address Proof</span>
                      {selectedUser.proofOfAddressUrl ? (
                        <div className="aspect-square bg-stone-100 rounded-xl overflow-hidden group relative cursor-pointer border-2 border-stone-100 hover:border-salmon transition-all">
                           <img src={selectedUser.proofOfAddressUrl} className="w-full h-full object-cover" />
                           <div className="absolute inset-0 bg-stone-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <span className="text-[8px] font-black text-white uppercase tracking-widest">View Full</span>
                           </div>
                        </div>
                      ) : (
                        <div className="aspect-square bg-stone-50 rounded-xl flex items-center justify-center text-stone-200">
                          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                        </div>
                      )}
                    </div>
                    <div className="space-y-2">
                      <span className="text-[9px] font-black text-stone-300 uppercase tracking-widest block">ID Verification</span>
                      {selectedUser.proofOfIdentityUrl ? (
                        <div className="aspect-square bg-stone-100 rounded-xl overflow-hidden group relative cursor-pointer border-2 border-stone-100 hover:border-salmon transition-all">
                           <img src={selectedUser.proofOfIdentityUrl} className="w-full h-full object-cover" />
                           <div className="absolute inset-0 bg-stone-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <span className="text-[8px] font-black text-white uppercase tracking-widest">View Full</span>
                           </div>
                        </div>
                      ) : (
                        <div className="aspect-square bg-stone-50 rounded-xl flex items-center justify-center text-stone-200">
                          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm5 3a3 3 0 01-3 3H7a3 3 0 01-3-3v-1h10v1z" /></svg>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-stone-100 flex gap-4">
                  <button 
                    onClick={() => verifyUser(selectedUser.id)}
                    className="flex-1 bg-stone-900 text-white py-4 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-salmon transition-all shadow-lg"
                  >
                    Approve Pro
                  </button>
                  <button 
                    className="px-6 py-4 bg-white border border-stone-100 text-stone-300 rounded-xl text-[10px] font-black uppercase tracking-widest hover:text-rose-500 hover:border-rose-100 transition-all"
                  >
                    Reject
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-[3rem] border border-stone-200 border-dashed p-12 text-center text-stone-300 font-black uppercase tracking-widest text-xs flex flex-col items-center justify-center min-h-[400px]">
              <div className="w-16 h-16 bg-stone-50 rounded-full flex items-center justify-center mb-6">🔍</div>
              Select an application to review details
            </div>
          )}
        </div>
      </div>

      {/* Support Tickets Section */}
      <div className="bg-white rounded-[3rem] border border-stone-200 shadow-brickie overflow-hidden">
        <div className="px-10 py-6 border-b border-stone-100 bg-stone-50 flex justify-between items-center">
          <h2 className="text-xl font-display font-black text-stone-900 uppercase tracking-tight">Active Tickets & Disputes</h2>
          <span className="text-[9px] font-black text-stone-400 uppercase tracking-widest">{openTickets.length} open</span>
        </div>
        
        {openTickets.length === 0 ? (
          <div className="p-20 text-center text-stone-300 font-black uppercase tracking-widest text-sm">No active disputes. System healthy.</div>
        ) : (
          <ul className="divide-y divide-stone-100">
            {openTickets.map(ticket => (
              <li key={ticket.id} className="p-10 group">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <span className={`inline-flex items-center px-4 py-1.5 rounded-full text-[8px] font-black uppercase tracking-widest shadow-sm ${ticket.type === 'DISPUTE' ? 'bg-rose-500 text-white' : 'bg-blue-500 text-white'}`}>
                      {ticket.type}
                    </span>
                    <span className="text-[9px] text-stone-300 font-bold uppercase tracking-widest">Ticket ID: {ticket.id}</span>
                  </div>
                  <button 
                    onClick={() => resolveTicket(ticket.id)} 
                    className="text-[9px] font-black text-stone-400 hover:text-salmon uppercase tracking-widest group-hover:underline transition-all"
                  >
                    Mark Resolved &rarr;
                  </button>
                </div>
                <h3 className="text-xl font-display font-bold text-stone-900 tracking-tight">{ticket.subject}</h3>
                <p className="mt-2 text-sm text-stone-500 font-medium italic leading-relaxed">"{ticket.description}"</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};
