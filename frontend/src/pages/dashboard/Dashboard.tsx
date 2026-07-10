import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Cpu, CheckCircle, AlertTriangle, XCircle, TrendingUp, Activity } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useDeviceStore } from '@/store/deviceStore';
import { useDevices } from '@/hooks/useDevices';
import StatCard from '@/components/ui/StatCard';
import GlassCard from '@/components/ui/GlassCard';
import { HealthLineChart, RiskPieChart } from '@/components/charts/HealthChart';
import { formatDateTime } from '@/lib/utils';
import { Device, RiskLevel } from '@/types';

function generateHealthHistory() {
  return Array.from({ length: 12 }, (_, i) => ({
    name: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][i],
    health: 60 + Math.random() * 30,
  }));
}

function generateRiskData(devices: Device[]) {
  const counts: Record<RiskLevel, number> = { Low: 0, Moderate: 0, High: 0, Critical: 0 };
  devices.forEach((d: Device) => {
    const r = (d.prediction?.riskLevel || 'Low') as RiskLevel;
    counts[r] = (counts[r] || 0) + 1;
  });
  return Object.entries(counts).map(([name, value]) => ({ name, value }));
}

export default function Dashboard() {
  const { user } = useAuthStore();
  const { devices } = useDeviceStore();
  const { fetchDevices } = useDevices();

  useEffect(() => { fetchDevices(); }, [fetchDevices]);

  const healthy = devices.filter((d: Device) => !d.prediction || d.prediction.riskLevel === 'Low').length;
  const warning = devices.filter((d: Device) => d.prediction?.riskLevel === 'Moderate' || d.prediction?.riskLevel === 'High').length;
  const critical = devices.filter((d: Device) => d.prediction?.riskLevel === 'Critical').length;

  const healthHistory = generateHealthHistory();
  const riskData = generateRiskData(devices);

  const recentDevices = [...devices].sort((a: Device, b: Device) =>
    new Date(b.updatedAt || b.createdAt).getTime() - new Date(a.updatedAt || a.createdAt).getTime()
  ).slice(0, 5);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-white text-2xl font-bold">Dashboard</h1>
        <p className="text-white/40 text-sm mt-0.5">Welcome back, {user?.name?.split(' ')[0]}! Here's your overview.</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Devices" value={devices.length} icon={Cpu} color="#3B82F6"
          subtitle="Registered devices" delay={0} />
        <StatCard title="Healthy" value={healthy} icon={CheckCircle} color="#22C55E"
          subtitle="Low risk" delay={0.1} />
        <StatCard title="Warning" value={warning} icon={AlertTriangle} color="#FACC15"
          subtitle="Need attention" delay={0.2} />
        <StatCard title="Critical" value={critical} icon={XCircle} color="#EF4444"
          subtitle="Immediate action" delay={0.3} />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GlassCard>
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp size={16} className="text-success" />
            <h3 className="text-white font-semibold">Health Score Trend</h3>
          </div>
          <HealthLineChart data={healthHistory} dataKey="health" />
        </GlassCard>

        <GlassCard>
          <div className="flex items-center gap-2 mb-4">
            <Activity size={16} className="text-primary" />
            <h3 className="text-white font-semibold">Risk Distribution</h3>
          </div>
          {riskData.some(d => d.value > 0) ? (
            <RiskPieChart data={riskData.filter(d => d.value > 0)} />
          ) : (
            <div className="h-60 flex items-center justify-center">
              <div className="text-center">
                <CheckCircle size={36} className="mx-auto text-success mb-3" />
                <p className="text-white/40 text-sm">No predictions yet</p>
                <p className="text-white/20 text-xs">Run predictions on your devices to see risk distribution</p>
              </div>
            </div>
          )}
        </GlassCard>
      </div>

      {/* Recent activity */}
      <GlassCard>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white font-semibold">Recent Devices</h3>
          <a href="/devices" className="text-primary text-xs hover:text-primary/80 transition-colors">View all →</a>
        </div>
        {recentDevices.length === 0 ? (
          <div className="text-center py-10">
            <Cpu size={36} className="mx-auto text-white/10 mb-3" />
            <p className="text-white/30 text-sm">No devices registered yet</p>
            <a href="/devices" className="text-primary text-xs mt-1 hover:text-primary/80 inline-block">Add your first device →</a>
          </div>
        ) : (
          <div className="space-y-2">
            {recentDevices.map((device, i) => (
              <motion.div key={device.deviceId} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center justify-between p-3 rounded-xl bg-white/3 border border-white/5 hover:bg-white/5 transition-all">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
                    <Cpu size={14} className="text-primary" />
                  </div>
                  <div>
                    <p className="text-white text-sm font-medium">{device.deviceName}</p>
                    <p className="text-white/30 text-xs">{device.manufacturer} · {device.category}</p>
                  </div>
                </div>
                <div className="text-right">
                  {device.prediction ? (
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      device.prediction.riskLevel === 'Low' ? 'bg-success/10 text-success' :
                      device.prediction.riskLevel === 'Critical' ? 'bg-danger/10 text-danger' :
                      'bg-warning/10 text-warning'
                    }`}>{device.prediction.riskLevel}</span>
                  ) : (
                    <span className="text-white/20 text-xs">No prediction</span>
                  )}
                  <p className="text-white/20 text-xs mt-0.5">{formatDateTime(device.updatedAt || device.createdAt)}</p>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </GlassCard>
    </div>
  );
}
