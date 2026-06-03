import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CreditCard, ShieldCheck, Calendar, MapPin, ArrowLeft, Loader2, CheckCircle2, Sparkles } from 'lucide-react';
import { Event, Ticket } from '../types';

interface CheckoutProps {
  event: Event;
  onBack: () => void;
  onConfirm: (ticket: Ticket) => void;
}

const Checkout: React.FC<CheckoutProps> = ({ event, onBack, onConfirm }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [generatedTicket, setGeneratedTicket] = useState<Ticket | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);

  const totalPrice = event.basePrice * quantity;

  const handlePayment = async () => {
    setIsProcessing(true);
    setErrorText(null);
    
    try {
      const token = localStorage.getItem('omni_jwt');
      const response = await fetch('/api/tickets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          eventId: event.id,
          quantity: quantity,
          type: 'General'
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to authorize ticket creation.');
      }

      setGeneratedTicket(data.ticket);
      setIsConfirmed(true);
    } catch (err: any) {
      setErrorText(err.message || 'Payment pipeline check failed, Bhai.');
    } finally {
      setIsProcessing(false);
    }
  };

  if (isConfirmed && generatedTicket) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-3xl mx-auto"
      >
        <div className="glass-panel p-8 md:p-12 rounded-[3.5rem] border-slate-800/60 text-center relative overflow-hidden">
          {/* Decorative Background Elements */}
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-saffron via-white to-india-green" />
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-saffron/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-india-green/10 rounded-full blur-3xl" />

          <motion.div 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", damping: 12, stiffness: 200 }}
            className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6 border border-emerald-500/30"
          >
            <CheckCircle2 className="w-10 h-10 text-emerald-500" />
          </motion.div>

          <h2 className="text-3xl font-black text-white mb-2 tracking-tight">Jai Ho! Ticket Secured.</h2>
          <p className="text-slate-400 mb-10 text-sm">Your universal pass for <span className="text-white font-bold">{event.name}</span> is now published securely on the trust ledger.</p>
          
          {/* Ticket layout */}
          <div className="relative group max-w-sm mx-auto mb-10">
            <div className="absolute inset-0 bg-saffron/15 blur-2xl group-hover:bg-saffron/25 transition-all rounded-[2.5rem] -z-10" />
            <div className="glass-panel rounded-[2.5rem] overflow-hidden border-slate-705 shadow-2xl bg-slate-950/40">
              <div className="h-36 relative">
                <img src={event.image} alt={event.name} className="w-full h-full object-cover opacity-60" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900 to-transparent" />
                <div className="absolute bottom-4 left-6 text-left">
                  <p className="text-[10px] font-black text-saffron uppercase tracking-[0.2em] mb-1">Pass Issued</p>
                  <h3 className="text-lg font-black text-white">{event.name}</h3>
                </div>
              </div>
              
              <div className="p-6 text-left space-y-4 bg-slate-950/60">
                <div className="flex justify-between items-end gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 text-slate-300">
                      <Calendar size={14} className="text-saffron" />
                      <span className="text-xs font-bold">{generatedTicket.date}</span>
                    </div>
                    <div className="flex items-center gap-3 text-slate-300">
                      <MapPin size={14} className="text-india-green" />
                      <span className="text-xs font-bold truncate max-w-[150px]">{generatedTicket.location}</span>
                    </div>
                  </div>
                  <div className="bg-white p-2 rounded-xl shrink-0">
                    <img src={generatedTicket.qrCode} alt="QR" className="w-16 h-16" />
                  </div>
                </div>
                
                <div className="pt-4 border-t border-slate-800/60 flex justify-between items-center">
                  <div>
                    <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Hash ID</p>
                    <p className="text-[10px] font-mono text-slate-400">{generatedTicket.blockchainHash.substring(0, 16)}...</p>
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] text-emerald-400 font-black uppercase">
                    <ShieldCheck size={12} /> SHA-256 Safe
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-sm mx-auto">
            <button 
              onClick={() => onConfirm(generatedTicket)}
              className="px-6 py-4 bg-saffron text-white text-xs font-black uppercase tracking-widest rounded-2xl hover:bg-orange-500 transition-all shadow-xl shadow-orange-950/20 flex-1"
            >
              Go to My Wallet
            </button>
            <button 
              onClick={onBack}
              className="px-6 py-4 bg-slate-800 text-slate-300 text-xs font-black uppercase tracking-widest rounded-2xl hover:bg-slate-700 transition-all flex-1"
            >
              Book Another
            </button>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 pb-20"
    >
      {/* Dynamic details */}
      <div className="space-y-8">
        <button 
          type="button"
          onClick={onBack}
          className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors group"
        >
          <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
          <span className="text-xs font-black uppercase tracking-widest">Back to Discoveries</span>
        </button>

        <div className="glass-panel rounded-[2.5rem] overflow-hidden border-slate-800/60 bg-slate-900/10">
          <div className="h-60 relative">
            <img src={event.image} alt={event.name} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] to-transparent" />
            <div className="absolute bottom-6 left-8">
              <span className="px-3 py-1 rounded-lg bg-saffron text-white text-[9px] font-black uppercase tracking-widest mb-3 inline-block">
                {event.category}
              </span>
              <h2 className="text-2xl font-black text-white leading-tight">{event.name}</h2>
            </div>
          </div>
          <div className="p-8 space-y-6">
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-1">
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Date & Coordinates</p>
                <div className="flex items-center gap-2 text-white font-bold text-xs truncate">
                  <Calendar size={14} className="text-saffron" />
                  {event.date}
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Physical Venue</p>
                <div className="flex items-center gap-2 text-white font-bold text-xs truncate">
                  <MapPin size={14} className="text-india-green" />
                  {event.location}
                </div>
              </div>
            </div>
            <div className="p-6 bg-slate-950/20 rounded-2xl border border-slate-900">
              <p className="text-xs text-slate-400 leading-relaxed font-semibold italic">
                "Experience the magic of {event.name} with OmniTick's secure blockchain ticketing. No markup, no duplicate entries, just absolute transparency."
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Forms */}
      <div className="glass-panel p-8 sm:p-10 rounded-[3rem] border-slate-800/50 flex flex-col bg-slate-900/30">
        <h3 className="text-xl font-black text-white mb-6 flex items-center gap-3">
          <CreditCard className="text-saffron" />
          Secure Checkout
        </h3>

        {errorText && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/15 border border-red-500/30 text-red-400 text-xs font-semibold leading-relaxed">
            ⚠️ {errorText}
          </div>
        )}

        <div className="space-y-6 flex-1">
          {/* Ticket count selection */}
          <div className="flex items-center justify-between p-4 bg-slate-950/40 rounded-2xl border border-slate-800">
            <div>
              <p className="text-xs font-bold text-white">Admissions Count</p>
              <p className="text-[9px] text-slate-500 uppercase font-black tracking-widest mt-0.5">Base prices: ₹{event.basePrice}</p>
            </div>
            <div className="flex items-center gap-4">
              <button 
                type="button"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-8 h-8 rounded-lg bg-slate-800 text-white flex items-center justify-center hover:bg-slate-700 transition-colors font-black text-sm"
              >
                -
              </button>
              <span className="text-md font-black text-white w-6 text-center">{quantity}</span>
              <button 
                type="button"
                onClick={() => setQuantity(Math.min(10, quantity + 1))}
                className="w-8 h-8 rounded-lg bg-slate-800 text-white flex items-center justify-center hover:bg-slate-700 transition-colors font-black text-sm"
              >
                +
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">Simulated Card Account</label>
              <div className="relative">
                <input 
                  type="text" 
                  disabled
                  value="4111 •••• •••• 9933"
                  className="w-full px-4 py-3.5 bg-slate-950/60 border border-slate-800 rounded-xl text-slate-400 outline-none text-xs font-mono font-bold"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl">
            <ShieldCheck className="text-emerald-500 shrink-0" size={20} />
            <p className="text-[9px] text-emerald-400 font-bold leading-relaxed">
              Secured by Bharat Trust registers. Your SHA-256 signature is fully locked to details upon booking success.
            </p>
          </div>
        </div>

        {/* Totals */}
        <div className="mt-8 pt-6 border-t border-slate-850 space-y-3">
          <div className="flex justify-between text-xs font-semibold">
            <span className="text-slate-500">Subtotal</span>
            <span className="text-white">₹{totalPrice.toLocaleString('en-IN')}</span>
          </div>
          <div className="flex justify-between text-xs font-semibold">
            <span className="text-slate-500">Platform Convenience Fee</span>
            <span className="text-emerald-400 font-bold">₹0.00 (Promo Active)</span>
          </div>
          <div className="flex justify-between items-end pt-2">
            <span className="text-xs font-extrabold text-white uppercase tracking-widest">Aggregate Total</span>
            <span className="text-2xl font-black text-saffron">₹{totalPrice.toLocaleString('en-IN')}</span>
          </div>

          <button 
            type="button"
            onClick={handlePayment}
            disabled={isProcessing}
            className="w-full py-4 bg-saffron hover:bg-orange-500 text-white font-black uppercase tracking-widest text-xs rounded-xl transition-all shadow-xl shadow-orange-950/20 flex items-center justify-center gap-2 disabled:opacity-50 mt-4"
          >
            {isProcessing ? (
              <>
                <Loader2 className="animate-spin" size={16} />
                Completing Transaction...
              </>
            ) : (
              <>
                <Sparkles size={16} />
                Authorize Payment & Mint
              </>
            )}
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default Checkout;
