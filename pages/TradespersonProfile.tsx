
import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { User, Job, UserRole } from '../types';

interface TradespersonProfileProps {
  users: User[];
  jobs: Job[];
}

export const TradespersonProfile: React.FC<TradespersonProfileProps> = ({ users, jobs }) => {
  const { id } = useParams<{ id: string }>();
  const user = users.find(u => u.id === id);

  if (!user) {
    return <div className="text-center py-20 font-black text-stone-300 uppercase tracking-widest text-2xl">Profile Not Found</div>;
  }

  const completedJobsCount = jobs.filter(j => j.assignedTradespersonId === user.id && j.status === 'PAID').length;

  return (
    <div className="max-w-4xl mx-auto space-y-12 animate-fade-in">
      <Link to={-1 as any} className="inline-flex items-center gap-2 text-[10px] font-black text-stone-400 uppercase tracking-widest hover:text-salmon transition-colors">
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" /></svg>
        Back
      </Link>

      <div className="bg-white p-12 rounded-[3.5rem] border border-stone-200 shadow-brickie flex flex-col md:flex-row gap-12 items-center md:items-start text-center md:text-left">
        <img src={user.avatarUrl} alt={user.name} className="w-48 h-48 rounded-[3rem] object-cover shadow-xl border-4 border-white" />
        <div className="space-y-6 flex-1">
          <div>
            <div className="flex flex-col md:flex-row md:items-center gap-4 mb-2">
              <h1 className="text-4xl font-display font-black text-stone-900 uppercase tracking-tighter">{user.name}</h1>
              {user.isVerified && (
                <span className="bg-green-50 text-green-600 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest flex items-center gap-1 self-center">
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"></path></svg>
                  Verified
                </span>
              )}
            </div>
            <p className="text-salmon font-black text-xs uppercase tracking-[0.2em]">{user.tradeType || 'Professional Tradesperson'}</p>
          </div>

          <p className="text-stone-500 text-lg leading-relaxed italic">"{user.bio || 'Professional and reliable tradesperson dedicated to quality results.'}"</p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4">
             <div className="bg-stone-50 p-4 rounded-2xl border border-stone-100">
               <span className="block text-[8px] font-black text-stone-400 uppercase tracking-widest mb-1">Rating</span>
               <span className="text-xl font-display font-black text-stone-900">★ {user.rating || 'N/A'}</span>
             </div>
             <div className="bg-stone-50 p-4 rounded-2xl border border-stone-100">
               <span className="block text-[8px] font-black text-stone-400 uppercase tracking-widest mb-1">Projects</span>
               <span className="text-xl font-display font-black text-stone-900">{completedJobsCount}</span>
             </div>
             <div className="bg-stone-50 p-4 rounded-2xl border border-stone-100">
               <span className="block text-[8px] font-black text-stone-400 uppercase tracking-widest mb-1">Radius</span>
               <span className="text-xl font-display font-black text-stone-900">{user.radius || 10}km</span>
             </div>
             <div className="bg-stone-50 p-4 rounded-2xl border border-stone-100">
               <span className="block text-[8px] font-black text-stone-400 uppercase tracking-widest mb-1">Skills</span>
               <span className="text-xl font-display font-black text-stone-900">{user.skills?.length || 0}</span>
             </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white p-10 rounded-[3rem] border border-stone-200 shadow-brickie space-y-6">
           <h3 className="text-xl font-display font-black text-stone-900 uppercase tracking-tight">Specialisms</h3>
           <div className="flex flex-wrap gap-2">
             {user.skills?.map(skill => (
               <span key={skill} className="px-4 py-2 bg-stone-50 border border-stone-100 rounded-xl text-[10px] font-black uppercase tracking-widest text-stone-500">{skill}</span>
             ))}
           </div>
        </div>
        <div className="bg-white p-10 rounded-[3rem] border border-stone-200 shadow-brickie space-y-6">
           <h3 className="text-xl font-display font-black text-stone-900 uppercase tracking-tight">Location</h3>
           <p className="text-stone-500 font-medium">{user.location || 'London, UK'}</p>
           <div className="h-32 bg-stone-100 rounded-2xl flex items-center justify-center text-[10px] font-black uppercase tracking-widest text-stone-300">Map Simulation</div>
        </div>
      </div>
    </div>
  );
};
