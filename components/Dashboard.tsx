
import React, { useEffect, useState } from 'react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from 'recharts';
import { TrendingUp, DollarSign, Activity, Sparkles, Loader2 } from 'lucide-react';
import { User, Event } from '../types';
import { getPersonalizedRecommendations, getDemandForecast } from '../services/gemini';
import { motion, AnimatePresence } from 'framer-motion';

interface DashboardProps {
  user: User;
  events: Event[];
}

const Dashboard: React.FC<DashboardProps> = ({ user, events }) => {
  const [forecastData, setForecastData] = useState<any[]>([]);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [topInsight, setTopInsight] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [forecast, recs] = await Promise.all([
          getDemandForecast(events),
          getPersonalizedRecommendations(user, events)
        ]);

        if (forecast?.forecastData) setForecastData(forecast.forecastData);
        if (recs?.recommendations) setRecommendations(recs.recommendations);
        if (recs?.topInsight) setTopInsight(recs.topInsight);
      } catch (error) {
        console.error("Dashboard data fetch error:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [user, events]);

  if (isLoading) {
    return (
      <div className="h-full flex flex-col items-center justify-center space-y-4">
        <Loader2 className="w-12 h-12 text-saffron animate-spin" />
        <p className="text-slate-400 font-medium animate-pulse">Syncing with Bharat ML nodes...</p>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-10 pb-20 max-w-7xl mx-auto"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-white">Your Insights</h2>
          <p className="text-slate-400 mt-2 text-lg">Predicting India's entertainment trends just for you, {user.name}.</p>
        </div>
        <div className="flex items-center gap-3 px-4 py-2 bg-saffron/10 text-saffron rounded-2xl text-xs font-black uppercase tracking-widest border border-saffron/20">
          <Sparkles size={14} /> Localized ML Optimization
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Saved on Fees', value: '₹14,200', change: '+12%', desc: 'via P2P Ledger', icon: DollarSign, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
          { label: 'Event Discovery', value: events.length.toString(), change: '+24', desc: 'New suggestions', icon: Sparkles, color: 'text-saffron', bg: 'bg-saffron/10' },
          { label: 'Peak Prediction', value: 'Extreme', change: '92%', desc: 'Festival Season', icon: TrendingUp, color: 'text-amber-400', bg: 'bg-amber-500/10' },
          { label: 'Wallet Security', value: 'Safe', change: '100%', desc: 'Node syncing', icon: Activity, color: 'text-blue-400', bg: 'bg-blue-500/10' },
        ].map((stat, i) => (
          <motion.div 
            key={i} 
            whileHover={{ y: -4 }}
            className="glass-panel p-6 rounded-[2rem] border-slate-800/60 flex flex-col transition-all duration-300"
          >
            <div className="flex items-center justify-between mb-6">
              <div className={`p-3 rounded-2xl ${stat.bg} ${stat.color}`}>
                <stat.icon size={24} />
              </div>
              <div className="text-right">
                <p className="text-xs font-black text-slate-500 uppercase tracking-widest mb-1">{stat.label}</p>
                <p className="text-2xl font-black text-white">{stat.value}</p>
              </div>
            </div>
            <div className="mt-auto flex items-center justify-between pt-4 border-t border-slate-800/40">
              <span className="text-[10px] font-bold text-slate-500 uppercase">{stat.desc}</span>
              <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${stat.color} ${stat.bg}`}>
                {stat.change}
              </span>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Demand Projection */}
        <div className="lg:col-span-2 glass-panel p-8 rounded-[2.5rem] border-slate-800/60">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
            <div>
              <h3 className="text-xl font-bold text-white flex items-center gap-3">
                <TrendingUp size={20} className="text-saffron" />
                Regional Demand Forecasting
              </h3>
              <p className="text-sm text-slate-500 mt-1 font-medium">Predicted booking activity across Indian cities.</p>
            </div>
            <div className="flex items-center gap-2 p-1 bg-slate-900 border border-slate-800 rounded-xl">
              <button className="px-4 py-1.5 text-[10px] font-black uppercase rounded-lg bg-saffron text-white">7D</button>
              <button className="px-4 py-1.5 text-[10px] font-black uppercase rounded-lg text-slate-500 hover:text-slate-300 transition-colors">30D</button>
            </div>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={forecastData.length > 0 ? forecastData : []}>
                <defs>
                  <linearGradient id="colorDemand" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FF9933" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#FF9933" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorForecast" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FFD700" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#FFD700" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" opacity={0.3} />
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} fontWeight="bold" tickLine={false} axisLine={false} tickMargin={10} />
                <YAxis stroke="#64748b" fontSize={11} fontWeight="bold" tickLine={false} axisLine={false} tickMargin={10} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0a0a0a', border: '1px solid #334155', borderRadius: '16px', padding: '12px' }}
                  itemStyle={{ fontSize: '11px', fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="demand" stroke="#FF9933" fillOpacity={1} fill="url(#colorDemand)" strokeWidth={4} name="Regional Bookings" />
                <Area type="monotone" dataKey="forecast" stroke="#FFD700" fillOpacity={1} fill="url(#colorForecast)" strokeWidth={3} strokeDasharray="10 10" name="ML Prediction" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Interests */}
        <div className="glass-panel p-8 rounded-[2.5rem] border-slate-800/60 flex flex-col">
          <h3 className="text-xl font-bold text-white mb-2">India Affinity Profile</h3>
          <p className="text-sm text-slate-500 mb-10 font-medium">Categories the AI thinks you'll love most.</p>
          <div className="flex-1 min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={recommendations} layout="vertical" barSize={12} margin={{ left: -20, right: 20 }}>
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" stroke="#64748b" fontSize={12} fontWeight="bold" tickLine={false} axisLine={false} />
                <Tooltip 
                  cursor={{ fill: 'transparent' }}
                  contentStyle={{ backgroundColor: '#0a0a0a', border: '1px solid #334155', borderRadius: '16px' }}
                />
                <Bar dataKey="val" radius={[0, 10, 10, 0]} name="Interest Index">
                  {recommendations.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color || '#FF9933'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <AnimatePresence mode="wait">
            {topInsight && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mt-8 p-5 bg-saffron/5 border border-saffron/10 rounded-[1.5rem] relative overflow-hidden group cursor-help"
              >
                <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-30 transition-opacity">
                  <Activity className="w-12 h-12 text-saffron" />
                </div>
                <p className="text-xs text-saffron leading-relaxed font-bold italic">
                  "{topInsight}"
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
};

export default Dashboard;
