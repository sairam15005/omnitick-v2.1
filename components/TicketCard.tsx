
import React, { useState } from 'react';
import { Ticket } from '../types';
import { ShieldCheck, Calendar, MapPin, Copy, Check, MoreVertical, X, Maximize2 } from 'lucide-react';

const TicketCard: React.FC<{ ticket: Ticket }> = ({ ticket }) => {
  const [copied, setCopied] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);

  const copyHash = () => {
    navigator.clipboard.writeText(ticket.blockchainHash);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <div className="group relative">
        {/* Decorative Background */}
        <div className="absolute inset-0 bg-saffron/10 blur-xl group-hover:bg-saffron/20 transition-all rounded-3xl -z-10" />
        
        <div className="glass-panel overflow-hidden rounded-3xl border-slate-800 hover:border-saffron/30 transition-all flex flex-col h-full">
          {/* Top Section */}
          <div className="p-6">
            <div className="flex justify-between items-start mb-4">
              <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider border ${
                ticket.status === 'active' 
                  ? 'bg-india-green/10 text-india-green border-india-green/20' 
                  : 'bg-red-500/10 text-red-400 border-red-500/20'
              }`}>
                {ticket.status}
              </span>
              <div className="text-saffron font-bold text-sm">₹{ticket.price.toLocaleString('en-IN')}</div>
            </div>

            <h3 className="text-lg font-bold line-clamp-1">{ticket.eventName}</h3>
            
            <div className="mt-4 space-y-2">
              <div className="flex items-center gap-2 text-slate-400 text-sm">
                <Calendar size={14} className="text-saffron" />
                <span>{new Date(ticket.date).toLocaleDateString('en-IN', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-400 text-sm">
                <MapPin size={14} className="text-india-green" />
                <span className="truncate">{ticket.location}</span>
              </div>
            </div>
          </div>

          {/* Divider (The classic ticket notch) */}
          <div className="relative h-px bg-slate-800 border-t border-dashed border-slate-700 mx-4">
            <div className="absolute -left-6 -top-2.5 w-5 h-5 bg-slate-950 rounded-full border border-slate-800" />
            <div className="absolute -right-6 -top-2.5 w-5 h-5 bg-slate-950 rounded-full border border-slate-800" />
          </div>

          {/* Bottom Section */}
          <div className="p-6 bg-slate-900/30 flex-1 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-4">
              <div className="flex-1 space-y-4">
                <div>
                  <p className="text-[10px] uppercase text-slate-500 font-bold tracking-widest mb-1">Blockchain Hash</p>
                  <button 
                    onClick={copyHash}
                    className="flex items-center gap-1.5 group/hash w-full text-left"
                  >
                    <span className="text-[10px] font-mono text-slate-400 truncate flex-1">
                      {ticket.blockchainHash}
                    </span>
                    {copied ? <Check size={12} className="text-india-green" /> : <Copy size={12} className="text-slate-600 group-hover/hash:text-white" />}
                  </button>
                </div>
                <div className="flex items-center gap-2 text-xs text-saffron font-medium">
                  <ShieldCheck size={14} /> India-West Verified
                </div>
              </div>
              <button 
                onClick={() => setShowQRModal(true)}
                className="shrink-0 p-1.5 bg-white rounded-lg relative group/qr hover:scale-105 transition-transform"
              >
                <img src={ticket.qrCode} alt="QR Code" className="w-16 h-16" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/qr:opacity-100 flex items-center justify-center transition-opacity rounded-lg">
                  <Maximize2 size={16} className="text-white" />
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* QR Modal Overlay */}
      {showQRModal && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center p-6 animate-in fade-in duration-200"
          onClick={() => setShowQRModal(false)}
        >
          <div className="absolute inset-0 bg-black/80 backdrop-blur-md" />
          <div 
            className="relative glass-panel p-8 rounded-[3rem] border-slate-800 flex flex-col items-center gap-6 max-w-sm w-full animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <button 
              onClick={() => setShowQRModal(false)}
              className="absolute top-6 right-6 p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-full transition-all"
            >
              <X size={24} />
            </button>
            
            <div className="text-center mt-4">
              <h4 className="text-xl font-bold text-white mb-2">{ticket.eventName}</h4>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">{ticket.id}</p>
            </div>

            <div className="bg-white p-4 rounded-3xl shadow-2xl">
              <img 
                src={ticket.qrCode.replace('size=150x150', 'size=400x400')} 
                alt="Enlarged QR" 
                className="w-64 h-64" 
              />
            </div>

            <div className="text-center space-y-2">
              <div className="flex items-center justify-center gap-2 text-india-green font-bold text-sm">
                <ShieldCheck size={16} /> Verified on Ledger
              </div>
              <p className="text-xs text-slate-400 px-4">
                Present this QR code at the entry gate of {ticket.location.split(',')[0]}.
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default TicketCard;
