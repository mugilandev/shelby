import React from 'react';
import { motion } from 'framer-motion';
import { Thermometer, Battery, Cpu, Wifi, Trash2, Edit2, Brain, MapPin, Calendar } from 'lucide-react';
import { Device } from '@/types';
import { cn, getHealthColor, getRiskBg, formatDate } from '@/lib/utils';

interface DeviceCardProps {
  device: Device;
  onEdit: (device: Device) => void;
  onDelete: (deviceId: string) => void;
  onPredict: (device: Device) => void;
  delay?: number;
}

function SensorBadge({ icon: Icon, label, value, unit, warning }: {
  icon: React.ElementType; label: string; value: number; unit: string; warning?: boolean;
}) {
  return (
    <div className={cn(
      'flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs',
      warning ? 'bg-warning/10 text-warning' : 'bg-white/5 text-white/60'
    )}>
      <Icon size={11} />
      <span>{value}{unit}</span>
    </div>
  );
}

export default function DeviceCard({ device, onEdit, onDelete, onPredict, delay = 0 }: DeviceCardProps) {
  const { sensorData, prediction } = device;
  const healthScore = prediction?.healthScore ?? 75;
  const riskLevel = prediction?.riskLevel ?? 'Low';
  const healthColor = getHealthColor(healthScore);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.35, ease: 'easeOut' }}
      className="rounded-2xl border border-white/5 p-5 hover:border-white/10 transition-all duration-300 group"
      style={{
        background: 'linear-gradient(135deg, rgba(11,17,32,0.95) 0%, rgba(5,8,22,0.98) 100%)',
      }}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-white font-semibold text-base truncate">{device.deviceName}</h3>
            <span className={cn(
              'text-xs px-2 py-0.5 rounded-full border font-medium',
              getRiskBg(riskLevel)
            )}>
              {riskLevel}
            </span>
          </div>
          <p className="text-white/40 text-xs mt-0.5">{device.manufacturer} · {device.model}</p>
          <p className="text-white/30 text-xs">{device.category}</p>
        </div>

        {/* Actions */}
        <div className="flex gap-1 ml-2">
          <button
            onClick={() => onEdit(device)}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-white/30 hover:text-primary hover:bg-primary/10 transition-all"
          >
            <Edit2 size={14} />
          </button>
          <button
            onClick={() => onDelete(device.deviceId)}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-white/30 hover:text-danger hover:bg-danger/10 transition-all"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* Health score */}
      {prediction && (
        <div className="mb-4">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-white/50 text-xs">Health Score</span>
            <span className="text-sm font-bold" style={{ color: healthColor }}>
              {healthScore.toFixed(1)}%
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${healthScore}%` }}
              transition={{ delay: delay + 0.3, duration: 0.8, ease: 'easeOut' }}
              className="h-full rounded-full"
              style={{ background: `linear-gradient(90deg, ${healthColor}80, ${healthColor})` }}
            />
          </div>
          {prediction.predictedFailure !== 'None' && (
            <p className="text-xs text-danger/80 mt-1.5">⚠ {prediction.predictedFailure}</p>
          )}
        </div>
      )}

      {/* Sensor badges */}
      <div className="flex flex-wrap gap-1.5 mb-4">
        <SensorBadge icon={Thermometer} label="Temp" value={sensorData.temperature} unit="°C"
          warning={sensorData.temperature > 70} />
        <SensorBadge icon={Battery} label="Battery" value={sensorData.battery} unit="%"
          warning={sensorData.battery < 30} />
        <SensorBadge icon={Cpu} label="CPU" value={sensorData.cpuUsage} unit="%"
          warning={sensorData.cpuUsage > 85} />
        <SensorBadge icon={Wifi} label="Fan" value={Math.round(sensorData.fanSpeed)} unit="RPM"
          warning={sensorData.fanSpeed < 800} />
      </div>

      {/* Meta */}
      <div className="flex items-center gap-3 text-white/30 text-xs mb-4">
        {device.location && (
          <span className="flex items-center gap-1"><MapPin size={10} />{device.location}</span>
        )}
        <span className="flex items-center gap-1"><Calendar size={10} />{formatDate(device.createdAt)}</span>
      </div>

      {/* Predict button */}
      <button
        onClick={() => onPredict(device)}
        className="w-full py-2 rounded-xl bg-primary/10 border border-primary/20 text-primary text-sm font-medium
          hover:bg-primary/20 hover:border-primary/40 transition-all flex items-center justify-center gap-2 group-hover:shadow-sm group-hover:shadow-primary/10"
      >
        <Brain size={14} />
        Run AI Prediction
      </button>
    </motion.div>
  );
}
