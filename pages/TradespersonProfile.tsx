
import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { User, Job, UserRole } from '../types';

interface TradespersonProfileProps {
  currentUser: User | null;
  users: User[];
  jobs: Job[];
  onUpdateUser: (user: User) => void;
}

export const TradespersonProfile: React.FC<TradespersonProfileProps> = ({ currentUser, users, jobs, onUpdateUser }) => {
  const { id } = useParams<{ id: string }>();
  const user = users.find(u => u.id === id);

  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState<'info' | 'reviews'>('info');
  const [formData, setFormData] = useState<Partial<User>>({});

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name,
        bio: user.bio,
        tradeType: user.tradeType,
        location: user.location,
        radius: user.radius,
        skills: user.skills || []
      });
    }
  }, [user, isEditing]);

  if (!user) {
    return <div className="text-center py-20 font-black text-stone-300 uppercase tracking-widest text-2xl">Profile Not Found</div>;
  }

  const isOwnProfile = currentUser?.id === user.id;
  const completedJobs = jobs.filter(j => j.assignedTradespersonId === user.id && (j.status === 'PAID' || j.status === 'COMPLETED'));
  
  const reviewedJobs = useMemo(() => {
    return jobs.filter(j => j.assignedTradespersonId === user.id && j.review).sort((a,b) => b.postedDate - a.postedDate);
  }, [jobs, user.id]);

  const handleSave = () => {
    onUpdateUser({ ...user, ...formData } as User);
    setIsEditing(false);
  };

  const inputClass = "w-full bg-stone-50 border border-stone-100 rounded-xl px-4 py-3 text-sm font-medium outline-none focus:ring-2 focus:ring-salmon/20 focus:border-salmon transition-all shadow-sm";

  return (
    <div className="max-w-4xl mx-auto space-y-12 animate-fade-in pb-20">
      <div className="flex justify-between items-center">
        <Link to="/directory" className="inline-flex items-center gap-2 text-[10px] font-black text-stone-400 uppercase tracking-widest hover:text-salmon transition-colors">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" /></svg>
          Back to Directory
        </Link>
        <div className="flex gap-2 sm:gap-4 overflow-x-auto no-scrollbar pb-2">
          <button 
            onClick={() => setActiveTab('info')}
            className={`px-4 sm:px-6 py-3 rounded-xl text-[9px] sm:text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${activeTab === 'info' ? 'bg-stone-900 text-white' : 'text-stone-400 hover:text-stone-900 bg-stone-50'}`}
          >
            Overview
          </button>
          <button 
            onClick={() => setActiveTab('reviews')}
            className={`px-4 sm:px-6 py-3 rounded-xl text-[9px] sm:text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${activeTab === 'reviews' ? 'bg-stone-900 text-white' : 'text-stone-400 hover:text-stone-900 bg-stone-50'}`}
          >
            Reviews ★
          </button>
          {isOwnProfile && !isEditing && activeTab === 'info' && (
            <button 
              onClick={() => setIsEditing(true)}
              className="bg-salmon text-white px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-salmon-600 transition-all shadow-lg ml-2"
            >
              Edit Profile
            </button>
          )}
        </div>
      </div>

      {activeTab === 'info' && (
        <div className="space-y-12 animate-fade-in">
          <div className="bg-white p-10 md:p-12 rounded-[3.5rem] border border-stone-200 shadow-brickie">
            {isEditing ? (
              <div className="space-y-8 animate-fade-in">
                  <div className="flex flex-col md:flex-row gap-8 items-start">
                    <div className="shrink-0">
                      <img src={user.avatarUrl} className="w-32 h-32 rounded-[2.5rem] object-cover border-4 border-white shadow-lg grayscale-[20%]" />
                    </div>
                    <div className="flex-1 space-y-6 w-full">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-[10px] font-black text-stone-300 uppercase tracking-widest ml-1">Full Name</label>
                          <input type="text" className={inputClass} value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-black text-stone-300 uppercase tracking-widest ml-1">Main Trade</label>
                          <input type="text" className={inputClass} value={formData.tradeType} onChange={e => setFormData({...formData, tradeType: e.target.value})} />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-black text-stone-300 uppercase tracking-widest ml-1">Bio</label>
                        <textarea className={`${inputClass} h-32 resize-none`} value={formData.bio} onChange={e => setFormData({...formData, bio: e.target.value})} />
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-4 pt-10">
                    <button onClick={handleSave} className="flex-1 bg-salmon text-white py-5 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl hover:bg-salmon-600 transition-colors">Save Changes</button>
                    <button onClick={() => setIsEditing(false)} className="px-10 bg-white text-stone-400 border border-stone-100 py-5 rounded-2xl font-black uppercase tracking-widest text-xs hover:text-stone-900 transition-colors">Cancel</button>
                  </div>
              </div>
            ) : (
              <div className="flex flex-col md:flex-row gap-12 items-center md:items-start text-center md:text-left animate-fade-in">
                <img src={user.avatarUrl} alt={user.name} className="w-48 h-48 rounded-[3rem] object-cover shadow-xl border-4 border-white" />
                <div className="space-y-6 flex-1">
                  <div>
                    <h1 className="text-4xl font-display font-black text-stone-900 uppercase tracking-tighter">{user.name}</h1>
                    <p className="text-salmon font-black text-xs uppercase tracking-[0.2em]">{user.tradeType || 'Professional Tradesperson'}</p>
                  </div>
                  <p className="text-stone-500 text-lg leading-relaxed italic">"{user.bio || 'Professional and reliable tradesperson dedicated to quality results.'}"</p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4">
                    <div className="bg-stone-50 p-4 rounded-2xl border border-stone-100">
                      <span className="block text-[8px] font-black text-stone-400 uppercase tracking-widest mb-1">Overall Rating</span>
                      <span className="text-xl font-display font-black text-stone-900">★ {user.rating ?? 'New'}</span>
                    </div>
                    <div className="bg-stone-50 p-4 rounded-2xl border border-stone-100">
                      <span className="block text-[8px] font-black text-stone-400 uppercase tracking-widest mb-1">Jobs Done</span>
                      <span className="text-xl font-display font-black text-stone-900">{completedJobs.length}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* New Skills Section */}
          <div className="bg-white p-10 md:p-12 rounded-[3.5rem] border border-stone-200 shadow-brickie">
             <h3 className="text-2xl font-display font-black text-stone-900 uppercase tracking-tighter mb-8">Professional Skills & Experience</h3>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               {user.skills && user.skills.length > 0 ? (
                 user.skills.map((skill, idx) => (
                   <div key={idx} className="bg-stone-50 p-6 rounded-2xl border border-stone-100 flex items-center gap-4">
                      <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-xl shadow-sm">🛠️</div>
                      <div>
                        <p className="text-xs font-black text-stone-900 uppercase tracking-widest">{skill}</p>
                      </div>
                   </div>
                 ))
               ) : (
                 <p className="text-stone-300 italic">No specific skills listed yet.</p>
               )}
             </div>
          </div>
        </div>
      )}

      {activeTab === 'reviews' && (
        <div className="bg-white p-10 md:p-12 rounded-[3.5rem] border border-stone-200 shadow-brickie animate-fade-in">
           <div className="flex justify-between items-center mb-10">
              <h2 className="text-3xl font-display font-black text-stone-900 uppercase tracking-tighter">Client Feedback</h2>
              <div className="text-[10px] font-black text-stone-300 uppercase tracking-widest">{reviewedJobs.length} total reviews</div>
           </div>

           {reviewedJobs.length === 0 ? (
             <div className="py-20 text-center space-y-4">
                <div className="text-4xl opacity-40 grayscale">★</div>
                <p className="text-stone-300 font-black uppercase tracking-widest text-sm">No reviews yet for this professional.</p>
             </div>
           ) : (
             <div className="space-y-8">
                {reviewedJobs.map(job => (
                  <div key={job.id} className="p-8 bg-stone-50 rounded-[2.5rem] border border-stone-100">
                    <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-6">
                       <div>
                          <span className="text-[8px] font-black text-stone-300 uppercase tracking-[0.2em]">{new Date(job.review!.timestamp).toLocaleDateString()}</span>
                          <h4 className="text-lg font-display font-black text-stone-900 uppercase tracking-tight">{job.title}</h4>
                       </div>
                       <div className="flex gap-2">
                          <div className="bg-white px-3 py-1.5 rounded-xl border border-stone-100 text-center">
                             <p className="text-[7px] font-black text-stone-300 uppercase tracking-widest">Quality</p>
                             <p className="text-xs font-black text-salmon">★{job.review!.quality}</p>
                          </div>
                          <div className="bg-white px-3 py-1.5 rounded-xl border border-stone-100 text-center">
                             <p className="text-[7px] font-black text-stone-300 uppercase tracking-widest">Comms</p>
                             <p className="text-xs font-black text-salmon">★{job.review!.communication}</p>
                          </div>
                          <div className="bg-white px-3 py-1.5 rounded-xl border border-stone-100 text-center">
                             <p className="text-[7px] font-black text-stone-300 uppercase tracking-widest">Timely</p>
                             <p className="text-xs font-black text-salmon">★{job.review!.timeliness}</p>
                          </div>
                       </div>
                    </div>
                    {job.review!.comment && (
                      <p className="text-stone-600 text-sm italic font-medium leading-relaxed">
                        "{job.review!.comment}"
                      </p>
                    )}
                  </div>
                ))}
             </div>
           )}
        </div>
      )}

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};
