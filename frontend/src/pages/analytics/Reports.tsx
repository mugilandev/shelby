import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { FileText, Download, Printer, CheckCircle, AlertTriangle, Heart, Clock } from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { useDeviceStore } from '@/store/deviceStore';
import { useAuthStore } from '@/store/authStore';
import GlassCard from '@/components/ui/GlassCard';
import { Device, PredictionResult } from '@/types';
import { getHealthColor, getRiskBg, cn, formatDate, formatDateTime } from '@/lib/utils';
import toast from 'react-hot-toast';

function ReportDocument({ device, prediction }: { device: Device; prediction: PredictionResult }) {
  const healthColor = getHealthColor(prediction.healthScore);

  return (
    <div className="p-8 space-y-6 text-white" style={{ background: '#050816', fontFamily: 'Inter, sans-serif' }}>
      {/* Header */}
      <div className="flex items-start justify-between border-b border-white/10 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center">
              <span className="text-white font-bold text-sm">P</span>
            </div>
            <span className="text-white font-bold text-lg">PredictX AI</span>
          </div>
          <p className="text-white/40 text-sm">AI Device Health Report</p>
        </div>
        <div className="text-right">
          <p className="text-white/60 text-xs">Generated</p>
          <p className="text-white text-sm font-medium">{formatDateTime(new Date().toISOString())}</p>
        </div>
      </div>

      {/* Device info */}
      <div className="grid grid-cols-2 gap-4">
        {[
          ['Device Name', device.deviceName], ['Manufacturer', device.manufacturer],
          ['Model', device.model], ['Category', device.category],
          ['Serial Number', device.serialNumber], ['Location', device.location || 'N/A'],
        ].map(([label, value]) => (
          <div key={label}>
            <p className="text-white/40 text-xs">{label}</p>
            <p className="text-white font-medium text-sm">{value}</p>
          </div>
        ))}
      </div>

      {/* Key metrics */}
      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-xl p-4 text-center border border-white/10" style={{ background: 'rgba(11,17,32,0.8)' }}>
          <p className="text-3xl font-black" style={{ color: healthColor }}>{prediction.healthScore.toFixed(1)}</p>
          <p className="text-white/40 text-xs mt-1">Health Score</p>
        </div>
        <div className="rounded-xl p-4 text-center border border-white/10" style={{ background: 'rgba(11,17,32,0.8)' }}>
          <p className="text-3xl font-black text-danger">{prediction.failureProbability.toFixed(1)}%</p>
          <p className="text-white/40 text-xs mt-1">Failure Risk</p>
        </div>
        <div className="rounded-xl p-4 text-center border border-white/10" style={{ background: 'rgba(11,17,32,0.8)' }}>
          <p className="text-3xl font-black text-primary">{prediction.remainingUsefulLife}</p>
          <p className="text-white/40 text-xs mt-1">Days RUL</p>
        </div>
      </div>

      {/* Prediction details */}
      <div className="rounded-xl p-4 border border-white/10" style={{ background: 'rgba(11,17,32,0.8)' }}>
        <div className="grid grid-cols-2 gap-3">
          <div><p className="text-white/40 text-xs mb-0.5">Predicted Failure</p><p className="text-white font-medium">{prediction.predictedFailure}</p></div>
          <div><p className="text-white/40 text-xs mb-0.5">Risk Level</p><span className={cn('text-xs px-2 py-0.5 rounded-full border font-medium', getRiskBg(prediction.riskLevel))}>{prediction.riskLevel}</span></div>
          <div><p className="text-white/40 text-xs mb-0.5">Confidence</p><p className="text-white font-medium">{prediction.confidenceScore.toFixed(1)}%</p></div>
          <div><p className="text-white/40 text-xs mb-0.5">Next Maintenance</p><p className="text-white font-medium">{prediction.expectedMaintenanceDate}</p></div>
        </div>
      </div>

      {/* Recommendations */}
      <div>
        <h3 className="text-white font-semibold mb-3">AI Recommendations</h3>
        <div className="space-y-2">
          {prediction.recommendations.map((r, i) => (
            <div key={i} className="flex items-start gap-2 text-sm text-white/70">
              <CheckCircle size={14} className="text-success flex-shrink-0 mt-0.5" />
              {r}
            </div>
          ))}
        </div>
      </div>

      {/* Sensor data */}
      <div>
        <h3 className="text-white font-semibold mb-3">Sensor Readings</h3>
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
          {[
            ['Temperature', `${device.sensorData.temperature}°C`],
            ['Voltage', `${device.sensorData.voltage}V`],
            ['Battery', `${device.sensorData.battery}%`],
            ['CPU Usage', `${device.sensorData.cpuUsage}%`],
            ['RAM Usage', `${device.sensorData.ramUsage}%`],
            ['Fan Speed', `${device.sensorData.fanSpeed} RPM`],
            ['Humidity', `${device.sensorData.humidity}%`],
            ['Operating Hrs', `${device.sensorData.operatingHours.toFixed(0)}`],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl p-2.5 border border-white/5" style={{ background: 'rgba(11,17,32,0.6)' }}>
              <p className="text-white/30 text-xs">{label}</p>
              <p className="text-white font-medium text-sm">{value}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-white/10 pt-4 text-center text-white/20 text-xs">
        Generated by PredictX AI Platform · Confidential
      </div>
    </div>
  );
}

export default function Reports() {
  const { devices } = useDeviceStore();
  const { user } = useAuthStore();
  const [selectedDeviceId, setSelectedDeviceId] = useState('');
  const [generating, setGenerating] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

  const devicesWithPredictions = devices.filter(d => d.prediction);
  const selectedDevice = devicesWithPredictions.find(d => d.deviceId === selectedDeviceId);

  const generatePDF = async () => {
    if (!reportRef.current || !selectedDevice) return;
    setGenerating(true);
    try {
      const canvas = await html2canvas(reportRef.current, {
        backgroundColor: '#050816', scale: 2, useCORS: true,
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`PredictX_Report_${selectedDevice.deviceName}_${new Date().toISOString().split('T')[0]}.pdf`);
      toast.success('PDF downloaded!');
    } catch {
      toast.error('Failed to generate PDF');
    } finally {
      setGenerating(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-white text-2xl font-bold">Reports</h1>
        <p className="text-white/40 text-sm">Generate and download professional PDF reports</p>
      </div>

      {/* Device selector */}
      <GlassCard>
        <h3 className="text-white font-semibold mb-4">Generate Report</h3>
        {devicesWithPredictions.length === 0 ? (
          <div className="text-center py-8">
            <FileText size={32} className="mx-auto text-white/10 mb-3" />
            <p className="text-white/40">No predictions available yet</p>
            <p className="text-white/20 text-sm mt-1">Run a prediction on a device first to generate a report</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="text-xs font-medium text-white/50 uppercase tracking-wide mb-2 block">Select Device</label>
              <select value={selectedDeviceId} onChange={e => setSelectedDeviceId(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-primary/50 transition-all max-w-sm">
                <option value="" className="bg-card">Choose a device...</option>
                {devicesWithPredictions.map(d => (
                  <option key={d.deviceId} value={d.deviceId} className="bg-card">
                    {d.deviceName} ({d.prediction?.riskLevel})
                  </option>
                ))}
              </select>
            </div>

            {selectedDevice && (
              <div className="flex gap-3">
                <button onClick={generatePDF} disabled={generating}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary hover:bg-primary/90 text-white font-medium text-sm transition-all disabled:opacity-60">
                  {generating ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Download size={14} />}
                  {generating ? 'Generating...' : 'Download PDF'}
                </button>
                <button onClick={handlePrint}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl border border-white/10 text-white/60 hover:text-white hover:border-white/20 font-medium text-sm transition-all">
                  <Printer size={14} /> Print
                </button>
              </div>
            )}
          </div>
        )}
      </GlassCard>

      {/* Report preview */}
      {selectedDevice && selectedDevice.prediction && (
        <div>
          <p className="text-white/40 text-xs uppercase tracking-wide font-medium mb-3">Report Preview</p>
          <div ref={reportRef} className="rounded-2xl border border-white/5 overflow-hidden">
            <ReportDocument device={selectedDevice} prediction={selectedDevice.prediction} />
          </div>
        </div>
      )}
    </div>
  );
}
