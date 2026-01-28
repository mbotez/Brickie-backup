
import React from 'react';
import { Link } from 'react-router-dom';

export const Tools: React.FC = () => {
  const trades = [
    { 
      id: 'carpentry',
      name: 'Carpentry', 
      color: 'bg-amber-100 text-amber-700 border-amber-200',
      icon: (
        // Hammer Icon
        <svg className="w-16 h-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14.5 3.5a2.5 2.5 0 01-1.295 4.642L11 11.5l2 2 3.358-2.205A2.5 2.5 0 0121 9.5V5.5a2.5 2.5 0 01-2.5-2.5h-4zM11 11.5l-6 6a2.5 2.5 0 003.5 3.5l6-6" />
        </svg>
      )
    },
    { 
      id: 'bricklaying',
      name: 'Bricklaying', 
      color: 'bg-red-100 text-red-700 border-red-200',
      icon: (
        // Stack of Bricks
         <svg className="w-16 h-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 10h16M4 14h16M4 18h16M8 6v4m8-4v4m-12 4v4m16-4v4m-8 4v4m-4 0v-4" />
         </svg>
      )
    },
    { 
      id: 'plumbing',
      name: 'Plumbing', 
      color: 'bg-blue-100 text-blue-700 border-blue-200',
      icon: (
        // Faucet
         <svg className="w-16 h-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
         </svg>
      )
    },
    { 
      id: 'electrical',
      name: 'Electrical work', 
      color: 'bg-yellow-100 text-yellow-700 border-yellow-200',
      icon: (
        // Lightning/Plug
         <svg className="w-16 h-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
         </svg>
      )
    },
    { 
      id: 'painting',
      name: 'Painting', 
      color: 'bg-purple-100 text-purple-700 border-purple-200',
      icon: (
         // Paint Roller
         <svg className="w-16 h-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
         </svg>
      )
    },
    { 
      id: 'tiling',
      name: 'Tiling', 
      color: 'bg-teal-100 text-teal-700 border-teal-200',
      icon: (
         // Grid
         <svg className="w-16 h-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
         </svg>
      )
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
       <div className="border-b border-stone-200 pb-6">
          <h1 className="text-3xl font-serif font-bold text-slate-900">Trade Tools</h1>
          <p className="text-stone-500 mt-2">Specialized resources, calculators, and supplier lists for your trade.</p>
       </div>
       
       <div className="grid grid-cols-2 md:grid-cols-3 gap-8">
          {trades.map((t) => (
            <Link to={`/tools/${t.id}`} key={t.id} className={`bg-white p-8 rounded-xl shadow-sm border flex flex-col items-center justify-center hover:shadow-lg transition-all cursor-pointer group ${t.color.replace('bg-', 'hover:bg-opacity-50 ')}`}>
                <div className={`w-24 h-24 rounded-full flex items-center justify-center mb-6 transition-transform group-hover:scale-110 ${t.color}`}>
                    {t.icon}
                </div>
                <h3 className="font-serif font-bold text-lg text-slate-800 text-center">Tools for {t.name}</h3>
                <span className="text-xs text-stone-500 mt-2 uppercase tracking-wide opacity-0 group-hover:opacity-100 transition-opacity">View Resources &rarr;</span>
            </Link>
          ))}
       </div>
    </div>
  );
};
