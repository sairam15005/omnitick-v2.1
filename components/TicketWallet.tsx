import React, { useState } from 'react';
import { Ticket } from '../types';
import { ShieldCheck, Calendar, MapPin, Search, QrCode, ClipboardCheck, AlertTriangle, CheckCircle2 } from 'lucide-react';
import TicketCard from './TicketCard';

interface TicketWalletProps {
  tickets: Ticket[];
  onRefreshTickets?: () => void;
}

const TicketWallet: React.FC<TicketWalletProps> = ({ tickets, onRefreshTickets }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [inputHash, setInputHash] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<{
    success: boolean;
    message: string;
    ticket?: any;
    error?: string;
  } | null>(null);

  // Filter local tickets based on user keyword
  const filteredTickets = tickets.filter(t => 
    t.eventName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.blockchainHash.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSimulateCheckIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputHash.trim()) return;

    setIsScanning(true);
    setScanResult(null);

    try {
      const response = await fetch('/api/tickets/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hash: inputHash.trim() })
      });

      const result = await response.json();

      if (result.valid) {
        setScanResult({
          success: true,
          message: result.message,
          ticket: result.ticket
        });
        if (onRefreshTickets) onRefreshTickets();
      } else {
        setScanResult({
          success: false,
          message: result.error || 'Invalid cryptographic signature.',
          error: result.error
        });
      }
    } catch (err: any) {
      setScanResult({
        success: false,
        message: 'Could not communicate with ticket nodes.',
        error: err.message
      });
    } finally {
      setIsScanning(false);
    }
  };

  const handleCopyHashToInput = (hash: string) => {
    setInputHash(hash);
    // Smooth scroll to scanner input
    const scanElem = document.getElementById('gate-scanner-section');
    if (scanElem) {
      scanElem.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="space-y-10 max-w-7xl mx-auto pb-20">
      
      {/* Wallet header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black text-white">Universal Pass Wallet</h2>
          <p className="text-sm text-slate-400 mt-1">SHA-256 cryptographically authenticated gateway passes.</p>
        </div>
        <div className="relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-saffron transition-colors" />
          <input 
            type="text" 
            placeholder="Search tickets by title or hash..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-12 pr-4 py-3 bg-slate-950/40 border border-slate-800 rounded-xl focus:border-saffron/50 outline-none w-full sm:w-72 text-xs font-semibold text-slate-100 placeholder-slate-500"
          />
        </div>
      </div>

      {/* Main Grid: Left is wallet books, Right is interactive scanner console */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Wallet Book listings (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          <h3 className="text-xs font-black uppercase text-slate-400 tracking-widest pl-1">My Stored Admissions</h3>
          {tickets.length === 0 ? (
            <div className="glass-panel rounded-3xl p-12 flex flex-col items-center justify-center text-center border-dashed border-slate-850">
              <div className="w-16 h-16 bg-slate-800/40 rounded-full flex items-center justify-center mb-4">
                <Calendar className="w-8 h-8 text-saffron" />
              </div>
              <h3 className="text-md font-bold text-white">No active passes inside this wallet</h3>
              <p className="text-xs text-slate-400 max-w-xs mt-2">
                Use our AI Assistant or discover sports/concert categories in the Explore section to book passes.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredTickets.map(ticket => (
                <div key={ticket.id} className="relative group">
                  <TicketCard ticket={ticket} />
                  {/* Convenient Helper to simulate gate verification */}
                  <button 
                    onClick={() => handleCopyHashToInput(ticket.blockchainHash)}
                    className="absolute bottom-4 left-6 py-2 px-3 bg-saffron/10 border border-saffron/20 hover:bg-saffron text-saffron hover:text-white text-[9px] font-black uppercase tracking-wider rounded-xl transition-all shadow-md mt-2 z-50 flex items-center gap-1"
                  >
                    <QrCode size={12} /> Load into gate scanner
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Interactive Gatekeeper Scanner console (1 col) */}
        <div id="gate-scanner-section" className="glass-panel p-6 sm:p-8 rounded-[2.5rem] border-slate-800/60 shadow-2xl bg-slate-900/40 space-y-6">
          <div>
            <h3 className="text-lg font-black text-white flex items-center gap-2">
              <QrCode size={18} className="text-saffron shrink-0" />
              Event Gatekeeper Scanner
            </h3>
            <p className="text-xs text-slate-400 mt-1">Simulate real-time SHA-256 checks. Marks passes as `used` to prevent duplicate re-entry.</p>
          </div>

          <form onSubmit={handleSimulateCheckIn} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Cryptographic Hash Signature</label>
              <textarea
                rows={2}
                value={inputHash}
                onChange={(e) => setInputHash(e.target.value)}
                placeholder="Ex. df873cb7419... Paste hash from ticket cards"
                className="w-full px-4 py-3 bg-slate-950/60 border border-slate-800 rounded-xl focus:border-saffron/50 outline-none text-xs font-mono text-slate-100 placeholder-slate-600 resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={isScanning}
              className="w-full py-3.5 bg-saffron hover:bg-orange-500 text-white font-black text-xs uppercase tracking-widest rounded-xl transition-all shadow-lg active:scale-95 disabled:opacity-50"
            >
              {isScanning ? 'Verifying Node Registers...' : 'Simulate QR Check-In'}
            </button>
          </form>

          {/* Verification feedback results */}
          {scanResult && (
            <div className="pt-4 border-t border-slate-800">
              {scanResult.success ? (
                <div className="p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 space-y-3">
                  <div className="flex items-center gap-2 text-emerald-400 text-xs font-black uppercase tracking-wider">
                    <CheckCircle2 size={16} /> VALID PASS
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed font-semibold">{scanResult.message}</p>
                  
                  {scanResult.ticket && (
                    <div className="bg-slate-950/40 p-3 rounded-xl space-y-1 border border-slate-900">
                      <p className="text-[8px] font-black text-slate-500 uppercase tracking-wider">Admitted Attendee</p>
                      <p className="text-xs font-bold text-white">{scanResult.ticket.eventName}</p>
                      <p className="text-[9px] text-slate-400 font-medium">Category: {scanResult.ticket.type} Pass</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-5 rounded-2xl bg-red-500/10 border border-red-500/20 space-y-3">
                  <div className="flex items-center gap-2 text-red-400 text-xs font-black uppercase tracking-wider">
                    <AlertTriangle size={16} /> SECURITY WARNING
                  </div>
                  <p className="text-xs text-red-400 leading-relaxed font-bold">{scanResult.message}</p>
                  <p className="text-[10px] text-slate-500 font-semibold leading-relaxed">
                    This ticket has failed cryptographic security checks. Double-entry/reuse of tickets is prohibited.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Standard instructions info box */}
          <div className="p-4 bg-orange-500/5 rounded-2xl border border-orange-500/10 text-[10px] text-orange-400/80 leading-relaxed font-semibold">
            💡 **Simulate instructions:** Click 'Load into gate scanner' under any bought pass ticket card, then hit 'Simulate QR Check-In'. Try clicking it again subsequently to trigger the security duplicate alarm block!
          </div>

        </div>
      </div>
    </div>
  );
};

export default TicketWallet;
