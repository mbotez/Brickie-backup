
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { User, Job, Message } from '../types';
import { Link } from 'react-router-dom';

interface MessagesProps {
  currentUser: User;
  jobs: Job[];
  users: User[];
  updateJob: (job: Job) => Promise<void>;
}

interface ChatThread {
  job: Job;
  otherUser: User;
  lastMessage?: Message;
}

export const Messages: React.FC<MessagesProps> = ({ currentUser, jobs, users, updateJob }) => {
  const [selectedThreadKey, setSelectedThreadKey] = useState<string | null>(null);
  const [messageText, setMessageText] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  const threads = useMemo(() => {
    const list: ChatThread[] = [];
    
    // Include all jobs where the user is "involved"
    const relevantJobs = jobs.filter(j => 
      j.homeownerId === currentUser.id || 
      j.assignedTradespersonId === currentUser.id ||
      j.messages.some(m => m.senderId === currentUser.id || m.recipientId === currentUser.id) ||
      j.quotes.some(q => q.tradespersonId === currentUser.id)
    );

    relevantJobs.forEach(job => {
      const participantIds = new Set<string>();
      
      // 1. Existing messages
      job.messages.forEach(m => {
        if (m.senderId !== currentUser.id) participantIds.add(m.senderId);
        if (m.recipientId !== currentUser.id) participantIds.add(m.recipientId);
      });
      
      // 2. Hire relationship (Homeowner <-> Assigned Pro)
      if (job.homeownerId === currentUser.id && job.assignedTradespersonId) {
        participantIds.add(job.assignedTradespersonId);
      }
      if (job.assignedTradespersonId === currentUser.id) {
        participantIds.add(job.homeownerId);
      }

      // 3. Quoting relationship (Homeowner <-> Quoting Pro)
      if (job.homeownerId === currentUser.id) {
        job.quotes.forEach(q => participantIds.add(q.tradespersonId));
      }

      participantIds.forEach(id => {
        const otherUser = users.find(u => u.id === id);
        if (otherUser) {
          const isDuplicate = list.some(t => t.job.id === job.id && t.otherUser.id === otherUser.id);
          if (isDuplicate) return;

          const threadMsgs = job.messages.filter(m => 
            (m.senderId === id && m.recipientId === currentUser.id) ||
            (m.senderId === currentUser.id && m.recipientId === id)
          ).sort((a,b) => b.timestamp - a.timestamp);

          list.push({
            job,
            otherUser,
            lastMessage: threadMsgs[0]
          });
        }
      });
    });

    return list.sort((a,b) => {
      const timeA = a.lastMessage?.timestamp || a.job.postedDate;
      const timeB = b.lastMessage?.timestamp || b.job.postedDate;
      return timeB - timeA;
    });
  }, [jobs, users, currentUser.id]);

  const activeThread = useMemo(() => {
    if (!selectedThreadKey) return null;
    return threads.find(t => `${t.job.id}-${t.otherUser.id}` === selectedThreadKey) || null;
  }, [threads, selectedThreadKey]);

  useEffect(() => {
    if (activeThread) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [activeThread?.job.messages]);

  const activeMessages = useMemo(() => {
    if (!activeThread) return [];
    return activeThread.job.messages.filter(m => 
      (m.senderId === activeThread.otherUser.id && m.recipientId === currentUser.id) ||
      (m.senderId === currentUser.id && m.recipientId === activeThread.otherUser.id)
    ).sort((a, b) => a.timestamp - b.timestamp);
  }, [activeThread, currentUser.id]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim() || !activeThread) return;

    const newMessage: Message = {
      id: `m${Date.now()}`,
      senderId: currentUser.id,
      recipientId: activeThread.otherUser.id,
      text: messageText,
      timestamp: Date.now()
    };

    await updateJob({
      ...activeThread.job,
      messages: [...activeThread.job.messages, newMessage]
    });

    setMessageText('');
  };

  return (
    <div className="max-w-7xl mx-auto h-[calc(100vh-12rem)] flex gap-8 animate-fade-in px-4">
      {/* Thread List Sidebar */}
      <div className="w-full md:w-96 flex flex-col bg-white rounded-[2.5rem] border border-stone-200 shadow-brickie overflow-hidden">
        <div className="p-8 border-b border-stone-100 bg-stone-50/50">
           <h2 className="text-xl font-display font-black text-stone-900 uppercase tracking-tight">Brickie Chat</h2>
           <p className="text-[10px] text-stone-400 font-bold uppercase tracking-widest mt-1">Centralised Messaging</p>
        </div>
        
        <div className="flex-1 overflow-y-auto no-scrollbar">
           {threads.length === 0 ? (
             <div className="p-20 text-center space-y-4">
                <div className="text-4xl">🏜️</div>
                <p className="text-[10px] font-black text-stone-300 uppercase tracking-widest">No conversations yet</p>
             </div>
           ) : (
             threads.map((thread) => {
               const key = `${thread.job.id}-${thread.otherUser.id}`;
               const isSelected = selectedThreadKey === key;
               return (
                 <button 
                   key={key}
                   onClick={() => setSelectedThreadKey(key)}
                   className={`w-full p-6 flex gap-4 items-center transition-all border-b border-stone-50 text-left hover:bg-stone-50 ${isSelected ? 'bg-salmon/5 border-l-4 border-l-salmon' : 'border-l-4 border-l-transparent'}`}
                 >
                   <img src={thread.otherUser.avatarUrl} className="w-12 h-12 rounded-xl object-cover shadow-sm" />
                   <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start">
                         <p className="text-sm font-bold text-stone-900 truncate">{thread.otherUser.name}</p>
                         <span className="text-[8px] font-black text-stone-300 uppercase shrink-0">
                           {thread.lastMessage ? new Date(thread.lastMessage.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                         </span>
                      </div>
                      <p className="text-[9px] font-black text-salmon uppercase tracking-widest truncate">{thread.job.title}</p>
                      <p className="text-xs text-stone-400 truncate mt-1 italic">{thread.lastMessage?.text || 'No messages yet'}</p>
                   </div>
                 </button>
               );
             })
           )}
        </div>
      </div>

      {/* Active Chat Window */}
      <div className="hidden md:flex flex-1 flex-col bg-white rounded-[2.5rem] border border-stone-200 shadow-brickie overflow-hidden relative">
        {activeThread ? (
          <>
            <div className="px-10 py-6 border-b border-stone-100 bg-stone-50/30 flex justify-between items-center">
               <div className="flex items-center gap-4">
                  <img src={activeThread.otherUser.avatarUrl} className="w-10 h-10 rounded-xl" />
                  <div>
                    <h3 className="text-base font-bold text-stone-900">{activeThread.otherUser.name}</h3>
                    <Link 
                      to={`/jobs/${activeThread.job.id}`}
                      className="text-[9px] font-black text-salmon uppercase tracking-[0.2em] hover:underline"
                    >
                      {activeThread.job.title} &rarr;
                    </Link>
                  </div>
               </div>
               <Link 
                 to={`/jobs/${activeThread.job.id}`}
                 className="text-[9px] font-black text-stone-400 hover:text-salmon uppercase tracking-widest border border-stone-100 px-4 py-2 rounded-lg transition-all"
               >
                 View Project Board
               </Link>
            </div>

            <div className="flex-1 overflow-y-auto p-10 space-y-6 no-scrollbar bg-stone-50/10">
               {activeMessages.length === 0 ? (
                 <div className="h-full flex flex-col items-center justify-center text-stone-300 font-black uppercase tracking-widest text-[10px] text-center">
                   No history here yet. Start the conversation about {activeThread.job.title}!
                 </div>
               ) : (
                 activeMessages.map(msg => {
                   const isMine = msg.senderId === currentUser.id;
                   return (
                     <div key={msg.id} className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
                        <div className={`max-w-[75%] p-5 rounded-[1.8rem] text-sm font-medium ${isMine ? 'bg-salmon text-white rounded-tr-none shadow-md' : 'bg-white text-stone-800 border shadow-sm rounded-tl-none'}`}>
                          {msg.text}
                        </div>
                        <span className="text-[8px] font-black text-stone-300 uppercase tracking-widest mt-1.5 px-2">
                           {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                     </div>
                   );
                 })
               )}
               <div ref={chatEndRef} />
            </div>

            <form onSubmit={handleSendMessage} className="p-8 border-t border-stone-100 bg-white flex gap-4">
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
                 className="bg-stone-900 text-white px-10 py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl disabled:opacity-50 transition-all hover:scale-[1.02] active:scale-[0.98]"
               >
                 Send
               </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-20 space-y-6">
             <div className="w-24 h-24 bg-stone-50 rounded-full flex items-center justify-center text-5xl animate-float">💬</div>
             <div className="space-y-2">
                <h3 className="text-2xl font-display font-black text-stone-900 uppercase tracking-tighter">Your Inbox</h3>
                <p className="text-stone-400 text-sm max-w-xs mx-auto italic">Select a conversation from the sidebar to start messaging.</p>
             </div>
          </div>
        )}
      </div>

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};
