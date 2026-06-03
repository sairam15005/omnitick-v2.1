import React, { useState } from 'react';
import { Plus, Edit2, Trash2, Calendar, MapPin, Tag, Users, DollarSign, Image, Sparkles, CheckCircle, AlertTriangle } from 'lucide-react';
import { Event } from '../types';

interface OrganizerDashboardProps {
  events: Event[];
  onCreateEvent: (newEventData: any) => Promise<void>;
  onEditEvent: (id: string, updatedData: any) => Promise<void>;
  onDeleteEvent: (id: string) => Promise<void>;
  userId: string;
}

const OrganizerDashboard: React.FC<OrganizerDashboardProps> = ({
  events = [],
  onCreateEvent,
  onEditEvent,
  onDeleteEvent,
  userId
}) => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    category: 'Music',
    location: '',
    date: '',
    time: '18:00',
    basePrice: '',
    total: '',
    image: '',
    latitude: '',
    longitude: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Filter events belonging to this organizer
  const organizerEvents = events.filter(e => e.organizerId === userId);

  const resetForm = () => {
    setFormData({
      name: '',
      category: 'Music',
      location: '',
      date: '',
      time: '18:00',
      basePrice: '',
      total: '',
      image: '',
      latitude: '',
      longitude: ''
    });
    setEditingEvent(null);
  };

  const handleOpenEdit = (evt: Event) => {
    setEditingEvent(evt);
    setFormData({
      name: evt.name,
      category: evt.category,
      location: evt.location,
      date: evt.date,
      time: evt.time || '18:00',
      basePrice: evt.basePrice.toString(),
      total: evt.total.toString(),
      image: evt.image,
      latitude: evt.latitude.toString(),
      longitude: evt.longitude.toString()
    });
    setShowCreateModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Form coordinate validations or fallbacks
      const latVal = parseFloat(formData.latitude) || (19.0760 + (Math.random() - 0.5) * 0.1); // Close to Mumbai
      const lngVal = parseFloat(formData.longitude) || (72.8777 + (Math.random() - 0.5) * 0.1);

      const payload = {
        ...formData,
        basePrice: parseFloat(formData.basePrice),
        total: parseInt(formData.total),
        latitude: latVal,
        longitude: lngVal,
        image: formData.image || 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&q=80&w=800'
      };

      if (editingEvent) {
        await onEditEvent(editingEvent.id, payload);
      } else {
        await onCreateEvent(payload);
      }
      resetForm();
      setShowCreateModal(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-20">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-black text-white">Organizer Dashboard</h2>
          <p className="text-sm text-slate-400 mt-1">Deploy, monitor, and configure tickets for your cultural products.</p>
        </div>
        <button
          onClick={() => { resetForm(); setShowCreateModal(true); }}
          className="flex items-center gap-2 px-5 py-3.5 bg-saffron hover:bg-orange-500 text-white text-xs font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-orange-500/20 active:scale-95 transition-all"
        >
          <Plus size={16} /> Mint New Event Pass
        </button>
      </div>

      {/* Grid of existing event panels */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {organizerEvents.length === 0 ? (
          <div className="col-span-full glass-panel p-12 rounded-[2.5rem] border-slate-800/60 text-center text-slate-500 text-sm">
            You haven't listed any events yet, Bhai. Click "Mint New Event Pass" to open your gates!
          </div>
        ) : (
          organizerEvents.map(evt => (
            <div key={evt.id} className="glass-panel rounded-[2.5rem] overflow-hidden border-slate-800/60 group relative flex flex-col h-full bg-slate-900/30">
              {/* Event Image Banner */}
              <div className="h-44 relative">
                <img src={evt.image} alt={evt.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 to-transparent" />
                
                {/* Approval Badge Status */}
                <div className="absolute top-4 right-4 shadow-md">
                  {evt.status === 'Approved' && (
                    <span className="flex items-center gap-1 px-3 py-1 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[9px] font-black uppercase tracking-wider rounded-full">
                      <CheckCircle size={10} /> Active Approved
                    </span>
                  )}
                  {evt.status === 'Pending' && (
                    <span className="flex items-center gap-1 px-3 py-1 bg-amber-500/20 text-amber-400 border border-amber-500/30 text-[9px] font-black uppercase tracking-wider rounded-full">
                      <Sparkles size={10} /> Moderation Pending
                    </span>
                  )}
                  {evt.status === 'Rejected' && (
                    <span className="flex items-center gap-1 px-3 py-1 bg-red-500/20 text-red-500 border border-red-500/30 text-[9px] font-black uppercase tracking-wider rounded-full">
                      <AlertTriangle size={10} /> Listing Rejected
                    </span>
                  )}
                </div>
              </div>

              {/* Event Metadata details */}
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <span className="text-[9px] font-black uppercase text-saffron tracking-widest block mb-2">{evt.category}</span>
                  <h3 className="font-extrabold text-white text-md mb-3 leading-snug">{evt.name}</h3>
                  
                  <div className="space-y-2 mt-4">
                    <div className="flex items-center gap-2 text-xs text-slate-400 font-semibold">
                      <Calendar size={14} className="text-saffron shrink-0" />
                      <span>{evt.date} @ {evt.time || '18:00'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-400 font-semibold">
                      <MapPin size={14} className="text-india-green shrink-0" />
                      <span className="truncate">{evt.location}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-slate-800/50 mt-6 flex justify-between items-center bg-transparent">
                  <div>
                    <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Pricing / Capacity</p>
                    <p className="text-sm font-black text-white mt-0.5">₹{evt.basePrice.toLocaleString('en-IN')}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">{evt.available} left of {evt.total} seats</p>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleOpenEdit(evt)}
                      className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded-xl transition-all shadow-md active:scale-95"
                      title="Edit settings"
                    >
                      <Edit2 size={14} />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm("Are you sure you want to delete this event pass, Bhai? This cannot be undone.")) {
                          onDeleteEvent(evt.id);
                        }
                      }}
                      className="p-2 bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white rounded-xl transition-all shadow-md active:scale-95"
                      title="Delete pass"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Popup Form Panel Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[1100] flex items-center justify-center p-4 overflow-y-auto">
          <div className="glass-panel w-full max-w-2xl rounded-[3rem] p-8 md:p-10 border-slate-700/60 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <h3 className="text-2xl font-black text-white mb-6">
              {editingEvent ? 'Modify Event Pass' : 'Issue New OmniTick Gates'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5 col-span-full">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Event Name / Event Title</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-950/60 border border-slate-800 rounded-xl focus:border-saffron/50 outline-none text-slate-100 text-xs font-semibold"
                    placeholder="IPL 2026 Season Finale"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-950/60 border border-slate-800 rounded-xl focus:border-saffron/50 outline-none text-slate-100 text-xs font-semibold cursor-pointer"
                  >
                    {['Music', 'Sports', 'Expo', 'Conference', 'Culture'].map(cat => (
                      <option key={cat} value={cat} className="bg-slate-900 text-white">{cat}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Ticket Base Price (₹)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={formData.basePrice}
                    onChange={(e) => setFormData({ ...formData, basePrice: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-950/60 border border-slate-800 rounded-xl focus:border-saffron/50 outline-none text-slate-100 text-xs font-semibold"
                    placeholder="1200"
                  />
                </div>

                <div className="space-y-1.5 col-span-full">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Venue Location (Physical Address)</label>
                  <input
                    type="text"
                    required
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-950/60 border border-slate-800 rounded-xl focus:border-saffron/50 outline-none text-slate-100 text-xs font-semibold"
                    placeholder="NER Stadium, Sector 12, Gurugram"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Date</label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-950/60 border border-slate-800 rounded-xl focus:border-saffron/50 outline-none text-slate-100 text-xs font-semibold cursor-pointer"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Time</label>
                  <input
                    type="text"
                    value={formData.time}
                    onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-950/60 border border-slate-800 rounded-xl focus:border-saffron/50 outline-none text-slate-100 text-xs font-semibold"
                    placeholder="18:30"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Total Seating Capacity</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={formData.total}
                    onChange={(e) => setFormData({ ...formData, total: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-950/60 border border-slate-800 rounded-xl focus:border-saffron/50 outline-none text-slate-100 text-xs font-semibold"
                    placeholder="1500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Graphic Image / Banner URL</label>
                  <input
                    type="text"
                    value={formData.image}
                    onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-950/60 border border-slate-800 rounded-xl focus:border-saffron/50 outline-none text-slate-100 text-xs font-semibold"
                    placeholder="https://images.unsplash.com/photo-..."
                  />
                </div>

                <div className="space-y-1.5 col-span-full border-t border-slate-800/40 pt-4">
                  <p className="text-[10px] font-black text-orange-400 uppercase tracking-widest block mb-2">地理 coordinates (For Trust Map Finder UI)</p>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Geo Latitude</label>
                  <input
                    type="text"
                    value={formData.latitude}
                    onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-950/60 border border-slate-800 rounded-xl focus:border-saffron/50 outline-none text-slate-100 text-xs font-semibold"
                    placeholder="例: 28.6139"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Geo Longitude</label>
                  <input
                    type="text"
                    value={formData.longitude}
                    onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-950/60 border border-slate-800 rounded-xl focus:border-saffron/50 outline-none text-slate-100 text-xs font-semibold"
                    placeholder="例: 77.2090"
                  />
                </div>
              </div>

              <div className="flex gap-4 mt-8 pt-4 border-t border-slate-800/60">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 py-4 bg-saffron hover:bg-orange-500 text-white text-xs font-black uppercase tracking-widest rounded-xl transition-all disabled:opacity-50"
                >
                  {isSubmitting ? 'Syncing...' : (editingEvent ? 'Save Modifications' : 'Create & Propagate')}
                </button>
                <button
                  type="button"
                  onClick={() => { resetForm(); setShowCreateModal(false); }}
                  className="px-6 py-4 bg-slate-905 border border-slate-800 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-all text-xs font-black uppercase tracking-widest"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrganizerDashboard;
