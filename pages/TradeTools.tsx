import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';

export const TradeTools: React.FC = () => {
  const { tradeId } = useParams<{ tradeId: string }>();

  // Tiling State
  const [wallWidth, setWallWidth] = useState(2400); // mm
  const [tileWidth, setTileWidth] = useState(300); // mm
  const [groutGap, setGroutGap] = useState(3); // mm
  const [tileArea, setTileArea] = useState(10); // m2
  const [tileSizeMM, setTileSizeMM] = useState(300); // mm

  const renderTilingTools = () => {
    const tileThickness = 8;
    const kgGrout = ((tileSizeMM + tileSizeMM) / (tileSizeMM * tileSizeMM)) * tileThickness * groutGap * 1.6 * tileArea;
    const bagsAdhesive = Math.ceil(tileArea / 4.5);

    return (
      <div className="space-y-12">
        <div className="bg-white p-10 rounded-[2.5rem] border-4 border-slate-900 shadow-xl">
          <h3 className="font-display font-black text-3xl mb-8 text-slate-900 uppercase tracking-tighter">Layout Generator</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            <div>
               <label className="label">Wall Width (mm)</label>
               <input type="number" onFocus={e => e.target.select()} value={wallWidth} onChange={e => setWallWidth(Number(e.target.value))} className="input-cream p-5 border-2 border-slate-100 w-full font-bold outline-none focus:border-salmon" />
            </div>
            <div>
               <label className="label">Tile Width (mm)</label>
               <input type="number" onFocus={e => e.target.select()} value={tileWidth} onChange={e => setTileWidth(Number(e.target.value))} className="input-cream p-5 border-2 border-slate-100 w-full font-bold outline-none focus:border-salmon" />
            </div>
             <div>
               <label className="label">Spacer (mm)</label>
               <input type="number" onFocus={e => e.target.select()} value={groutGap} onChange={e => setGroutGap(Number(e.target.value))} className="input-cream p-5 border-2 border-slate-100 w-full font-bold outline-none focus:border-salmon" />
            </div>
          </div>
          <div className="bg-stone-50 h-32 w-full relative overflow-hidden border-4 border-slate-900 rounded-[1.5rem] flex items-center justify-center">
             <div className="absolute top-0 bottom-0 border-l-4 border-dashed border-salmon left-1/2 z-10"></div>
             <div className="flex justify-center" style={{ width: '100%' }}>
                {Array.from({ length: 8 }).map((_, i) => (
                   <div key={i} className="bg-lime/20 border-r-2 border-black/10 h-24" style={{ width: '12%' }}></div>
                ))}
             </div>
          </div>
        </div>

        <div className="bg-white p-10 rounded-[2.5rem] border-4 border-slate-900 shadow-xl">
          <h3 className="font-display font-black text-3xl mb-8 text-slate-900 uppercase tracking-tighter">Materials Needed</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
             <div className="bg-salmon text-white p-10 rounded-[2rem] text-center shadow-lg">
                <span className="block text-6xl font-display font-black">{kgGrout.toFixed(1)} KG</span>
                <span className="text-[10px] font-black uppercase tracking-widest opacity-80 mt-2 block">Grout Estimate</span>
             </div>
             <div className="bg-slate-900 text-white p-10 rounded-[2rem] text-center shadow-lg">
                <span className="block text-6xl font-display font-black">{bagsAdhesive}</span>
                <span className="text-[10px] font-black uppercase tracking-widest opacity-80 mt-2 block">20KG Adhesive Bags</span>
             </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-4xl mx-auto animate-fade-in pb-20">
       <div className="mb-12 flex items-center gap-6">
           <Link to="/tools" className="bg-slate-100 text-slate-400 hover:text-slate-900 p-4 rounded-full font-black uppercase tracking-widest text-xs transition-colors">&larr; Back</Link>
           <h1 className="text-5xl font-display font-black text-slate-900 uppercase tracking-tighter">{tradeId?.replace('-', ' ')} Tools</h1>
       </div>

       {tradeId === 'tiling' ? renderTilingTools() : (
           <div className="bg-white p-20 rounded-[3rem] border-4 border-slate-900 text-center shadow-2xl">
              <p className="text-3xl font-display font-black text-slate-300 uppercase tracking-tighter">Calculator coming soon</p>
           </div>
       )}

       <style>{`
         .label { display: block; font-size: 0.75rem; font-weight: 900; text-transform: uppercase; color: #94a3b8; margin-bottom: 0.5rem; letter-spacing: 0.1em; }
       `}</style>
    </div>
  );
};