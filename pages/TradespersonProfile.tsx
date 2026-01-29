
import React, { useState, useEffect } from 'react';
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
  const reviewedJobs = completedJobs.filter(j => !!j.review);

  const calculateAvg = (category: 'quality' | 'communication' | 'timeliness') => {
    if (reviewedJobs.length === 0) return 0;
    const sum = reviewedJobs.reduce((acc, j) => acc + (j.review ? j.review[category] : 0), 0);
    return Number((sum / reviewedJobs.length).toFixed(1));
  };

  const ratings = {
    quality: calculateAvg('quality'),
    communication: calculateAvg('communication'),
    timeliness: calculateAvg('timeliness')
  };

  const handleSave = () => {
    onUpdateUser({ ...user, ...formData } as User);
    setIsEditing(false);
  };

  const handleSkillToggle = (skill: string) => {
    const currentSkills = formData.skills || [];
    if (currentSkills.includes(skill)) {
      setFormData({ ...formData, skills: currentSkills.filter(s => s !== skill) });
    } else {
      setFormData({ ...formData, skills: [...currentSkills, skill] });
    }
  };

  const tradeCategories = ['Painting', 'Plastering', 'Kitchen', 'Flooring', 'Tiling', 'Carpentry', 'Builder', 'Plumbing', 'Electrical'];

  const inputClass = "w-full bg-stone-50 border border-stone-100 rounded-xl px-4 py-3 text-sm font-medium outline-none focus:ring-2 focus:ring-salmon/20 focus:border-salmon transition-all shadow-sm";

  return (
    <div className="max-w-4xl mx-auto space-y-12 animate-fade-in pb-20">
      <div className="flex justify-between items-center">
        <Link to="/directory" className="inline-flex items-center gap-2 text-[10px] font-black text-stone-400 uppercase tracking-widest hover:text-salmon transition-colors">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" /></svg>
          Back to Directory
        </Link>
        {isOwnProfile && !isEditing && (
          <button 
            onClick={() => setIsEditing(true)}
            className="bg-stone-900 text-white px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-stone-800 transition-all shadow-lg"
          >
            Edit Profile
          </button>
        )}
      </div>

      <div className="bg-white p-12 rounded-[3.5rem] border border-stone-200 shadow-brickie">
        {isEditing ? (
          <div className="space-y-8 animate-fade-in">
             <div className="flex flex-col md:flex-row gap-8 items-start">
               <div className="relative group shrink-0">
                  <img src={user.avatarUrl} className="w-32 h-32 rounded-[2.5rem] object-cover border-4 border-white shadow-lg grayscale-[20%]" />
                  <div className="absolute inset-0 bg-black/40 rounded-[2.5rem] opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity cursor-pointer">
                    <span className="text-[8px] text-white font-black uppercase tracking-widest">Update</span>
                  </div>
               </div>
               <div className="flex-1 space-y-6 w-full">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-stone-300 uppercase tracking-widest ml-1">Full Name</label>
                      <input type="text" className={inputClass} value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-stone-300 uppercase tracking-widest ml-1">Main Trade</label>
                      <select className={inputClass} value={formData.tradeType} onChange={e => setFormData({...formData, tradeType: e.target.value})}>
                        {tradeCategories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                      </select>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-stone-300 uppercase tracking-widest ml-1">Professional Bio</label>
                    <textarea 
                      className={`${inputClass} h-32 resize-none`} 
                      value={formData.bio} 
                      onChange={e => setFormData({...formData, bio: e.target.value})}
                      placeholder="Tell potential clients about your experience and approach..."
                    />
                  </div>
               </div>
             </div>
             
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-stone-50">
                <div className="space-y-4">
                   <label className="text-[10px] font-black text-stone-300 uppercase tracking-widest ml-1">Skills & Services</label>
                   <div className="flex flex-wrap gap-2">
                     {tradeCategories.map(skill => (
                       <button 
                         key={skill} 
                         onClick={() => handleSkillToggle(skill)}
                         className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all ${formData.skills?.includes(skill) ? 'bg-salmon text-white border-salmon shadow-md' : 'bg-white text-stone-400 border-stone-100 hover:border-stone-200'}`}
                       >
                         {skill}
                       </button>
                     ))}
                   </div>
                </div>
                <div className="space-y-6">
                   <div className="space-y-1">
                      <label className="text-[10px] font-black text-stone-300 uppercase tracking-widest ml-1">Base Location</label>
                      <input type="text" className={inputClass} value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} placeholder="e.g. South West London" />
                   </div>
                   <div className="space-y-3">
                      <div className="flex justify-between items-end">
                        <label className="text-[10px] font-black text-stone-300 uppercase tracking-widest ml-1">Service Radius</label>
                        <span className="text-xl font-display font-black text-salmon">{formData.radius}km</span>
                      </div>
                      <input type="range" min="1" max="50" className="w-full accent-salmon" value={formData.radius} onChange={e => setFormData({...formData, radius: parseInt(e.target.value)})} />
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
                <div className="flex flex-col md:flex-row md:items-center gap-4 mb-2">
                  <h1 className="text-4xl font-display font-black text-stone-900 uppercase tracking-tighter">{user.name}</h1>
                  {user.isVerified && (
                    <span className="bg-green-50 text-green-600 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest flex items-center gap-1 self-center">
                      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"></path></svg>
                      Verified Professional
                    </span>
                  )}
                </div>
                <p className="text-salmon font-black text-xs uppercase tracking-[0.2em]">{user.tradeType || 'Professional Tradesperson'}</p>
              </div>

              <p className="text-stone-500 text-lg leading-relaxed italic">"{user.bio || 'Professional and reliable tradesperson dedicated to quality results.'}"</p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4">
                <div className="bg-stone-50 p-4 rounded-2xl border border-stone-100">
                  <span className="block text-[8px] font-black text-stone-400 uppercase tracking-widest mb-1">Overall</span>
                  <span className="text-xl font-display font-black text-stone-900">★ {user.rating || '5.0'}</span>
                </div>
                <div className="bg-stone-50 p-4 rounded-2xl border border-stone-100">
                  <span className="block text-[8px] font-black text-stone-400 uppercase tracking-widest mb-1">Completed</span>
                  <span className="text-xl font-display font-black text-stone-900">{completedJobs.length}</span>
                </div>
                <div className="bg-stone-50 p-4 rounded-2xl border border-stone-100">
                  <span className="block text-[8px] font-black text-stone-400 uppercase tracking-widest mb-1">Radius</span>
                  <span className="text-xl font-display font-black text-stone-900">{user.radius || 10}km</span>
                </div>
                <div className="bg-stone-50 p-4 rounded-2xl border border-stone-100">
                  <span className="block text-[8px] font-black text-stone-400 uppercase tracking-widest mb-1">Location</span>
                  <span className="text-xs font-display font-black text-stone-900 truncate block">{user.location || 'London'}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white p-10 rounded-[3rem] border border-stone-200 shadow-brickie space-y-8">
           <h3 className="text-xl font-display font-black text-stone-900 uppercase tracking-tight">Expertise Breakdown</h3>
           {reviewedJobs.length > 0 ? (
             <div className="space-y-6">
                {[
                  { label: 'Job Quality', val: ratings.quality },
                  { label: 'Communication', val: ratings.communication },
                  { label: 'Timeliness', val: ratings.timeliness },
                ].map(r => (
                  <div key={r.label} className="flex justify-between items-center bg-stone-50 p-4 rounded-2xl">
                     <span className="text-[10px] font-black text-stone-400 uppercase tracking-widest">{r.label}</span>
                     <span className="font-display font-black text-stone-900 text-lg">★ {r.val || '0.0'}</span>
                  </div>
                ))}
             </div>
           ) : (
             <div className="bg-stone-50 p-8 rounded-2xl text-center">
                <p className="text-stone-300 text-[10px] font-black uppercase tracking-widest italic">Awaiting first verified review</p>
             </div>
           )}
        </div>
        <div className="bg-white p-10 rounded-[3rem] border border-stone-200 shadow-brickie space-y-6">
           <h3 className="text-xl font-display font-black text-stone-900 uppercase tracking-tight">Specialisms</h3>
           <div className="flex flex-wrap gap-2">
             {user.skills?.map(skill => (
               <span key={skill} className="px-4 py-2 bg-stone-50 border border-stone-100 rounded-xl text-[10px] font-black uppercase tracking-widest text-stone-500">{skill}</span>
             ))}
           </div>
        </div>
      </div>
    </div>
  );
};
