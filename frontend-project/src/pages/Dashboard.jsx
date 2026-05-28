import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import {
  HiTruck,
  HiCube,
  HiClipboardDocumentList,
  HiClock,
  HiArrowPath,
  HiCheckCircle,
  HiCalendarDays,
  HiUser,
} from 'react-icons/hi2';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { useAuth } from '../context/AuthContext';

const COLORS = ['#A78BFA', '#6D28D9', '#4B0082', '#8B5CF6', '#7C3AED', '#5B21B6'];

const formatDate = () => {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('/api/reports/dashboard', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStats(res.data);
    } catch (err) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500" />
      </div>
    );
  }

  const cards = [
    { label: 'Total Suppliers', value: stats?.totalSuppliers ?? 0, icon: HiTruck, color: 'from-purple-600 to-purple-800', bg: 'bg-purple-500/10' },
    { label: 'Total Shipments', value: stats?.totalShipments ?? 0, icon: HiCube, color: 'from-violet-600 to-violet-800', bg: 'bg-violet-500/10' },
    { label: 'Total Deliveries', value: stats?.totalDeliveries ?? 0, icon: HiClipboardDocumentList, color: 'from-indigo-600 to-indigo-800', bg: 'bg-indigo-500/10' },
    { label: 'Pending Deliveries', value: stats?.pendingDeliveries ?? 0, icon: HiClock, color: 'from-amber-600 to-amber-800', bg: 'bg-amber-500/10' },
    { label: 'In Transit', value: stats?.inTransitShipments ?? 0, icon: HiArrowPath, color: 'from-blue-600 to-blue-800', bg: 'bg-blue-500/10' },
    { label: 'Completed Deliveries', value: stats?.completedDeliveries ?? 0, icon: HiCheckCircle, color: 'from-emerald-600 to-emerald-800', bg: 'bg-emerald-500/10' },
  ];

  const overviewRows = [
    { metric: 'Total Suppliers Registered', value: stats?.totalSuppliers ?? 0, status: 'Active', color: 'text-green-400' },
    { metric: 'Total Shipments Created', value: stats?.totalShipments ?? 0, status: 'Tracked', color: 'text-blue-400' },
    { metric: 'Shipments In Transit', value: stats?.inTransitShipments ?? 0, status: 'In Progress', color: 'text-yellow-400' },
    { metric: 'Total Deliveries', value: stats?.totalDeliveries ?? 0, status: 'Tracked', color: 'text-blue-400' },
    { metric: 'Pending Deliveries', value: stats?.pendingDeliveries ?? 0, status: 'Awaiting', color: 'text-amber-400' },
    { metric: 'Completed Deliveries', value: stats?.completedDeliveries ?? 0, status: 'Done', color: 'text-green-400' },
  ];

  return (
    <div className="space-y-8">

      {/* Welcome Banner */}
      <div className="glass-dark rounded-2xl p-8 text-center fade-in relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-600/10 via-transparent to-purple-600/10 pointer-events-none" />
        <div className="relative z-10">
          <div className="flex items-center justify-center gap-3 mb-3">
            <div className="w-12 h-12 rounded-full bg-purple-600/30 border border-purple-500/30 flex items-center justify-center">
              <HiUser className="text-purple-300" size={24} />
            </div>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
            Welcome back, <span className="text-purple-400">{user}</span>!
          </h1>
          <p className="text-purple-200/60 text-sm mb-4">
            Here&apos;s an overview of your supply chain operations today.
          </p>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-600/20 border border-purple-500/20">
            <HiCalendarDays className="text-purple-400" size={16} />
            <span className="text-purple-300 text-sm font-medium">{formatDate()}</span>
          </div>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {cards.map((card, i) => {
          const Icon = card.icon;
          return (
            <div
              key={i}
              className="glass-dark rounded-xl p-6 hover:translate-y-[-3px] hover:shadow-xl hover:shadow-purple-900/30 transition-all duration-300 fade-in border border-purple-500/10"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center shadow-lg`}>
                  <Icon className="text-white" size={22} />
                </div>
                <div className={`px-2.5 py-1 rounded-full ${card.bg} text-xs font-medium text-white/60`}>
                  Live
                </div>
              </div>
              <p className="text-4xl font-bold text-white">{card.value}</p>
              <p className="text-sm text-purple-200/60 mt-1.5">{card.label}</p>
            </div>
          );
        })}
      </div>

      {/* Overview Table + Chart */}
      <div className="grid lg:grid-cols-2 gap-6">

        {/* System Overview Table */}
        <div className="glass-dark rounded-xl overflow-hidden border border-purple-500/10">
          <div className="px-6 py-4 border-b border-purple-500/10">
            <h3 className="text-lg font-semibold text-white">System Overview</h3>
            <p className="text-purple-200/50 text-xs mt-0.5">Current operational metrics</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-purple-500/10">
                  <th className="text-left px-6 py-3 text-xs font-semibold text-purple-300/60 uppercase tracking-wider">Metric</th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-purple-300/60 uppercase tracking-wider">Count</th>
                  <th className="text-right px-6 py-3 text-xs font-semibold text-purple-300/60 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody>
                {overviewRows.map((row, i) => (
                  <tr key={i} className="border-b border-purple-500/5 hover:bg-white/5 transition-colors">
                    <td className="px-6 py-3.5 text-sm text-purple-200/80">{row.metric}</td>
                    <td className="px-4 py-3.5 text-center">
                      <span className="text-white font-bold text-lg">{row.value}</span>
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <span className={`text-xs font-semibold ${row.color}`}>{row.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pie Chart */}
        <div className="glass-dark rounded-xl p-6 border border-purple-500/10">
          <h3 className="text-lg font-semibold text-white mb-1">Shipments by Status</h3>
          <p className="text-purple-200/50 text-xs mb-4">Distribution of current shipment statuses</p>
          <div className="h-72">
            {stats?.chartData && stats.chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={120}
                    paddingAngle={4}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    labelLine={false}
                  >
                    {stats.chartData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: 'rgba(75,0,130,0.95)',
                      backdropFilter: 'blur(10px)',
                      border: '1px solid rgba(167,139,250,0.2)',
                      borderRadius: '10px',
                      color: '#fff',
                      fontSize: '13px',
                    }}
                  />
                  <Legend formatter={(value) => <span style={{ color: '#c4b5fd', fontSize: '12px' }}>{value}</span>} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-purple-200/40 gap-3">
                <HiCube size={40} className="opacity-30" />
                <p className="text-sm">No shipment data available yet</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
