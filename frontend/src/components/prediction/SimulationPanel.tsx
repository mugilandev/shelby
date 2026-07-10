import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, RotateCcw, Activity, Thermometer, Zap, Battery, Cpu } from 'lucide-react';
import { SensorData } from '@/types';
import { HealthLineChart } from '@/components/charts/HealthChart';
import { usePredictions } from '@/hooks/usePredictions';

interface SimulationPanelProps {
  initialSensorData: SensorData;
  deviceId: string;
  deviceName: string;
  onPredictionUpdate?: (prediction: unknown) => void;
}

interface HistoryPoint {
  name: string;
  health: number;
  probability: number;
  temperature: number;
}

function randomVariation(base: number, pct: number): number {
  const delta = base * (pct / 100);
  return Math.max(0, base + (Math.random() - 0.5) * 2 * delta);
}

export default function SimulationPanel({
  initialSensorData, deviceId, deviceName, onPredictionUpdate
}: SimulationPanelProps) {
  const [running, setRunning] = useState(false);
  const [sensorData, setSensorData] = useState<SensorData>(initialSensorData);
  const [history, setHistory] = useState<HistoryPoint[]>([]);
  const [tick, setTick] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const { runPrediction } = usePredictions();

  const stopSimulation = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setRunning(false);
  };

  const resetSimulation = () => {
    stopSimulation();
    setSensorData(initialSensorData);
    setHistory([]);
    setTick(0);
  };

  const startSimulation = () => {
    setRunning(true);
    intervalRef.current = setInterval(async () => {
      setSensorData(prev => {
        const next: SensorData = {
          temperature: Math.min(150, randomVariation(prev.temperature, 5)),
          voltage: Math.max(0, Math.min(300, randomVariation(prev.voltage, 3))),
          current: Math.max(0, randomVariation(prev.current, 8)),
          battery: Math.max(0, Math.min(100, prev.battery - Math.random() * 0.3)),
          humidity: Math.max(0, Math.min(100, randomVariation(prev.humidity, 4))),
          fanSpeed: Math.max(0, randomVariation(prev.fanSpeed, 7)),
          cpuUsage: Math.max(0, Math.min(100, randomVariation(prev.cpuUsage, 15))),
          ramUsage: Math.max(0, Math.min(100, randomVariation(prev.ramUsage, 10))),
          age: prev.age,
          operatingHours: prev.operatingHours + (3 / 3600),
          restartCount: prev.restartCount,
          errorLogs: Math.random() < 0.05 ? prev.errorLogs + 1 : prev.errorLogs,
        };
        return next;
      });
      setTick(t => t + 1);
    }, 3000);
  };

  // Run prediction on each tick
  useEffect(() => {
    if (!running || tick === 0) return;
    runPrediction(sensorData, deviceId, deviceName)
      .then(result => {
        if (onPredictionUpdate) onPredictionUpdate(result);
        setHistory(prev => [
          ...prev.slice(-19),
          {
            name: `T${tick}`,
            health: result.healthScore,
            probability: result.failureProbability,
            temperature: sensorData.temperature,
          }
        ]);
      })
      .catch(console.error);
  }, [tick]);

  useEffect(() => () => stopSimulation(), []);

  const gauges = [
    { label: 'Temperature', value: sensorData.temperature, unit: '°C', max: 100, icon: Thermometer, color: '#EF4444', warning: sensorData.temperature > 70 },
    { label: 'Voltage', value: sensorData.voltage, unit: 'V', max: 300, icon: Zap, color: '#FACC15', warning: Math.abs(sensorData.voltage - 220) > 20 },
    { label: 'Battery', value: sensorData.battery, unit: '%', max: 100, icon: Battery, color: '#22C55E', warning: sensorData.battery < 30 },
    { label: 'CPU', value: sensorData.cpuUsage, unit: '%', max: 100, icon: Cpu, color: '#3B82F6', warning: sensorData.cpuUsage > 85 },
  ];

  return (
    <div className="rounded-2xl border border-white/5 overflow-hidden" style={{ background: '#0B1120' }}>
      {/* Header */}
      <div className="p-5 border-b border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Activity size={18} className={running ? 'text-success animate-pulse' : 'text-white/40'} />
          <h3 className="text-white font-semibold">Real-Time Simulation</h3>
          {running && (
            <span className="text-xs bg-success/10 text-success px-2 py-0.5 rounded-full border border-success/20 animate-pulse">
              LIVE
            </span>
          )}
        </div>
        <div className="flex gap-2">
          {!running ? (
            <button
              onClick={startSimulation}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-success/10 border border-success/20 text-success text-sm hover:bg-success/20 transition-all"
            >
              <Play size={13} /> Start
            </button>
          ) : (
            <button
              onClick={stopSimulation}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-warning/10 border border-warning/20 text-warning text-sm hover:bg-warning/20 transition-all"
            >
              <Pause size={13} /> Pause
            </button>
          )}
          <button
            onClick={resetSimulation}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white/60 text-sm hover:bg-white/10 transition-all"
          >
            <RotateCcw size={13} /> Reset
          </button>
        </div>
      </div>

      <div className="p-5 space-y-5">
        {/* Live gauges */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {gauges.map(({ label, value, unit, max, icon: Icon, color, warning }) => (
            <div
              key={label}
              className={`rounded-xl p-3 border transition-all ${warning ? 'border-danger/30 bg-danger/5' : 'border-white/5 bg-white/3'}`}
            >
              <div className="flex items-center justify-between mb-2">
                <Icon size={14} style={{ color: warning ? '#EF4444' : color }} />
                {warning && <span className="w-1.5 h-1.5 bg-danger rounded-full animate-pulse" />}
              </div>
              <p className="text-white font-bold text-lg leading-none">{value.toFixed(1)}<span className="text-xs text-white/40 ml-0.5">{unit}</span></p>
              <p className="text-white/40 text-xs mt-1">{label}</p>
              <div className="mt-2 h-1 rounded-full bg-white/5 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${(value / max) * 100}%`, background: warning ? '#EF4444' : color }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* History chart */}
        {history.length > 0 && (
          <div>
            <p className="text-white/40 text-xs font-medium uppercase tracking-wide mb-3">Live Health Score</p>
            <HealthLineChart data={history as any} dataKey="health" />
          </div>
        )}

        {history.length === 0 && !running && (
          <div className="text-center py-8">
            <Activity size={32} className="mx-auto text-white/10 mb-3" />
            <p className="text-white/30 text-sm">Press Start to begin real-time sensor simulation</p>
            <p className="text-white/20 text-xs mt-1">Predictions run every 3 seconds with live chart updates</p>
          </div>
        )}

        {running && history.length === 0 && (
          <div className="text-center py-6">
            <div className="flex items-center justify-center gap-1 mb-2">
              {[0, 1, 2].map(i => (
                <span key={i} className="w-2 h-2 bg-primary rounded-full animate-bounce"
                  style={{ animationDelay: `${i * 0.15}s` }} />
              ))}
            </div>
            <p className="text-white/30 text-sm">Running first prediction...</p>
          </div>
        )}
      </div>
    </div>
  );
}
