
import React, { useState } from 'react';
import { Job, User, JobStatus } from '../types';
import { Link } from 'react-router-dom';

interface AdminJobsProps {
  jobs: Job[];
  users: User[];
}

export const AdminJobs: React.FC<AdminJobsProps> = ({ jobs, users }) => {
  const [filter, setFilter] = useState<JobStatus | 'ALL'>('ALL');

  const filteredJobs = jobs.filter(j => filter === 'ALL' || j.status === filter);

  const getHomeowner = (id: string) => users.find(u => u.id === id);
  const getPro = (id?: string) => id ? users.find(u => u.id === id) : null;

  const statusColors: Record<string, string> = {
    [JobStatus.OPEN]: 'bg-blue-50 text-blue-600 border-blue-100',
    [JobStatus.IN_PROGRESS]: 'bg-amber-50 text-amber-600 border-amber-100',
    [JobStatus.COMPLETED]: 'bg-green-50 text-green-600 border-green-100',
    [JobStatus.PAID]: 'bg-stone-900 text-white border-transparent',
    [JobStatus.QUOTED]: 'bg-purple-50 text-purple-600 border-purple-100',
  };

  return (
    <div className="space-y-12 animate-fade-in pb-20 px-4">
      <div className="border-b border-stone-200 pb-8">
        <h1 className="text-4xl font-display font-black text-stone-900 uppercase tracking-tighter">List of jobs</h1>
        <p className="text-stone-500 font-medium italic mt-2">Oversee all platform activity and project progress.</p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-4 no-scrollbar">
        {['ALL', ...Object.values(JobStatus)].map(s => (
          <button 
            key={s} 
            onClick={() => setFilter(s as any)}
            className={`px-5 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest whitespace-nowrap transition-all border ${filter === s ? 'bg-stone-900 text-white border-stone-900' : 'bg-white text-stone-400 border-stone-100 hover:border-salmon'}`}
          >
            {s.replace(/_/g, ' ')}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-[2.5rem] border border-stone-200 shadow-brickie overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-stone-50 border-b border-stone-100">
                <th className="px-8 py-6 text-[10px] font-black text-stone-400 uppercase tracking-widest">Project</th>
                <th className="px-8 py-6 text-[10px] font-black text-stone-400 uppercase tracking-widest">Homeowner</th>
                <th className="px-8 py-6 text-[10px] font-black text-stone-400 uppercase tracking-widest">Status</th>
                <th className="px-8 py-6 text-[10px] font-black text-stone-400 uppercase tracking-widest">Activity</th>
                <th className="px-8 py-6 text-[10px] font-black text-stone-400 uppercase tracking-widest text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-50">
              {filteredJobs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-8 py-20 text-center text-stone-300 font-black uppercase tracking-widest text-xs">No jobs match this filter.</td>
                </tr>
              ) : (
                filteredJobs.map(job => {
                  const homeowner = getHomeowner(job.homeownerId);
                  const pro = getPro(job.assignedTradespersonId);
                  
                  return (
                    <tr key={job.id} className="hover:bg-stone-50/50 transition-colors group">
                      <td className="px-8 py-6">
                        <div className="space-y-1">
                          <p className="text-sm font-bold text-stone-900">{job.title}</p>
                          <p className="text-[9px] font-black text-salmon uppercase tracking-widest">{job.category} • {job.postcode}</p>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-3">
                           <img src={homeowner?.avatarUrl} className="w-8 h-8 rounded-lg object-cover bg-stone-100" />
                           <p className="text-xs font-bold text-stone-700">{homeowner?.name}</p>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                         <span className={`px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest border ${statusColors[job.status] || 'bg-stone-50 text-stone-400 border-stone-100'}`}>
                           {job.status.replace(/_/g, ' ')}
                         </span>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex flex-col gap-1">
                          <span className="text-[9px] font-black text-stone-400 uppercase tracking-widest">{job.messages.length} Messages</span>
                          <span className="text-[9px] font-black text-stone-400 uppercase tracking-widest">{job.quotes.length} Quotes</span>
                        </div>
                      </td>
                      <td className="px-8 py-6 text-right">
                        <Link 
                          to={`/jobs/${job.id}`}
                          className="text-[10px] font-black text-salmon uppercase tracking-widest hover:underline opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          Inspect &rarr;
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
