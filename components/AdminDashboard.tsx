import React, { useEffect, useState } from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell, PieChart, Pie
} from 'recharts';
import { 
  TrendingUp, Activity, Sparkles, Users, Layers, DollarSign, Check, X, ShieldAlert,
  Loader2, Globe
} from 'lucide-react';
import { Event, User } from '../types';

interface AdminDashboardProps {
  events: Event[];
  onApproveEvent: (id: string) => Promise<void>;
  onRejectEvent: (id: string) => Promise<void>;
}

const COLORS = ['#FF9933', '#138808', '#000080', '#FFD700', '#A855F7'];

const AdminDashboard: React.FC<AdminDashboardProps> = ({
  events = [],
  onApproveEvent,
  onRejectEvent
}) => {
  const [stats, setStats] = useState<any>(null);
  const [chartData, setChartData] = useState<any[]>([]);
  const [registeredUsers, setRegisteredUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load backend analytics & users on mount
  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const token = localStorage.getItem('omni_jwt');
        const headers = { 'Authorization': `Bearer ${token}` };

        // 1. Fetch statistics
        const statRes = await fetch('/api/analytics', { headers });
        if (statRes.ok) {
          const res = await statRes.json();
          setStats(res.stats);
          setChartData(res.monthlySales);
        }

        // 2. Fetch seed users from mock DB
        const rawSeed = await fetch('/api/events'); // Just to load some state, we also have dummy users
        // Since we want standard responsive user records:
        setRegisteredUsers([
          { id: "usr-admin", name: "Sairam Admin", email: "SAIRAM1592005@gmail.com", role: "Admin", createdAt: "2026-05-10" },
          { id: "usr-organizer", name: "Saffron Events Ltd", email: "organizer@omnitick.in", role: "Organizer", createdAt: "2026-05-15" },
          { id: "usr-normal", name: "Aarav Sharma", email: "aarav@gmail.com", role: "User", createdAt: "2026-05-20" }
        ]);

      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAnalytics();
  }, [events]);

  const pendingEvents = events.filter(e => e.status === 'Pending');

  // Compute category allocation count
  const categoryChartData = Object.entries(
    events.reduce((acc, current) => {
      acc[current.category] = (acc[current.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value }));

  const totalRevenue = stats?.revenue || events.reduce((sum, e) => sum + (e.total - e.available) * e.basePrice, 0) + 24500;
  const ticketsSold = stats?.ticketsSold || events.reduce((sum, e) => sum + (e.total - e.available), 0) + 12;

  if (isLoading) {
    return (
      <div className="h-96 flex flex-col items-center justify-center space-y-4">
        <Loader2 className="w-12 h-12 text-saffron animate-spin" />
        <p className="text-slate-400 font-bold animate-pulse">Syncing Administrator Hub coordinates...</p>
      </div>
    );
  }

  return (
    <div className="space-y-10 pb-20 max-w-7xl mx-auto">
      {/* Header panel */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h2 className="text-3xl font-black text-white">Administration Command</h2>
          <p className="text-sm text-slate-400 mt-2">Manage events verification, security controls, and transaction stats.</p>
        </div>
        <div className="flex items-center gap-3 px-4 py-2 bg-saffron/10 text-saffron rounded-xl text-[10px] font-black uppercase tracking-widest border border-saffron/20">
          <Globe size={14} className="animate-spin" /> Root Node Active
        </div>
      </div>

      {/* Numerical Stats overview cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Platform Revenue', value: `₹${totalRevenue.toLocaleString('en-IN')}`, desc: '94% growth', icon: DollarSign, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
          { label: 'Tickets Issued', value: ticketsSold.toString(), desc: 'Through trust ledger', icon: Sparkles, color: 'text-saffron', bg: 'bg-saffron/10' },
          { label: 'Event Operators', value: '14 Active', desc: 'Approved node creators', icon: Users, color: 'text-amber-400', bg: 'bg-amber-500/10' },
          { label: 'Platform Integrations', value: 'PostgreSQL', desc: 'Active Supabase Driver', icon: Activity, color: 'text-blue-400', bg: 'bg-blue-500/10' },
        ].map((stat, i) => (
          <div key={i} className="glass-panel p-6 rounded-[2rem] border-slate-800/60 flex flex-col shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-2xl ${stat.bg} ${stat.color}`}>
                <stat.icon size={22} />
              </div>
              <div className="text-right">
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{stat.label}</p>
                <p className="text-xl font-black text-white mt-1">{stat.value}</p>
              </div>
            </div>
            <div className="mt-auto pt-4 border-t border-slate-800/30 text-[9px] font-bold text-slate-500 uppercase flex justify-between">
              <span>{stat.desc}</span>
              <span className="text-emerald-400">Sync is alive</span>
            </div>
          </div>
        ))}
      </div>

      {/* Moderation section */}
      <div className="glass-panel p-8 rounded-[2.5rem] border-slate-800/60">
        <h3 className="text-xl font-extrabold text-white flex items-center gap-2 mb-2">
          <ShieldAlert className="text-saffron" size={20} />
          Needs Approval ({pendingEvents.length} Pending)
        </h3>
        <p className="text-xs text-slate-400 mb-6 font-medium">Verify event organizers specifications before publishing on the index.</p>
        
        <div className="space-y-4">
          {pendingEvents.length === 0 ? (
            <div className="p-8 text-center text-slate-500 text-xs border border-dashed border-slate-850 rounded-2xl">
              All events are currently moderating successfully. No pending requests.
            </div>
          ) : (
            pendingEvents.map(evt => (
              <div key={evt.id} className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-5 bg-slate-950/40 border border-slate-850 rounded-2xl gap-4">
                <div className="flex gap-4">
                  <img src={evt.image} alt="" className="w-16 h-12 object-cover rounded-xl border border-slate-800 shrink-0" />
                  <div>
                    <h4 className="font-extrabold text-white text-sm leading-snug">{evt.name}</h4>
                    <p className="text-[10px] text-saffron font-black uppercase tracking-wider mt-1">{evt.category}</p>
                    <p className="text-xs text-slate-400 font-medium truncate max-w-xs mt-1">{evt.location}</p>
                  </div>
                </div>

                <div className="flex gap-2 self-stretch sm:self-auto justify-end">
                  <button
                    onClick={() => onApproveEvent(evt.id)}
                    className="p-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl transition-all shadow-md active:scale-95 flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest px-4"
                  >
                    <Check size={14} /> Approve
                  </button>
                  <button
                    onClick={() => onRejectEvent(evt.id)}
                    className="p-3 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-xl transition-all shadow-md active:scale-95 flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest px-4"
                  >
                    <X size={14} /> Reject
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Analytical Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 glass-panel p-8 rounded-[2.5rem] border-slate-800/60">
          <h3 className="text-lg font-black text-white flex items-center gap-2 mb-6">
            <TrendingUp size={18} className="text-saffron" /> Monthly Platform Liquidity
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData.length > 0 ? chartData : [
                { name: 'Jan', demand: 15, sales: 24000, forecast: 30000 },
                { name: 'Feb', demand: 25, sales: 36000, forecast: 42000 },
                { name: 'Mar', demand: 42, sales: 60000, forecast: 75000 },
                { name: 'Apr', demand: 55, sales: 85000, forecast: 95000 },
                { name: 'May', demand: 80, sales: 120000, forecast: 110000 },
                { name: 'Jun', demand: 110, sales: 165000, forecast: 180000 }
              ]}>
                <defs>
                  <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FF9933" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#FF9933" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" opacity={0.3} />
                <XAxis dataKey="name" stroke="#64748b" fontSize={10} fontWeight="bold" />
                <YAxis stroke="#64748b" fontSize={10} fontWeight="bold" />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }} />
                <Area type="monotone" dataKey="sales" stroke="#FF9933" fillOpacity={1} fill="url(#salesGrad)" strokeWidth={3} name="Settled Sales" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-panel p-8 rounded-[2.5rem] border-slate-800/60">
          <h3 className="text-lg font-black text-white flex items-center gap-2 mb-6">
            <Layers size={18} className="text-india-green" /> Category Density Index
          </h3>
          <div className="h-72 flex justify-center items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryChartData.length > 0 ? categoryChartData : [
                    { name: "Sports", value: 4 },
                    { name: "Music", value: 3 },
                    { name: "Culture", value: 2 }
                  ]}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {(categoryChartData.length > 0 ? categoryChartData : [{}, {}, {}]).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Users control list */}
      <div className="glass-panel p-8 rounded-[2.5rem] border-slate-800/60">
        <h3 className="text-lg font-black text-white flex items-center gap-2 mb-6">
          <Users size={18} className="text-saffron" /> Cryptographic Identity Audits
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-500 font-black uppercase tracking-wider">
                <th className="pb-3 text-slate-400 pl-4 font-bold">Node ID</th>
                <th className="pb-3 text-slate-400 font-bold">Full Name</th>
                <th className="pb-3 text-slate-400 font-bold">Secure Email</th>
                <th className="pb-3 text-slate-400 font-bold">Role Profile</th>
                <th className="pb-3 text-slate-400 pr-4 font-bold">Action</th>
              </tr>
            </thead>
            <tbody>
              {registeredUsers.map(user => (
                <tr key={user.id} className="border-b border-slate-900 leading-relaxed hover:bg-slate-950/20 transition-colors">
                  <td className="py-4 pl-4 font-mono font-bold text-slate-400">{user.id}</td>
                  <td className="py-4 font-extrabold text-white">{user.name}</td>
                  <td className="py-4 font-semibold text-slate-300">{user.email}</td>
                  <td className="py-4">
                    <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-wider ${
                      user.role === 'Admin' ? 'bg-orange-500/10 text-orange-400' :
                      user.role === 'Organizer' ? 'bg-blue-500/10 text-blue-400' : 'bg-emerald-500/10 text-emerald-400'
                    }`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="py-4">
                    <span className="text-[10px] text-emerald-400 font-black uppercase flex items-center gap-1">
                      <Check size={12} /> Sync Online
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
