
import React, { useState } from 'react';
import { User } from '../types';

interface SettingsProps {
  currentUser: User;
  onUpdateUser: (user: User) => Promise<void>;
}

export const Settings: React.FC<SettingsProps> = ({ currentUser, onUpdateUser }) => {
  const [formData, setFormData] = useState({
    name: currentUser.name,
    email: currentUser.email || '',
    bio: currentUser.bio || '',
    notifications: true,
    newsletter: false
  });
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onUpdateUser({
        ...currentUser,
        name: formData.name,
        bio: formData.bio
      });
      alert('Settings saved successfully');
    } catch (err) {
      alert('Failed to save settings');
    } finally {
      setIsSaving(false);
    }
  };

  // Fixed: Made children optional to prevent TypeScript errors in some JSX processing environments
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
            <div className="space-y-2">
               <label className="text-[10px] font-black text-stone-300 uppercase tracking-widest ml-1">Bio / Professional Summary</label>
               <textarea 
                  className={`${inputClass} h-32 resize-none`}
                  value={formData.bio}
                  onChange={e => setFormData({...formData, bio: e.target.value})}
               />
            </div>
         </Section>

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
