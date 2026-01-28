import React, { useState } from 'react';
import { Job, ShopItem } from '../types';
import { extractProductInfo } from '../services/geminiService';

interface Category {
  id: string;
  name: string;
  icon: React.ReactNode;
  items: ShopItem[];
}

const INITIAL_SHOP_CATEGORIES: Category[] = [
  {
    id: 'paints',
    name: 'Paints',
    icon: (
      <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
      </svg>
    ),
    items: [
      { id: 'p1', name: 'Pure Brilliant White', brand: 'Dulux Heritage', price: '£45', color: '#FFFFFF', tag: '' },
      { id: 'p2', name: 'Hague Blue', brand: 'Farrow & Ball', price: '£95', color: '#2C3E50', tag: '' },
      { id: 'p3', name: 'Elephant’s Breath', brand: 'Farrow & Ball', price: '£95', color: '#D5D1C9', tag: '' },
      { id: 'p4', name: 'Skylight', brand: 'Farrow & Ball', price: '£95', color: '#BDC3C7', tag: '' },
      { id: 'p5', name: 'Sulking Room Pink', brand: 'Farrow & Ball', price: '£95', color: '#A18585', tag: '' },
      { id: 'p6', name: 'Down Pipe', brand: 'Farrow & Ball', price: '£95', color: '#4F5356', tag: '' },
    ]
  },
  {
    id: 'flooring',
    name: 'Flooring',
    icon: (
      <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 10h16M4 14h16M4 18h16M8 6v4m8-4v4m-12 4v4m16-4v4m-8 4v4m-4 0v-4" />
      </svg>
    ),
    items: [
      { id: 'f1', name: 'Aged Oak Plank', brand: 'London Floors', price: '£65/m²', color: '#C19A6B', tag: '' },
      { id: 'f2', name: 'Herringbone Walnut', brand: 'Parquet Direct', price: '£110/m²', color: '#5D4037', tag: '' },
      { id: 'f3', name: 'Wool Loop Carpet', brand: 'Cotswold Weave', price: '£45/m²', color: '#E5E4E2', tag: '' },
      { id: 'f4', name: 'Luxury Vinyl Tile', brand: 'Amtico', price: '£55/m²', color: '#8D918D', tag: '' },
    ]
  },
  {
    id: 'tiling',
    name: 'Tiling',
    icon: (
      <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
      </svg>
    ),
    items: [
      { id: 't1', name: 'Carrara Marble', brand: 'Tuscany Stone', price: '£85/m²', color: '#ECF0F1', tag: '' },
      { id: 't2', name: 'Metro White', brand: 'London Tile Co', price: '£18/m²', color: '#FFFFFF', tag: '' },
      { id: 't3', name: 'Zellige Green', brand: 'Moorish Finishes', price: '£120/m²', color: '#2D5A27', tag: '' },
      { id: 't4', name: 'Hexagon Charcoal', brand: 'Terra Tiles', price: '£42/m²', color: '#333333', tag: '' },
    ]
  },
  {
    id: 'kitchen',
    name: 'Kitchen',
    icon: (
      <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
      </svg>
    ),
    items: [
      { id: 'k1', name: 'Quartz Worktop', brand: 'Silestone', price: 'From £1200', color: '#FDFCF0', tag: '' },
      { id: 'k2', name: 'Shaker Cabinetry', brand: 'Howdens Custom', price: 'From £2500', color: '#44403C', tag: '' },
      { id: 'k3', name: 'Belfast Sink', brand: 'Villeroy & Boch', price: '£450', color: '#FFFFFF', tag: '' },
      { id: 'k4', name: 'Brass Knobs', brand: 'Antique Hardware', price: '£12/unit', color: '#D4AF37', tag: '' },
    ]
  },
  {
    id: 'bathroom',
    name: 'Bathroom',
    icon: (
      <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
      </svg>
    ),
    items: [
      { id: 'b1', name: 'Rainfall Shower Head', brand: 'Hansgrohe', price: '£280', color: '#BDC3C7', tag: '' },
      { id: 'b2', name: 'Freestanding Bath', brand: 'Lusso Stone', price: '£1450', color: '#FFFFFF', tag: '' },
      { id: 'b3', name: 'Wall Hung Vanity', brand: 'Vitra', price: '£550', color: '#E7E5E4', tag: '' },
      { id: 'b4', name: 'Black Mixer Tap', brand: 'Grohe', price: '£120', color: '#1C1917', tag: '' },
    ]
  }
];

