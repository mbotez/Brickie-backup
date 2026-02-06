
import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { Link, useLocation } from 'react-router-dom';

interface DirectoryProps {
  users: User[];
  currentUser?: User | null;
}

export const Directory: React.FC<DirectoryProps> = ({ users, currentUser }) => {
  const [filter, setFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

  const isAdmin = currentUser?.role === UserRole.ADMIN;
  const tradespeople = users.filter(u => u.role === UserRole.TRADESPERSON);
  
  const categories = ['All', 'Painting', 'Plastering', 'Kitchen', 'Flooring', 'Tiling', 'Carpentry', 'Builder'];

  const filteredPros = tradespeople.filter(u => {
    const matchesCategory = filter === 'All' || 
                            u.tradeType?.toLowerCase() === filter.toLowerCase() || 
                            u.skills?.some(s => s.toLowerCase() === filter.toLowerCase());
    const matchesSearch = u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          u.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          u.skills?.some(s => s.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-12 animate-fade-in pb-20">
      <div className="text-center md:text-left space-y-4">
        <h1 className="text-3xl md:text-5xl font-display font-black text-stone-900 uppercase tracking-tighter">
          {isAdmin ? 'List of tradespeople' : 'Professionals directory'}
        </h1>
        <p className="text-lg md:text-xl text-stone-500 font-medium italic">
          {isAdmin ? 'Manage all registered tradespeople and their approval status.' : 'Look through our available categories'}
        </p>
      </div>

      <div className="bg-white p-8 rounded-[3rem] border border-stone-200 shadow-sm">
        <div className="w-full overflow-x-auto no-scrollbar">
          <div className="flex gap-3 justify-center md:justify-start">
            {categories.map(cat => (
              <button 
                key={cat} 
                onClick={() => setFilter(cat)}
                className={`whitespace-nowrap px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${filter === cat ? 'bg-salmon text-white shadow-lg' : 'bg-stone-50 text-stone-400 hover:text-stone-900 hover:bg-stone-100'}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
        {filteredPros.length > 0 ? (
          filteredPros.map(pro => (
            <Link to={`/profile/${pro.id}`} key={pro.id} className="group bg-white rounded-[3.5rem] p-10 border border-stone-100 shadow-sm hover:shadow-brickie hover:-translate-y-2 transition-all flex flex-col items-center text-center relative overflow-hidden">
              {isAdmin && (
                <div className={`absolute top-0 right-0 left-0 py-2 text-[8px] font-black uppercase tracking-[0.2em] ${pro.isVerified ? 'bg-green-500 text-white' : 'bg-stone-100 text-stone-400'}`}>
                  {pro.isVerified ? 'Approved & Live' : 'Pending Approval'}
                </div>
              )}
              
              <div className="relative mb-8 mt-4">
                <img src={pro.avatarUrl} alt={pro.name} className="w-32 h-32 rounded-[2.5rem] object-cover shadow-xl border-4 border-white group-hover:scale-105 transition-transform" />
                {pro.isVerified && (
                  <div className="absolute -bottom-2 -right-2 bg-green-500 text-white p-2 rounded-full shadow-lg">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"></path></svg>
                  </div>
                )}
              </div>
              <h3 className="text-2xl font-display font-black text-stone-900 uppercase tracking-tighter group-hover:text-salmon transition-colors">{pro.name}</h3>
              <p className="text-salmon font-black text-[10px] uppercase tracking-[0.2em] mt-1 mb-4">{pro.tradeType || 'General Pro'}</p>
              
              <div className="flex gap-4 mb-6">
                <div className="bg-stone-50 px-4 py-2 rounded-xl text-[10px] font-black text-stone-900">★ {pro.rating ?? 'New'}</div>
                <div className="bg-stone-50 px-4 py-2 rounded-xl text-[10px] font-black text-stone-400">{pro.location || 'London'}</div>
              </div>
              
              <p className="text-stone-500 text-sm line-clamp-2 italic font-medium mb-8">"{pro.bio || 'Experienced professional dedicated to quality results.'}"</p>
              
              <div className="flex flex-wrap justify-center gap-2 mt-auto">
                {pro.skills?.slice(0, 3).map(skill => (
                  <span key={skill} className="px-3 py-1 bg-stone-50 rounded-lg text-[8px] font-black uppercase tracking-widest text-stone-300">{skill}</span>
                ))}
              </div>
            </Link>
          ))
        ) : (
          <div className="col-span-full py-40 text-center bg-white rounded-[3rem] border border-stone-100 border-dashed">
            <p className="text-xl text-stone-300 font-display font-black uppercase tracking-tighter">No professionals match your search</p>
            <button onClick={() => {setFilter('All'); setSearchTerm('');}} className="text-xs font-black text-salmon uppercase tracking-widest mt-4 hover:underline">Clear all filters</button>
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
