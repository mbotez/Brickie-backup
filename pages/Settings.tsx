import React, { useState, useRef } from 'react';
import { User, UserRole } from '../types';

interface SettingsProps {
  currentUser: User;
  onUpdateUser: (user: User) => Promise<void>;
}

export const Settings: React.FC<SettingsProps> = ({ currentUser, onUpdateUser }) => {
  const [formData, setFormData] = useState({
    name: currentUser.name,
    email: currentUser.email || '',
    bio: currentUser.bio || '',
    avatarUrl: currentUser.avatarUrl,
    notifications: true,
    newsletter: false
  });
  const [isSaving, setIsSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isTradesperson = currentUser.role === UserRole.TRADESPERSON;
  const isHomeowner = currentUser.role === UserRole.HOMEOWNER;

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onUpdateUser({
        ...currentUser,
        name: formData.name,
        bio: isTradesperson ? formData.bio : currentUser.bio,
        avatarUrl: formData.avatarUrl
      });
      alert('Settings saved successfully');
    } catch (err) {
      alert('Failed to save settings');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setFormData({ ...formData, avatarUrl: url });
    }
  };

  const Section = ({ title, children }: { title: string; children?: React.ReactNode }) => (
    <div className="space-y-6">
       <h3 className="text-[10px] font-black text-stone-400 uppercase tracking-[0.3em] border-b border-stone-100 pb-2">{title}</h3>
       <div className="space-y-6">
         {children}
       </div>
    </div>
  );

  const inputClass = "w-full bg-stone-50 border border-stone-200 rounded-xl px-5 py-4 text-sm font-medium outline-none focus:border-salmon transition-all shadow-sm";

  return (
    <div className="max-w-4xl mx-auto pb-20 animate-fade-in space-y-12">
      <div className="border-b border-stone-200 pb-8">
        <h1 className="text-4xl md:text-5xl font-display font-black text-stone-900 uppercase tracking-tighter">Settings</h1>
        <p className="text-stone-500 font-medium italic mt-2">Manage your Brickie account and preferences.</p>
      </div>

      <div className="bg-white p-10 md:p-16 rounded-[3.5rem] border border-stone-200 shadow-brickie space-y-16">
         <Section title="Profile Picture">
            <div className="flex flex-col sm:flex-row items-center gap-8">
               <div className="relative group">
                  <img 
                    src={formData.avatarUrl} 
                    className="w-32 h-32 rounded-[2.5rem] object-cover shadow-xl border-4 border-white transition-all group-hover:opacity-75" 
                    alt="Avatar Preview" 
                  />
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <div className="bg-stone-900/50 text-white p-2 rounded-full backdrop-blur-sm">
                      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                    </div>
                  </button>
               </div>
               <div className="space-y-3 text-center sm:text-left">
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*"
                    onChange={handleAvatarChange}
                  />
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="bg-stone-50 border border-stone-200 px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-stone-100 transition-all"
                  >
                    Upload New Image
                  </button>
                  <p className="text-[9px] text-stone-400 font-bold uppercase tracking-widest">Recommended: Square JPG or PNG, max 2MB</p>
               </div>
            </div>
         </Section>

         <Section title="General Profile">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               <div className="space-y-2">
                  <label className="text-[10px] font-black text-stone-300 uppercase tracking-widest ml-1">Display Name</label>
                  <input 
                    type="text" 
                    className={inputClass} 
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                  />
               </div>
               <div className="space-y-2">
                  <label className="text-[10px] font-black text-stone-300 uppercase tracking-widest ml-1">Account Email</label>
                  <input 
                    type="email" 
                    disabled
                    className={`${inputClass} opacity-50 cursor-not-allowed`}
                    value={formData.email}
                  />
               </div>
            </div>
            {isTradesperson && (
              <div className="space-y-2">
                 <label className="text-[10px] font-black text-stone-300 uppercase tracking-widest ml-1">Professional Bio</label>
                 <textarea 
                    className={`${inputClass} h-32 resize-none`}
                    value={formData.bio}
                    onChange={e => setFormData({...formData, bio: e.target.value})}
                    placeholder="Tell clients about your experience and approach..."
                 />
              </div>
            )}
         </Section>

         {isTradesperson && (
            <Section title="Professional Expertise">
               <div className="p-8 bg-stone-50 rounded-[2rem] border border-stone-100 space-y-6">
                  <div>
                    <label className="text-[10px] font-black text-stone-300 uppercase tracking-widest block mb-2">Primary Trade</label>
                    <p className="text-lg font-display font-black text-stone-900 uppercase tracking-tight">{currentUser.tradeType || 'General Pro'}</p>
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-stone-300 uppercase tracking-widest block mb-3">Declared Skills</label>
                    <div className="flex flex-wrap gap-2">
                      {currentUser.skills && currentUser.skills.length > 0 ? (
                        currentUser.skills.map(skill => (
                          <span key={skill} className="px-4 py-2 bg-white border border-stone-100 rounded-xl text-[9px] font-black uppercase tracking-widest text-stone-600">
                            {skill}
                          </span>
                        ))
                      ) : (
                        <p className="text-xs text-stone-400 italic">No specific skills declared during sign up.</p>
                      )}
                    </div>
                  </div>
               </div>
            </Section>
         )}

         <Section title="Security">
            <div className="flex justify-between items-center p-6 bg-stone-50 rounded-2xl border border-stone-100">
               <div>
                  <p className="text-sm font-bold text-stone-900">Update Password</p>
                  <p className="text-[10px] text-stone-400 uppercase font-black tracking-widest">Security recommendation: Every 90 days</p>
               </div>
               <button className="text-[10px] font-black text-salmon uppercase tracking-widest hover:underline">Change Password &rarr;</button>
            </div>
         </Section>

         <Section title="Preferences">
            <div className="space-y-4">
               <label className="flex items-center gap-4 p-6 bg-white border border-stone-100 rounded-2xl cursor-pointer hover:bg-stone-50 transition-colors">
                  <input 
                    type="checkbox" 
                    className="w-5 h-5 accent-salmon"
                    checked={formData.notifications}
                    onChange={e => setFormData({...formData, notifications: e.target.checked})}
                  />
                  <div>
                    <p className="text-sm font-bold text-stone-900">Push Notifications</p>
                    <p className="text-[10px] text-stone-400 uppercase font-black tracking-widest">Get real-time project updates</p>
                  </div>
               </label>
               <label className="flex items-center gap-4 p-6 bg-white border border-stone-100 rounded-2xl cursor-pointer hover:bg-stone-50 transition-colors">
                  <input 
                    type="checkbox" 
                    className="w-5 h-5 accent-salmon"
                    checked={formData.newsletter}
                    onChange={e => setFormData({...formData, newsletter: e.target.checked})}
                  />
                  <div>
                    <p className="text-sm font-bold text-stone-900">Market Insights Newsletter</p>
                    <p className="text-[10px] text-stone-400 uppercase font-black tracking-widest">Monthly news and London property trends</p>
                  </div>
               </label>
            </div>
         </Section>

         <div className="pt-8 flex justify-end gap-4 border-t border-stone-50">
            <button 
              onClick={handleSave}
              disabled={isSaving}
              className="bg-stone-900 text-white px-10 py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl hover:bg-stone-800 transition-all disabled:opacity-50"
            >
              {isSaving ? 'Saving...' : 'Save Changes'}
            </button>
         </div>
      </div>
    </div>
  );
};