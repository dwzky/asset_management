import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { dashboardAPI } from "../../services/api";
import { BarChart, Bar, PieChart, Pie, Cell, Tooltip, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Legend } from "recharts";
import LoadingSpinner from "../../components/ui/LoadingSpinner";

const COLORS = ["#6366f1", "#8b5cf6", "#06b6d4", "#10b981", "#f59e0b", "#ef4444", "#ec4899", "#84cc16"];

const StatCard = ({ icon, label, value, sub, color, to }) => (
  <Link to={to || "#"} className={`card flex items-start gap-4 hover:shadow-md transition-all hover:-translate-y-0.5 ${to ? "cursor-pointer" : "cursor-default"}`}>
    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0 ${color}`}>{icon}</div>
    <div>
      <p className="text-3xl font-bold text-slate-800 dark:text-white">{value}</p>
      <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">{label}</p>
      {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
    </div>
  </Link>
);

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl p-3 shadow-xl text-sm">
      <p className="font-semibold text-slate-700 dark:text-slate-200">{label}</p>
      <p className="text-primary-500">{payload[0].value} unit</p>
    </div>
  );
};

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardAPI.getStats().then(res => setStats(res.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner size="lg" />;

  const s = stats?.summary || {};

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Dashboard</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Overview aset laptop perusahaan</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon="💻" label="Total Laptop" value={s.totalLaptop ?? 0} color="bg-primary-50 dark:bg-primary-900/20" to="/laptops" />
        <StatCard icon="✅" label="Digunakan" value={s.totalInUse ?? 0} sub="unit aktif" color="bg-emerald-50 dark:bg-emerald-900/20" to="/laptops?status=IN_USE" />
        <StatCard icon="📦" label="Tersedia" value={s.totalAvailable ?? 0} sub="unit siap pakai" color="bg-blue-50 dark:bg-blue-900/20" to="/laptops?status=AVAILABLE" />
        <StatCard icon="👤" label="Pengguna Aktif" value={s.totalActiveUsers ?? 0} sub="user saat ini" color="bg-violet-50 dark:bg-violet-900/20" to="/history" />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Merk chart */}
        <div className="card lg:col-span-2">
          <h2 className="font-bold text-slate-800 dark:text-white mb-4">Statistik Merk Laptop</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={stats?.merkStats || []} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" className="dark:stroke-slate-700" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="value" fill="#6366f1" radius={[4, 4, 0, 0]}>
                {(stats?.merkStats || []).map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Status chart */}
        <div className="card">
          <h2 className="font-bold text-slate-800 dark:text-white mb-4">Status Laptop</h2>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={[
                { name: "Digunakan", value: s.totalInUse ?? 0 },
                { name: "Tersedia", value: s.totalAvailable ?? 0 },
                { name: "Maintenance", value: s.totalMaintenance ?? 0 }
              ]} cx="50%" cy="50%" outerRadius={70} dataKey="value" label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`} labelLine={false}>
                <Cell fill="#10b981" />
                <Cell fill="#6366f1" />
                <Cell fill="#f59e0b" />
              </Pie>
              <Tooltip />
              <Legend iconType="circle" iconSize={8} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* OS and Antivirus */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="font-bold text-slate-800 dark:text-white mb-4">Sistem Operasi</h2>
          <div className="space-y-3">
            {(stats?.osStats || []).map((item, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: COLORS[i % COLORS.length] }} />
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-slate-700 dark:text-slate-300 truncate">{item.name}</span>
                    <span className="font-semibold text-slate-800 dark:text-white ml-2">{item.value}</span>
                  </div>
                  <div className="h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all" style={{ width: `${(item.value / (s.totalLaptop || 1)) * 100}%`, background: COLORS[i % COLORS.length] }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h2 className="font-bold text-slate-800 dark:text-white mb-4">Antivirus</h2>
          <div className="space-y-3">
            {(stats?.antivirusStats || []).map((item, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: COLORS[i % COLORS.length] }} />
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-slate-700 dark:text-slate-300 truncate">{item.name}</span>
                    <span className="font-semibold text-slate-800 dark:text-white ml-2">{item.value}</span>
                  </div>
                  <div className="h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${(item.value / (s.totalLaptop || 1)) * 100}%`, background: COLORS[i % COLORS.length] }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}