
import React from 'react';
import { User, Job } from '../types';
import { Link } from 'react-router-dom';

interface CommunityProps {
  jobs: Job[];
}

export const Community: React.FC<CommunityProps> = ({ jobs }) => {
  const publicJobs = jobs.filter(j => j.isPublic);

  return (
    <div className="space-y-8">
      <div className="border-b border-stone-200 pb-6">
        <h1 className="text-3xl font-serif font-bold text-slate-900">Community Hub</h1>
        <p className="text-stone-500 mt-2">Explore projects shared by the community. Offer advice or find inspiration.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {publicJobs.length === 0 ? (
          <div className="col-span-full text-center py-20 bg-white rounded border border-stone-100">
            <p className="text-stone-400 italic font-serif">No public discussions yet. Be the first to share!</p>
          </div>
        ) : (
          publicJobs.map(job => (
            <Link to={`/jobs/${job.id}`} key={job.id} className="block group">
              <div className="bg-white rounded shadow-sm border border-stone-200 p-6 hover:border-brick-400 transition-all h-full flex flex-col hover:shadow-md">
                 <div className="flex justify-between items-start mb-2">
                    <h3 className="font-serif font-bold text-lg text-slate-900 group-hover:text-brick-600 truncate">{job.title}</h3>
                    <span className="bg-purple-50 text-purple-700 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">Public</span>
                 </div>
                 
                 <p className="text-sm text-stone-600 mt-2 line-clamp-3">{job.description}</p>
                 
                 <div className="mt-auto pt-4 flex justify-between items-center text-xs text-stone-400 font-medium">
                     <span>{job.communityComments?.length || 0} Comments</span>
                     <span>{new Date(job.postedDate).toLocaleDateString('en-GB')}</span>
                 </div>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
};
