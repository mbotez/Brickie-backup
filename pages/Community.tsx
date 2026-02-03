
import React, { useState } from 'react';
import { User, Job, JobStatus } from '../types';
import { Link } from 'react-router-dom';

interface CommunityProps {
  jobs: Job[];
  currentUser: User | null;
  addJob?: (job: Job) => void;
}

export const Community: React.FC<CommunityProps> = ({ jobs, currentUser, addJob }) => {
  const [isAsking, setIsAsking] = useState(false);
  const [questionText, setQuestionText] = useState('');
  const [selectedPhotos, setSelectedPhotos] = useState<FileList | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const publicJobs = jobs.filter(j => j.isPublic);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setSelectedPhotos(e.target.files);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionText.trim()) return;

    setIsSubmitting(true);

    const photoUrls: string[] = [];
    if (selectedPhotos) {
      for (let i = 0; i < selectedPhotos.length; i++) {
        photoUrls.push(URL.createObjectURL(selectedPhotos[i]));
      }
    }

    if (addJob) {
      const newPost: Job = {
        id: `comm-${Date.now()}`,
        // Use undefined for guest posts. 
        // App.tsx handleAddJob will convert this to null for the database.
        homeownerId: currentUser?.id || '', 
        title: questionText.slice(0, 40) + (questionText.length > 40 ? '...' : ''),
        description: questionText,
        location: currentUser?.location || 'London',
        postcode: currentUser?.postcode || 'SW1',
        urgency: 'SOON',
        category: 'Community Advice',
        status: JobStatus.OPEN,
        postedDate: Date.now(),
        messages: [],
        quotes: [],
        isPublic: true,
        photoUrls: photoUrls.length > 0 ? photoUrls : undefined,
        communityComments: []
      };
      
      addJob(newPost);
    }

    // Reset and close
    setQuestionText('');
    setSelectedPhotos(null);
    setIsAsking(false);
    setIsSubmitting(false);
  };

  const inputClass = "w-full bg-stone-50 border border-stone-200 rounded-2xl p-5 focus:ring-2 focus:ring-salmon/20 focus:border-salmon outline-none transition-all text-base font-medium shadow-sm resize-none";

  return (
    <div className="space-y-12 animate-fade-in pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end border-b border-stone-200 pb-8 gap-6">
        <div>
          <h1 className="text-4xl md:text-5xl font-display font-black text-stone-900 uppercase tracking-tighter">Community Hub</h1>
          <p className="text-lg text-stone-500 mt-2 font-medium italic">Explore projects shared by the community. Offer advice or find inspiration.</p>
        </div>
        <button 
          onClick={() => setIsAsking(true)}
          className="bg-salmon text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl hover:scale-105 transition-transform"
        >
          Ask a question +
        </button>
      </div>

      <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-3">
        {publicJobs.length === 0 ? (
          <div className="col-span-full text-center py-32 bg-white rounded-[3rem] border-2 border-dashed border-stone-100 flex flex-col items-center justify-center">
            <div className="w-16 h-16 bg-stone-50 rounded-full flex items-center justify-center text-3xl mb-4">🏜️</div>
            <p className="text-stone-300 font-black uppercase tracking-widest text-sm">No public discussions yet. Be the first to share!</p>
          </div>
        ) : (
          publicJobs.sort((a,b) => b.postedDate - a.postedDate).map(job => (
            <Link to={`/jobs/${job.id}`} key={job.id} className="group bg-white rounded-[2.5rem] p-8 border border-stone-100 shadow-sm hover:shadow-brickie hover:-translate-y-1 transition-all flex flex-col">
              <div className="flex justify-between items-start mb-4">
                <span className="bg-stone-50 text-stone-400 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border border-stone-100">
                  {job.category}
                </span>
                <span className="text-[9px] font-bold text-stone-300 uppercase tracking-widest">
                  {new Date(job.postedDate).toLocaleDateString('en-GB')}
                </span>
              </div>
              
              <h3 className="font-display font-bold text-xl text-stone-900 uppercase tracking-tight group-hover:text-salmon transition-colors line-clamp-1 mb-3">
                {job.title}
              </h3>

              {job.photoUrls && job.photoUrls.length > 0 && (
                <div className="mb-4 aspect-video rounded-2xl overflow-hidden border border-stone-50 bg-stone-100">
                  <img src={job.photoUrls[0]} className="w-full h-full object-cover" alt="" />
                </div>
              )}
              
              <p className="text-sm text-stone-500 font-medium italic leading-relaxed line-clamp-3 flex-1">
                "{job.description}"
              </p>
              
              <div className="mt-8 pt-6 border-t border-stone-50 flex justify-between items-center">
                <span className="text-[10px] font-black text-stone-300 uppercase tracking-widest">
                  {job.communityComments?.length || 0} Comments
                </span>
                <span className="text-[10px] font-black text-salmon uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
                  Join Discussion &rarr;
                </span>
              </div>
            </Link>
          ))
        )}
      </div>

      {/* Ask Question Modal */}
      {isAsking && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-stone-900/60 backdrop-blur-md" onClick={() => !isSubmitting && setIsAsking(false)}></div>
          <div className="relative w-full max-w-2xl bg-white rounded-[3rem] shadow-2xl animate-slide-up overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-10 border-b border-stone-100 flex justify-between items-center shrink-0">
               <div>
                  <span className="text-[10px] font-black text-salmon uppercase tracking-[0.3em] mb-1.5 block">Community Advice</span>
                  <h3 className="text-2xl font-display font-black text-stone-900 uppercase tracking-tight">Ask the experts</h3>
               </div>
               <button onClick={() => !isSubmitting && setIsAsking(false)} className="text-stone-300 hover:text-stone-600 text-4xl font-light none">&times;</button>
            </div>

            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-10 space-y-8 no-scrollbar">
              <div className="space-y-4">
                <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">Your Question or Project Brief</label>
                <textarea 
                  required
                  placeholder="What are you working on? Any specific problems or advice you're looking for?"
                  className={`${inputClass} h-48`}
                  value={questionText}
                  onChange={(e) => setQuestionText(e.target.value)}
                />
              </div>

              <div className="space-y-4">
                <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">Optional: Attach Photos</label>
                <div className="relative">
                  <input 
                    type="file" 
                    multiple 
                    id="comm-photo-upload" 
                    className="hidden" 
                    onChange={handlePhotoChange}
                    accept="image/*"
                  />
                  <label 
                    htmlFor="comm-photo-upload" 
                    className="flex flex-col items-center justify-center gap-4 p-12 bg-stone-50 border-2 border-dashed border-stone-200 rounded-[2.5rem] cursor-pointer hover:border-salmon hover:bg-white transition-all group"
                  >
                    <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-3xl group-hover:scale-110 transition-transform shadow-sm">📸</div>
                    <p className="text-sm font-bold text-stone-900">
                      {selectedPhotos && selectedPhotos.length > 0 ? `${selectedPhotos.length} photos selected` : 'Upload photos for better advice'}
                    </p>
                    <p className="text-[10px] font-black text-salmon uppercase tracking-widest opacity-60">Click to browse gallery</p>
                  </label>
                </div>
              </div>

              {!currentUser && (
                <div className="p-6 bg-salmon/5 border border-salmon/10 rounded-2xl">
                  <p className="text-xs text-stone-500 italic font-medium">
                    You're posting as a guest. <button type="button" onClick={() => setIsAsking(false)} className="text-salmon font-bold underline">Log in</button> to track replies better.
                  </p>
                </div>
              )}
            </form>

            <div className="p-8 border-t border-stone-100 flex justify-between items-center shrink-0 bg-stone-50/50">
               <button type="button" onClick={() => setIsAsking(false)} className="text-[10px] font-black text-stone-400 uppercase tracking-widest hover:text-stone-900">Cancel</button>
               <button 
                type="submit"
                onClick={handleSubmit}
                disabled={isSubmitting || !questionText.trim()}
                className="bg-stone-900 text-white px-10 py-4 rounded-xl font-black uppercase tracking-widest text-[10px] shadow-xl hover:scale-105 transition-transform disabled:opacity-50 flex items-center gap-2"
               >
                 {isSubmitting && <div className="w-3 h-3 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>}
                 Post to Community &rarr;
               </button>
            </div>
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