export const Shop: React.FC<{ jobs: Job[], onAddItemToJob: (jobId: string, item: ShopItem) => void }> = ({ jobs, onAddItemToJob }) => {
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(INITIAL_SHOP_CATEGORIES[0].id);
  const [importUrl, setImportUrl] = useState('');
  const [isImporting, setIsImporting] = useState(false);
  const [importedItemsByCat, setImportedItemsByCat] = useState<Record<string, ShopItem[]>>({});
  const [addingToProjectId, setAddingToProjectId] = useState<string | null>(null);

  const handleImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!importUrl || isImporting) return;

    setIsImporting(true);
    const targetUrl = importUrl;
    try {
      const info = await extractProductInfo(targetUrl);
      
      const newItem: ShopItem = {
        id: `imported-${Date.now()}`,
        name: info.name || "Imported Item",
        brand: info.brand || "Original Vendor",
        price: info.price || "Check Price",
        color: '#F1F5F9',
        imageUrl: info.imageUrl,
        sourceUrl: targetUrl,
        tag: '',
        isImported: true
      };

      if (info.category && INITIAL_SHOP_CATEGORIES.some(c => c.id === info.category)) {
        setSelectedCategoryId(info.category);
        setImportedItemsByCat(prev => ({
          ...prev,
          [info.category]: [newItem, ...(prev[info.category] || [])]
        }));
      } else {
        setImportedItemsByCat(prev => ({
          ...prev,
          [selectedCategoryId]: [newItem, ...(prev[selectedCategoryId] || [])]
        }));
      }
      
      setImportUrl('');
    } catch (err) {
      console.error("Import failed:", err);
      const domain = new URL(targetUrl).hostname.replace('www.', '').split('.')[0];
      const fallbackItem: ShopItem = {
        id: `imported-${Date.now()}`,
        name: "Item from " + domain,
        brand: domain.charAt(0).toUpperCase() + domain.slice(1),
        price: "See site",
        color: '#F1F5F9',
        sourceUrl: targetUrl,
        tag: '',
        isImported: true
      };
      setImportedItemsByCat(prev => ({
        ...prev,
        [selectedCategoryId]: [fallbackItem, ...(prev[selectedCategoryId] || [])]
      }));
      setImportUrl('');
    } finally {
      setIsImporting(false);
    }
  };

  const handleAddToProject = (item: ShopItem, jobId: string) => {
    onAddItemToJob(jobId, item);
    setAddingToProjectId(null);
    alert(`Item added to project materials.`);
  };

  const currentStaticCategory = INITIAL_SHOP_CATEGORIES.find(c => c.id === selectedCategoryId)!;
  const currentImportedItems = importedItemsByCat[selectedCategoryId] || [];
  const allCurrentItems = [...currentImportedItems, ...currentStaticCategory.items];

  return (
    <div className="space-y-16 animate-fade-in pb-20 max-w-[1400px] mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 border-b border-stone-200 pb-12">
        <div className="max-w-xl">
          <h1 className="text-5xl font-display font-bold text-stone-900 tracking-tight">Furnishings and Materials</h1>
          <p className="text-lg text-stone-500 mt-4 font-medium italic">Instant extraction from any URL.</p>
        </div>
        
        <form onSubmit={handleImport} className="w-full md:w-auto flex-1 max-w-lg">
          <label className="block text-[10px] font-black text-stone-400 uppercase tracking-[0.2em] mb-3">Add any product from the web</label>
          <div className="flex gap-3">
            <input 
              type="url" 
              disabled={isImporting}
              placeholder="Paste a product link from any site..."
              className="flex-1 bg-white border border-stone-200 rounded-xl px-5 py-4 text-sm font-medium outline-none focus:ring-2 focus:ring-salmon/20 focus:border-salmon transition-all shadow-sm disabled:opacity-50"
              value={importUrl}
              onChange={(e) => setImportUrl(e.target.value)}
            />
            <button 
              type="submit" 
              disabled={isImporting || !importUrl}
              className="bg-stone-900 text-white px-8 py-4 rounded-xl font-bold uppercase tracking-widest text-[10px] hover:bg-stone-800 transition-all shadow-lg whitespace-nowrap disabled:opacity-50 flex items-center gap-2"
            >
              {isImporting ? (
                <>
                  <svg className="animate-spin h-3 w-3 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                  Syncing...
                </>
              ) : 'Import Item'}
            </button>
          </div>
        </form>
      </div>

      {/* Category Navigation Icons */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-6">
        {INITIAL_SHOP_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategoryId(cat.id)}
            className={`flex flex-col items-center justify-center p-8 rounded-[2.5rem] transition-all duration-300 group relative overflow-hidden ${
              selectedCategoryId === cat.id 
                ? 'bg-salmon text-white shadow-xl scale-105' 
                : 'bg-white border border-stone-100 text-stone-400 hover:border-salmon/30 hover:shadow-md hover:text-salmon'
            }`}
          >
            <div className={`mb-4 transition-transform group-hover:scale-110 ${selectedCategoryId === cat.id ? 'text-white' : 'text-stone-300 group-hover:text-salmon'}`}>
              {cat.icon}
            </div>
            <span className={`text-[10px] font-black uppercase tracking-[0.2em] ${selectedCategoryId === cat.id ? 'opacity-100' : 'opacity-60 group-hover:opacity-100'}`}>
              {cat.name}
            </span>
            {selectedCategoryId === cat.id && (
              <div className="absolute bottom-2 w-1 h-1 bg-white rounded-full"></div>
            )}
          </button>
        ))}
      </div>

      {/* Product Display Area */}
      <div className="space-y-10 min-h-[500px]">
        <div className="flex items-center gap-6">
          <h3 className="text-2xl font-display font-bold text-stone-900 tracking-tight uppercase tracking-[0.1em]">
            {currentStaticCategory.name} Selection
          </h3>
          <div className="flex-1 h-px bg-stone-100"></div>
          <span className="text-xs font-bold text-stone-400 uppercase tracking-widest">
            {allCurrentItems.length} items found
          </span>
        </div>
        
        <div key={selectedCategoryId} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 animate-fade-in-up">
          {allCurrentItems.map((item) => (
            <div key={item.id} className="group flex flex-col">
              <div className="relative aspect-square rounded-[3rem] overflow-hidden border border-stone-200 shadow-sm transition-all hover:shadow-2xl hover:-translate-y-2 bg-white mb-6 p-8">
                <div 
                  className="w-full h-full rounded-[2rem] shadow-inner border border-stone-50 flex items-center justify-center transition-transform duration-500 group-hover:scale-110 relative bg-white"
                  style={!item.imageUrl ? { backgroundColor: item.color } : {}}
                >
                  {item.imageUrl ? (
                    <img 
                      src={item.imageUrl} 
                      alt={item.name} 
                      className="w-full h-full object-contain p-2 rounded-[2rem]"
                      onError={(e) => {
                        // If image fails to load (CORS or broken link), hide img and show color fallback
                        (e.target as HTMLImageElement).style.display = 'none';
                        (e.target as HTMLImageElement).parentElement!.style.backgroundColor = item.color || '#F1F5F9';
                      }}
                    />
                  ) : null}
                  
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity bg-black/20 backdrop-blur-sm w-full h-full flex flex-col items-center justify-center rounded-[2rem] gap-3 z-10">
                    <a 
                      href={item.sourceUrl || '#'} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="bg-white text-stone-900 px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg w-40 hover:bg-stone-100 text-center"
                    >
                      View Details
                    </a>
                    <div className="relative w-40">
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          setAddingToProjectId(addingToProjectId === item.id ? null : item.id);
                        }}
                        className="bg-salmon text-white px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg w-full flex items-center justify-center gap-2 hover:bg-salmon/90"
                      >
                        Add to Project
                        <svg className={`w-3 h-3 transition-transform ${addingToProjectId === item.id ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" />
                        </svg>
                      </button>
                      
                      {addingToProjectId === item.id && (
                        <div className="absolute top-full mt-2 w-full bg-white border border-stone-200 rounded-xl shadow-2xl py-2 z-50 animate-fade-in origin-top">
                          {jobs.length === 0 ? (
                            <div className="px-4 py-3 text-[9px] font-bold text-stone-400 uppercase tracking-widest text-center">No projects found</div>
                          ) : (
                            jobs.map(job => (
                              <button
                                key={job.id}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleAddToProject(item, job.id);
                                }}
                                className="w-full text-left px-5 py-3 text-[9px] font-bold text-stone-600 hover:bg-stone-50 hover:text-salmon transition-colors uppercase tracking-widest border-b border-stone-50 last:border-0"
                              >
                                {job.title}
                              </button>
                            ))
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
              <div className="space-y-1 px-4">
                <div className="flex justify-between items-start">
                  <h4 className="font-bold text-stone-900 group-hover:text-salmon transition-colors text-lg truncate w-[80%]">{item.name}</h4>
                  <span className="text-sm font-black text-stone-900">{item.price}</span>
                </div>
                <p className="text-[10px] text-stone-400 uppercase font-bold tracking-[0.15em]">{item.brand}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
      
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fadeIn 0.4s ease-out forwards;
        }
        .animate-fade-in-up {
          animation: fadeInUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>
    </div>
  );
};