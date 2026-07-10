import React from 'react';
import { motion } from 'framer-motion';
import { X, Shield, Heart, AlertTriangle, Clock, CheckCircle, TrendingDown, Info } from 'lucide-react';
import { PredictionResult } from '@/types';
import { cn, getHealthColor, getRiskBg, getRiskColor, formatDate } from '@/lib/utils';

interface PredictionResultProps {
  result: PredictionResult;
  deviceName?: string;
  onClose?: () => void;
}

function ProgressBar({ value, color, label }: { value: number; color: string; label: string }) {
  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span className="text-white/50">{label}</span>
        <span className="font-medium" style={{ color }}>{value.toFixed(1)}%</span>
      </div>
      <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="h-full rounded-full"
          style={{ background: color }}
        />
      </div>
    </div>
  );
}

export default function PredictionResultCard({ result, deviceName, onClose }: PredictionResultProps) {
  const healthColor = getHealthColor(result.healthScore);
  const riskColor = getRiskColor(result.riskLevel);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border overflow-hidden"
      style={{
        background: '#0B1120',
        borderColor: `${riskColor}30`,
        boxShadow: `0 0 40px ${riskColor}15`,
      }}
    >
      {/* Header */}
      <div
        className="p-5 border-b border-white/5 flex items-center justify-between"
        style={{ background: `linear-gradient(135deg, ${riskColor}10, transparent)` }}
      >
        <div>
          <h3 className="text-white font-bold text-lg">AI Prediction Result</h3>
          {deviceName && <p className="text-white/40 text-sm">{deviceName}</p>}
        </div>
        <div className="flex items-center gap-2">
          <span className={cn('text-xs px-3 py-1 rounded-full border font-semibold', getRiskBg(result.riskLevel))}>
            {result.riskLevel} Risk
          </span>
          {onClose && (
            <button onClick={onClose} className="text-white/40 hover:text-white transition-colors ml-2">
              <X size={18} />
            </button>
          )}
        </div>
      </div>

      <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left column */}
        <div className="space-y-5">
          {/* Health & Failure */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white/5 rounded-xl p-4 text-center border border-white/5">
              <Heart size={20} className="mx-auto mb-2" style={{ color: healthColor }} />
              <p className="text-2xl font-bold" style={{ color: healthColor }}>{result.healthScore.toFixed(1)}</p>
              <p className="text-white/40 text-xs mt-0.5">Health Score</p>
            </div>
            <div className="bg-white/5 rounded-xl p-4 text-center border border-white/5">
              <AlertTriangle size={20} className="mx-auto mb-2 text-danger" />
              <p className="text-2xl font-bold text-danger">{result.failureProbability.toFixed(1)}%</p>
              <p className="text-white/40 text-xs mt-0.5">Failure Risk</p>
            </div>
          </div>

          {/* Predicted failure */}
          <div className="bg-white/5 rounded-xl p-4 border border-white/5">
            <p className="text-white/40 text-xs mb-1 uppercase tracking-wide">Predicted Failure</p>
            <p className="text-white font-semibold">{result.predictedFailure}</p>
            <p className="text-white/30 text-xs mt-1">Confidence: {result.confidenceScore.toFixed(1)}%</p>
          </div>

          {/* Remaining useful life */}
          <div className="bg-white/5 rounded-xl p-4 border border-white/5">
            <div className="flex items-center gap-2 mb-3">
              <Clock size={14} className="text-primary" />
              <p className="text-white/60 text-xs uppercase tracking-wide font-medium">Remaining Useful Life</p>
            </div>
            <p className="text-white text-2xl font-bold mb-1">{result.remainingUsefulLife} days</p>
            <p className="text-white/40 text-xs">Expected maintenance: {result.expectedMaintenanceDate}</p>
            <div className="mt-3 h-2 rounded-full bg-white/5 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, (result.remainingUsefulLife / 365) * 100)}%` }}
                transition={{ duration: 1, ease: 'easeOut' }}
                className="h-full rounded-full"
                style={{ background: `linear-gradient(90deg, ${healthColor}80, ${healthColor})` }}
              />
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-5">
          {/* Feature importance */}
          <div className="bg-white/5 rounded-xl p-4 border border-white/5">
            <div className="flex items-center gap-2 mb-3">
              <TrendingDown size={14} className="text-accent" />
              <p className="text-white/60 text-xs uppercase tracking-wide font-medium">Feature Importance (AI Explainability)</p>
            </div>
            <div className="space-y-2.5">
              {result.featureImportance.slice(0, 6).map((f, i) => (
                <ProgressBar
                  key={i}
                  label={f.feature}
                  value={f.importance}
                  color={f.contribution === 'negative' ? '#EF4444' : '#22C55E'}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Recommendations */}
      <div className="px-5 pb-5">
        <div className="bg-white/3 rounded-xl p-4 border border-white/5">
          <div className="flex items-center gap-2 mb-3">
            <Info size={14} className="text-primary" />
            <p className="text-white/60 text-xs uppercase tracking-wide font-medium">AI Recommendations</p>
          </div>
          <div className="space-y-2">
            {result.recommendations.map((rec, i) => (
              <div key={i} className="flex items-start gap-2 text-sm text-white/70">
                <CheckCircle size={14} className="text-success flex-shrink-0 mt-0.5" />
                <span>{rec}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="px-5 pb-5 flex items-center justify-between text-xs text-white/30">
        <span>Prediction time: {(result.predictionTime * 1000).toFixed(0)}ms</span>
        {result.createdAt && <span>{formatDate(result.createdAt)}</span>}
      </div>
    </motion.div>
  );
}
