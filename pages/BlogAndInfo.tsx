
import React from 'react';

const GUIDES = [
  {
    title: 'Painting your home - tips and cost',
    excerpt: 'Transform your space with a fresh coat of paint. Learn about current market rates and professional finishing techniques.',
    readTime: '6 min read',
    image: (
      <svg width="64" height="64" viewBox="0 0 512 512" fill="none" xmlns="http://www.w3.org/2000/svg" className="transform -rotate-12">
        <path d="M124.6 309.4L18.4 415.6C-6.1 440.1 -6.1 480 18.4 504.6C42.9 529.1 82.8 529.1 107.4 504.6L213.6 398.4C226.3 385.7 226.3 365.1 213.6 352.4L170.6 309.4C157.9 296.7 137.3 296.7 124.6 309.4Z" fill="#37474F"/>
        <path d="M152.1 230.9L292.1 370.9L401.5 261.5L261.5 121.5L152.1 230.9Z" fill="#CFD8DC"/>
        <circle cx="218.6" cy="301.6" r="10" fill="#90A4AE"/>
        <circle cx="253.3" cy="336.3" r="10" fill="#90A4AE"/>
        <circle cx="288" cy="371" r="10" fill="#90A4AE"/>
        <path d="M261.5 121.5L401.5 261.5L499.7 163.3C516 147 516 120.6 499.7 104.3L418.7 23.3C402.4 7 376 7 359.7 23.3L261.5 121.5Z" fill="#FAF9F6"/>
        <path d="M359.7 23.3L405.4 69L423.8 50.6C430.2 44.2 440.6 44.2 447 50.6L465.4 69L483.8 50.6C490.2 44.2 500.6 44.2 507 50.6L512 55.6V151C512 157.6 506.6 163 500 163H404.6L359.7 23.3Z" fill="#E9967A"/>
      </svg>
    )
  },
  {
    title: 'Flooring cost guide',
    excerpt: 'From hardwood to luxury vinyl, explore the costs and durability of various flooring options for your London property.',
    readTime: '8 min read',
    image: '🪵'
  },
  {
    title: 'How to find a good tradesperson',
    excerpt: 'Expert advice on vetting professionals, reading quotes, and ensuring a smooth renovation experience from start to finish.',
    readTime: '5 min read',
    image: '👷'
  }
];

const BLOG_POSTS = [
  {
    title: '5 Victorian House Restoration Secrets',
    date: 'Mar 12, 2025',
    category: 'Restoration',
    excerpt: 'Preserving heritage while modernizing comforts is an art. Discover how to treat period features with the respect they deserve.'
  },
  {
    title: 'Smart Lighting: More than just a bulb',
    date: 'Feb 28, 2025',
    category: 'Electrical',
    excerpt: 'How integrated smart systems can increase your home value and reduce energy consumption in the long run.'
  },
  {
    title: 'The Rise of Eco-Friendly Materials',
    date: 'Feb 15, 2025',
    category: 'Materials',
    excerpt: 'Why London homeowners are increasingly choosing sustainable alternatives for their home improvements.'
  },
  {
    title: 'Kitchen Extensions: Planning Permission 101',
    date: 'Feb 02, 2025',
    category: 'Construction',
    excerpt: 'Navigating the complex landscape of local council approvals for your dream extension project.'
  }
];

