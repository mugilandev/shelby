import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, TrendingUp, Activity, Thermometer, Zap } from 'lucide-react';
import GlassCard from '@/components/ui/GlassCard';
import { HealthLineChart, FailureProbabilityChart, RiskPieChart, FailureBarChart } from '@/components/charts/HealthChart';
import apiClient from '@/lib/axios';
import StatCard from '@/components/ui/StatCard';

interface AnalyticsData {
  total_predictions: number;
  avg_health_score: number;
  avg_failure_probability: number;
  failure_distribution: Record<string, number>;
  risk_distribution: Record<string, number>;
  monthly_predictions: { month: string; predictions: number; failures: number; avg_health: number }[];
  avg_temperature: number;
  avg_voltage: number;
  prediction_accuracy: number;
}

export default function Analytics() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient.get<AnalyticsData>('/analytics')
      .then(res => setData(res.data))
      .catch(() => {
        // Fallback data if backend isn't connected
        setData({
          total_predictions: 127,
          avg_health_score: 74.3,
          avg_failure_probability: 23.8,
          failure_distribution: {
            'Battery Failure': 18, 'Cooling Fan Failure': 15, 'Overheating': 14,
            'Power Supply Failure': 11, 'Hard Disk Failure': 9, 'None': 60,
          },
          risk_distribution: { Low: 58, Moderate: 34, High: 22, Critical: 13 },
          monthly_predictions: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].map(m => ({
            month: m, predictions: Math.floor(Math.random() * 60 + 20),
            failures: Math.floor(Math.random() * 15 + 2), avg_health: Math.random() * 30 + 60,
          })),
          avg_temperature: 57.4, avg_voltage: 219.8, prediction_accuracy: 95.4,
        });
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="flex gap-1">
          {[0,1,2].map(i => (
            <span key={i} className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
          ))}
        </div>
      </div>
    );
  }

  if (!data) return null;

  const riskChartData = Object.entries(data.risk_distribution).map(([name, value]) => ({ name, value }));
  const failureChartData = Object.entries(data.failure_distribution)
    .filter(([name]) => name !== 'None')
    .map(([name, value]) => ({ name: name.replace(' Failure', ''), value }));

  const healthTrend = data.monthly_predictions.map(m => ({ name: m.month, health: m.avg_health }));
  const failureProbData = data.monthly_predictions.map(m => ({
    name: m.month, probability: (m.failures / m.predictions) * 100,
  }));

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-white text-2xl font-bold">Analytics</h1>
        <p className="text-white/40 text-sm">Aggregated insights across all devices and predictions</p>
      </div>

      {/* Key metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Predictions" value={data.total_predictions} icon={Activity} color="#3B82F6" />
        <StatCard title="Avg Health Score" value={`${data.avg_health_score.toFixed(1)}%`} icon={TrendingUp} color="#22C55E" />
        <StatCard title="Avg Temperature" value={`${data.avg_temperature.toFixed(1)}°C`} icon={Thermometer} color="#EF4444" />
        <StatCard title="Prediction Accuracy" value={`${data.prediction_accuracy}%`} icon={BarChart3} color="#8B5CF6" />
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GlassCard>
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp size={16} className="text-success" />
            <h3 className="text-white font-semibold">Monthly Health Trend</h3>
          </div>
          <HealthLineChart data={healthTrend} dataKey="health" />
        </GlassCard>

        <GlassCard>
          <div className="flex items-center gap-2 mb-4">
            <Activity size={16} className="text-danger" />
            <h3 className="text-white font-semibold">Failure Probability Trend</h3>
          </div>
          <FailureProbabilityChart data={failureProbData} />
        </GlassCard>
      </div>

      {/* Charts row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GlassCard>
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 size={16} className="text-primary" />
            <h3 className="text-white font-semibold">Risk Distribution</h3>
          </div>
          <RiskPieChart data={riskChartData} />
        </GlassCard>

        <GlassCard>
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 size={16} className="text-warning" />
            <h3 className="text-white font-semibold">Monthly Predictions vs Failures</h3>
          </div>
          <FailureBarChart data={data.monthly_predictions.map(m => ({
            name: m.month.slice(0, 3),
            predictions: m.predictions,
            failures: m.failures,
          }))} />
        </GlassCard>
      </div>

      {/* Failure distribution table */}
      <GlassCard>
        <h3 className="text-white font-semibold mb-4">Failure Type Distribution</h3>
        <div className="space-y-2">
          {Object.entries(data.failure_distribution)
            .sort(([,a],[,b]) => b - a)
            .map(([type, count]) => {
              const total = Object.values(data.failure_distribution).reduce((a, b) => a + b, 0);
              const pct = Math.round((count / total) * 100);
              return (
                <div key={type}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-white/60">{type}</span>
                    <span className="text-white font-medium">{count} ({pct}%)</span>
                  </div>
                  <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }} animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.8, ease: 'easeOut' }}
                      className="h-full rounded-full"
                      style={{ background: type === 'None' ? '#22C55E' : '#3B82F6' }}
                    />
                  </div>
                </div>
              );
            })}
        </div>
      </GlassCard>
    </div>
  );
}
