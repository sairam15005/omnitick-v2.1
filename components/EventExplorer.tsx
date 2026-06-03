
import React, { useState } from 'react';
import { Search, MapPin, Calendar, Sparkles, ArrowRight } from 'lucide-react';
import { Event } from '../types';
import { motion, AnimatePresence } from 'framer-motion';

interface EventExplorerProps {
  events: Event[];
  onEventClick: (name: string) => void;
}

const EventExplorer: React.FC<EventExplorerProps> = ({ events, onEventClick }) => {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  const categories = ['All', 'Music', 'Sports', 'Conference', 'Expo', 'Culture', 'Education'];
  
  const filteredEvents = events.filter(e => {
    // Only display Approved events to general ticketing users
    if (e.status && e.status !== 'Approved') return false;
    
    const matchesSearch = e.name.toLowerCase().includes(search.toLowerCase()) || 
                          e.location.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = activeCategory === 'All' || e.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-10 max-w-7xl mx-auto pb-10"
    >
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-[32px] p-10 md:p-16 bg-gradient-to-br from-[#FF9933] via-[#FFFFFF]/10 to-[#138808]">
        <div className="absolute inset-0 bg-black/40 z-0" />
        <motion.div 
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="relative z-10 max-w-2xl"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-white text-[11px] font-bold tracking-widest uppercase mb-6 backdrop-blur-md border border-white/20">
            <Sparkles size={12} className="text-gold" /> Curated for India
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-white leading-[1.1] mb-6">
            Discover the best <span className="text-saffron">events</span> in India.
          </h1>
          <p className="text-slate-200 text-lg mb-8 leading-relaxed">
            From IPL matches to cultural festivals, book your spot instantly with our secure AI-powered blockchain system.
          </p>
          <div className="flex flex-wrap gap-4">
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onEventClick('anything interesting in India')}
              className="px-8 py-4 bg-saffron text-white font-bold rounded-2xl hover:bg-orange-500 transition-all shadow-xl shadow-orange-900/40"
            >
              Explore Bharat
            </motion.button>
            <div className="flex -space-x-3 items-center">
              {[1, 2, 3, 4].map(i => (
                <img key={i} className="w-10 h-10 rounded-full border-2 border-orange-700" src={`https://i.pravatar.cc/100?img=${i+20}`} alt="user" referrerPolicy="no-referrer" />
              ))}
              <span className="ml-5 text-sm text-orange-100 font-medium">+10k booking daily</span>
            </div>
          </div>
        </motion.div>
        {/* Abstract circles */}
        <div className="absolute top-[-20%] right-[-10%] w-[60%] h-[120%] bg-white/5 rounded-full blur-3xl" />
        <div className="absolute bottom-[-20%] left-[60%] w-[40%] h-[80%] bg-orange-400/10 rounded-full blur-3xl" />
      </section>

      {/* Discovery Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-2 p-1.5 bg-slate-900/50 border border-slate-800 rounded-2xl overflow-x-auto">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${
                activeCategory === cat 
                  ? 'bg-saffron text-white shadow-lg shadow-orange-600/20' 
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-saffron transition-colors" />
          <input 
            type="text" 
            placeholder="Search events, cities..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full md:w-80 pl-12 pr-6 py-4 bg-slate-900/50 border border-slate-800 rounded-2xl focus:ring-2 focus:ring-saffron/20 focus:border-saffron/50 outline-none text-slate-100 transition-all"
          />
        </div>
      </div>

      {/* Event Grid */}
      <motion.div 
        layout
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
      >
        <AnimatePresence>
          {filteredEvents.map((event) => (
            <motion.div 
              key={event.id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              whileHover={{ y: -8 }}
              className="group glass-panel rounded-[2.5rem] overflow-hidden border-slate-800/60 hover:border-saffron/40 hover:shadow-2xl hover:shadow-orange-500/5 transition-all duration-500 flex flex-col"
            >
              <div className="relative h-64 overflow-hidden">
                <img 
                  src={event.image} 
                  alt={event.name} 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#020617] via-transparent to-transparent opacity-60" />
                <div className="absolute top-4 right-4 px-3 py-1.5 rounded-xl bg-black/40 backdrop-blur-md text-white text-xs font-bold border border-white/10">
                  {event.category}
                </div>
                <div className="absolute bottom-4 left-4 flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/10 backdrop-blur-md text-white text-xs font-bold border border-white/5">
                  <Sparkles size={12} className="text-gold" /> 
                  {event.available} left
                </div>
              </div>

              <div className="p-8 flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <h3 className="text-xl font-bold text-white group-hover:text-saffron transition-colors leading-tight">
                    {event.name}
                  </h3>
                </div>
                
                <div className="space-y-3 mb-8">
                  <div className="flex items-center gap-3 text-slate-400">
                    <div className="w-8 h-8 rounded-lg bg-slate-800/50 flex items-center justify-center">
                      <Calendar size={14} className="text-saffron" />
                    </div>
                    <span className="text-sm font-medium">{event.date}</span>
                  </div>
                  <div className="flex items-center gap-3 text-slate-400">
                    <div className="w-8 h-8 rounded-lg bg-slate-800/50 flex items-center justify-center">
                      <MapPin size={14} className="text-india-green" />
                    </div>
                    <span className="text-sm font-medium truncate">{event.location}</span>
                  </div>
                </div>

                <div className="mt-auto pt-6 border-t border-slate-800/50 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-0.5">Price from</p>
                    <p className="text-2xl font-black text-white">₹{event.basePrice.toLocaleString('en-IN')}</p>
                  </div>
                  <motion.button 
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => onEventClick(event.name)}
                    className="w-12 h-12 rounded-2xl bg-saffron hover:bg-orange-500 text-white flex items-center justify-center transition-all shadow-lg shadow-orange-600/20"
                  >
                    <ArrowRight size={20} />
                  </motion.button>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
};

export default EventExplorer;