export const BlogAndInfo: React.FC = () => {
  return (
    <div className="space-y-20 animate-fade-in pb-20 max-w-7xl mx-auto">
      {/* Header */}
      <div className="border-b border-stone-200 pb-10">
        <h1 className="text-5xl font-display font-bold text-stone-900 tracking-tight">Blog and useful info</h1>
        <p className="text-xl text-stone-500 mt-4 max-w-2xl font-medium">Expert insights, cost guides, and inspiration for your home renovation journey.</p>
      </div>

      {/* Guides Section */}
      <section className="space-y-12">
        <div className="flex items-center gap-6">
          <div className="bg-salmon text-white px-8 py-3 rounded-xl shadow-lg">
             <h2 className="text-2xl font-display font-bold uppercase tracking-widest">Banner Guides</h2>
          </div>
          <div className="flex-1 h-px bg-stone-100"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {GUIDES.map((guide, idx) => (
            <div key={idx} className="group cursor-pointer bg-white rounded-[2.5rem] border border-stone-100 shadow-sm hover:shadow-xl transition-all hover:-translate-y-2 overflow-hidden flex flex-col">
              <div className="aspect-video bg-cream-100 flex items-center justify-center text-6xl group-hover:scale-110 transition-transform duration-500">
                {guide.image}
              </div>
              <div className="p-10 space-y-4 flex-1 flex flex-col">
                <div className="text-[10px] font-black text-stone-300 uppercase tracking-[0.2em]">{guide.readTime}</div>
                <h3 className="text-2xl font-display font-bold text-stone-900 group-hover:text-salmon transition-colors leading-tight">
                  {guide.title}
                </h3>
                <p className="text-stone-500 text-sm leading-relaxed flex-1">
                  {guide.excerpt}
                </p>
                <div className="pt-4">
                  <span className="text-xs font-black text-stone-900 uppercase tracking-widest group-hover:translate-x-2 inline-block transition-transform">Read guide &rarr;</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Blog Section */}
      <section className="space-y-12">
        <div className="flex items-center gap-6">
          <div className="bg-stone-900 text-white px-8 py-3 rounded-xl shadow-lg">
             <h2 className="text-2xl font-display font-bold uppercase tracking-widest">Blog</h2>
          </div>
          <div className="flex-1 h-px bg-stone-100"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {BLOG_POSTS.map((post, idx) => (
            <div key={idx} className="relative bg-white p-10 rounded-[2.5rem] border border-stone-100 shadow-sm transition-all overflow-hidden group cursor-default">
              
              {/* Blurred Content */}
              <div className="flex flex-col md:flex-row gap-8 items-start blur-md transition-all duration-500 w-full pointer-events-none select-none">
                <div className="w-16 h-16 shrink-0 bg-stone-50 rounded-2xl flex items-center justify-center text-2xl">
                   📄
                </div>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <span className="text-[9px] font-black text-salmon uppercase tracking-[0.2em]">{post.category}</span>
                    <span className="text-[9px] font-bold text-stone-300 uppercase tracking-[0.1em]">{post.date}</span>
                  </div>
                  <h3 className="text-xl font-display font-bold text-stone-900 tracking-tight">{post.title}</h3>
                  <p className="text-stone-500 text-sm leading-relaxed">{post.excerpt}</p>
                  <div className="pt-2">
                    <span className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">Read article</span>
                  </div>
                </div>
              </div>

              {/* Hover Popup */}
              <div className="absolute top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 group-hover:-translate-y-2 transition-all duration-300 z-20 pointer-events-none">
                <div className="bg-stone-950 text-white px-6 py-3 rounded-full font-black uppercase tracking-[0.2em] text-[9px] shadow-brickie flex items-center gap-2 border border-white/10 whitespace-nowrap">
                  <span className="w-1.5 h-1.5 bg-salmon rounded-full animate-pulse"></span>
                  Coming Soon
                </div>
                {/* Arrow */}
                <div className="w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[6px] border-t-stone-950 mx-auto mt-[-1px]"></div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Newsletter / CTA */}
      <div className="bg-salmon rounded-[3rem] p-16 text-center text-white relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 left-0 w-64 h-64 bg-white/10 blur-[100px] rounded-full -translate-x-1/2 -translate-y-1/2"></div>
        <div className="relative z-10 space-y-6">
          <h2 className="text-4xl font-display font-bold tracking-tight">Stay updated.</h2>
          <p className="text-salmon-50 text-lg font-medium max-w-lg mx-auto leading-relaxed">
            Get the latest guides and London home improvement tips delivered to your inbox every fortnight.
          </p>
          <div className="max-w-md mx-auto flex gap-4 mt-8">
            <input type="email" placeholder="Enter your email" className="flex-1 bg-white/20 border border-white/30 rounded-xl px-6 py-4 placeholder:text-white/60 outline-none focus:bg-white focus:text-stone-900 transition-all" />
            <button className="bg-stone-900 text-white px-10 py-4 rounded-xl font-bold uppercase tracking-widest text-[10px] shadow-lg">Join</button>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fadeIn 0.6s ease-out forwards;
        }
      `}</style>
    </div>
  );
};
