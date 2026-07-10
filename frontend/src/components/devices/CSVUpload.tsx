import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, FileText, X, Check, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { DeviceFormData } from '@/types';
import { pushNotification } from '@/store/notificationStore';

interface CSVUploadProps {
  onUpload: (devices: DeviceFormData[]) => Promise<void>;
  onClose: () => void;
}

function parseCSV(text: string): DeviceFormData[] {
  const lines = text.trim().split('\n');
  if (lines.length < 2) throw new Error('CSV must have at least a header and one data row');

  const headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/\s+/g, '_'));
  const required = ['device_name', 'manufacturer', 'model', 'temperature', 'voltage', 'battery'];
  for (const r of required) {
    if (!headers.includes(r)) throw new Error(`Missing required column: ${r}`);
  }

  return lines.slice(1).map((line, idx) => {
    const cols = line.split(',').map(c => c.trim());
    const row: Record<string, string> = {};
    headers.forEach((h, i) => { row[h] = cols[i] || '0'; });

    return {
      deviceName: row['device_name'] || `Device ${idx + 1}`,
      manufacturer: row['manufacturer'] || 'Unknown',
      model: row['model'] || 'Unknown',
      category: row['category'] || 'Other',
      serialNumber: row['serial_number'] || `SN-${Date.now()}-${idx}`,
      installationDate: row['installation_date'] || new Date().toISOString().split('T')[0],
      location: row['location'] || '',
      notes: row['notes'] || '',
      temperature: parseFloat(row['temperature']) || 45,
      voltage: parseFloat(row['voltage']) || 220,
      current: parseFloat(row['current']) || 5,
      battery: parseFloat(row['battery']) || 80,
      humidity: parseFloat(row['humidity']) || 50,
      fanSpeed: parseFloat(row['fan_speed']) || 3000,
      cpuUsage: parseFloat(row['cpu_usage']) || 40,
      ramUsage: parseFloat(row['ram_usage']) || 50,
      age: parseFloat(row['age']) || 1,
      operatingHours: parseFloat(row['operating_hours']) || 1000,
      restartCount: parseInt(row['restart_count']) || 0,
      errorLogs: parseInt(row['error_logs']) || 0,
    } as DeviceFormData;
  });
}

export default function CSVUpload({ onUpload, onClose }: CSVUploadProps) {
  const [parsed, setParsed] = useState<DeviceFormData[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [fileName, setFileName] = useState('');

  const onDrop = useCallback((accepted: File[]) => {
    setError(null);
    const file = accepted[0];
    if (!file) return;
    if (!file.name.endsWith('.csv')) {
      setError('Only .csv files are accepted');
      return;
    }
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const devices = parseCSV(text);
        setParsed(devices);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Failed to parse CSV');
      }
    };
    reader.readAsText(file);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop, accept: { 'text/csv': ['.csv'] }, multiple: false
  });

  const handleUpload = async () => {
    if (!parsed) return;
    setUploading(true);
    try {
      await onUpload(parsed);
      pushNotification({
        type: 'import',
        title: '📲 CSV Import Complete',
        message: `${parsed.length} device${parsed.length !== 1 ? 's' : ''} imported from ${fileName}`,
      });
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative w-full max-w-xl rounded-2xl border border-white/10 overflow-hidden"
        style={{ background: '#0B1120' }}
      >
        <div className="flex items-center justify-between p-6 border-b border-white/5">
          <h2 className="text-white font-bold text-lg">Bulk CSV Upload</h2>
          <button onClick={onClose} className="text-white/40 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* Drop zone */}
          <div
            {...getRootProps()}
            className={cn(
              'border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all',
              isDragActive
                ? 'border-primary/60 bg-primary/5'
                : 'border-white/10 hover:border-primary/30 hover:bg-white/2'
            )}
          >
            <input {...getInputProps()} />
            <Upload size={36} className={cn('mx-auto mb-3', isDragActive ? 'text-primary' : 'text-white/20')} />
            {isDragActive ? (
              <p className="text-primary font-medium">Drop your CSV file here</p>
            ) : (
              <>
                <p className="text-white/60 font-medium">Drag & drop a CSV file, or click to browse</p>
                <p className="text-white/30 text-xs mt-1">Required columns: device_name, manufacturer, model, temperature, voltage, battery</p>
              </>
            )}
          </div>

          {/* Error */}
          {error && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-danger/10 border border-danger/20 text-danger text-sm">
              <AlertCircle size={16} className="flex-shrink-0" />
              {error}
            </div>
          )}

          {/* Preview */}
          {parsed && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="flex items-center gap-1.5 text-success text-sm">
                  <Check size={16} />
                  <span className="font-medium">{parsed.length} devices ready</span>
                </div>
                <span className="text-white/30 text-xs">from {fileName}</span>
              </div>
              <div className="max-h-48 overflow-y-auto rounded-xl border border-white/5">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-white/5">
                      <th className="py-2 px-3 text-white/40 font-medium">#</th>
                      <th className="py-2 px-3 text-white/40 font-medium">Device</th>
                      <th className="py-2 px-3 text-white/40 font-medium">Manufacturer</th>
                      <th className="py-2 px-3 text-white/40 font-medium">Temp</th>
                      <th className="py-2 px-3 text-white/40 font-medium">Battery</th>
                    </tr>
                  </thead>
                  <tbody>
                    {parsed.slice(0, 10).map((d, i) => (
                      <tr key={i} className="border-b border-white/5 last:border-0">
                        <td className="py-1.5 px-3 text-white/30">{i + 1}</td>
                        <td className="py-1.5 px-3 text-white">{d.deviceName}</td>
                        <td className="py-1.5 px-3 text-white/60">{d.manufacturer}</td>
                        <td className="py-1.5 px-3 text-white/60">{d.temperature}°C</td>
                        <td className="py-1.5 px-3 text-white/60">{d.battery}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {parsed.length > 10 && (
                  <p className="text-center text-white/30 text-xs py-2">+{parsed.length - 10} more rows</p>
                )}
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-white/10 text-white/60 hover:text-white hover:border-white/20 transition-all text-sm"
            >
              Cancel
            </button>
            <button
              onClick={handleUpload}
              disabled={!parsed || uploading}
              className="flex-1 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-white font-medium text-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {uploading ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <FileText size={16} />
              )}
              {uploading ? 'Uploading...' : `Upload ${parsed?.length || 0} Devices`}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
