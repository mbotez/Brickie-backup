import React from 'react';

const FURNISHINGS_DATA = [
  {
    category: 'Premium Paints',
    items: [
      { name: 'Pure Brilliant White', brand: 'Dulux Heritage', price: '£45', color: '#FFFFFF', tag: 'Best Seller' },
      { name: 'Hague Blue', brand: 'Farrow & Ball', price: '£95', color: '#2C3E50', tag: 'High End' },
      { name: 'Elephant’s Breath', brand: 'Farrow & Ball', price: '£95', color: '#D5D1C9', tag: 'Trending' },
      { name: 'Skylight', brand: 'Farrow & Ball', price: '£95', color: '#BDC3C7', tag: 'Classic' },
    ]
  },
  {
    category: 'Luxury Flooring',
    items: [
      { name: 'Aged Oak Plank', brand: 'London Floors', price: '£65/m²', color: '#C19A6B', tag: 'Sustainable' },
      { name: 'Herringbone Walnut', brand: 'Parquet Direct', price: '£110/m²', color: '#5D4037', tag: 'Premium' },
      { name: 'Carrara Marble Tile', brand: 'Tuscany Stone', price: '£85/m²', color: '#ECF0F1', tag: 'Luxury' },
    ]
  }
];

export const Furnishings: React.FC = () => {
  return (
    <div className="space-y-16 animate-fade-in pb-20">
      <div className="border-b border-stone-200 pb-8 text-center md:text-left">
        <h1 className="text-5xl font-display font-bold text-stone-900 tracking-tight">Furnishings</h1>
        <p className="text-lg text-stone-500 mt-4 max-w-2xl font-medium">Curated materials and high-end finishes for the London home.</p>
      </div>

      <div className="space-y-12">
        {FURNISHINGS_DATA.map((section, idx) => (
          <div key={idx} className="space-y-8">
            <h3 className="text-2xl font-display font-bold text-stone-900 tracking-tight uppercase tracking-[0.1em]">{section.category}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {section.items.map((item, i) => (
                <div key={i} className="group cursor-pointer">
                  <div className="relative aspect-square rounded-[2rem] overflow-hidden border border-stone-200 shadow-sm transition-all hover:shadow-xl hover:-translate-y-1 bg-white mb-6 p-4">
                    <div 
                      className="w-full h-full rounded-2xl shadow-inner border border-stone-100 flex items-center justify-center text-stone-400 font-bold"
                      style={{ backgroundColor: item.color }}
                    >
                      {!item.color && 'Sample'}
                    </div>
                    <div className="absolute top-6 right-6">
                      <span className="bg-stone-900/10 backdrop-blur-md text-stone-900 text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full border border-stone-900/20">
                        {item.tag}
                      </span>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between items-center">
                      <h4 className="font-bold text-stone-900 group-hover:text-salmon transition-colors">{item.name}</h4>
                      <span className="text-sm font-black text-stone-900">{item.price}</span>
                    </div>
                    <p className="text-xs text-stone-400 uppercase font-bold tracking-widest">{item.brand}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="bg-stone-900 rounded-[3rem] p-16 text-center text-white space-y-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-salmon/20 blur-[100px] rounded-full"></div>
        <div className="relative z-10">
          <h2 className="text-4xl font-display font-bold tracking-tight">Personalized Sourcing?</h2>
          <p className="text-stone-400 text-lg max-w-xl mx-auto font-medium">Our design consultants can help you find exactly what you're looking for, from bespoke furniture to rare materials.</p>
          <div className="pt-6">
            <button className="bg-salmon text-white px-12 py-5 rounded-xl font-bold uppercase tracking-widest text-xs hover:scale-105 transition-transform shadow-xl">
              Request a Consultation
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
