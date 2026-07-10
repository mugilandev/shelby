import React, { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Upload, Grid, List, Loader2, Laptop } from 'lucide-react';
import { useDevices } from '@/hooks/useDevices';
import { usePredictions } from '@/hooks/usePredictions';
import { useDeviceStore } from '@/store/deviceStore';
import DeviceCard from '@/components/devices/DeviceCard';
import DeviceForm from '@/components/devices/DeviceForm';
import CSVUpload from '@/components/devices/CSVUpload';
import LaptopTroubleshooter from '@/components/devices/LaptopTroubleshooter';
import PredictionResultCard from '@/components/prediction/PredictionResult';
import { Device, DeviceFormData, PredictionResult } from '@/types';
import toast from 'react-hot-toast';

export default function Devices() {
  const { devices, fetchDevices, createDevice, editDevice, deleteDevice } = useDevices();
  const { runPrediction } = usePredictions();
  const { loading } = useDeviceStore();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [showCSV, setShowCSV] = useState(false);
  const [showTroubleshooter, setShowTroubleshooter] = useState(false);
  const [editingDevice, setEditingDevice] = useState<Device | null>(null);
  const [predictingDevice, setPredictingDevice] = useState<Device | null>(null);
  const [predictionResult, setPredictionResult] = useState<PredictionResult | null>(null);
  const [predicting, setPredicting] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [page, setPage] = useState(1);
  const perPage = 9;

  useEffect(() => { fetchDevices(); }, [fetchDevices]);

  const filtered = useMemo(() => {
    return devices.filter(d => {
      const matchSearch = search === '' ||
        d.deviceName.toLowerCase().includes(search.toLowerCase()) ||
        d.manufacturer.toLowerCase().includes(search.toLowerCase()) ||
        d.model.toLowerCase().includes(search.toLowerCase());
      const matchCat = categoryFilter === '' || d.category === categoryFilter;
      return matchSearch && matchCat;
    });
  }, [devices, search, categoryFilter]);

  const paginated = filtered.slice((page - 1) * perPage, page * perPage);
  const totalPages = Math.ceil(filtered.length / perPage);
  const categories = [...new Set(devices.map(d => d.category))].filter(Boolean);

  const handleCreate = async (data: DeviceFormData) => {
    try {
      await createDevice(data);
      toast.success('Device added successfully!');
      setShowForm(false);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to add device');
    }
  };

  const handleEdit = async (data: DeviceFormData) => {
    if (!editingDevice) return;
    try {
      await editDevice(editingDevice.deviceId, data);
      toast.success('Device updated!');
      setEditingDevice(null);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to update device');
    }
  };

  const handleDelete = async (deviceId: string) => {
    if (!confirm('Delete this device? This action cannot be undone.')) return;
    try {
      await deleteDevice(deviceId);
      toast.success('Device deleted');
    } catch {
      toast.error('Failed to delete device');
    }
  };

  const handlePredict = async (device: Device) => {
    setPredictingDevice(device);
    setPredicting(true);
    setPredictionResult(null);
    try {
      const result = await runPrediction(device.sensorData, device.deviceId, device.deviceName);
      setPredictionResult(result);
      toast.success('Prediction complete!');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Prediction failed. Is the backend running?');
    } finally {
      setPredicting(false);
    }
  };

  const handleCSVUpload = async (devicesData: DeviceFormData[]) => {
    let success = 0;
    for (const d of devicesData) {
      try { await createDevice(d); success++; } catch {}
    }
    toast.success(`${success}/${devicesData.length} devices imported!`);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-white text-2xl font-bold">Devices</h1>
          <p className="text-white/40 text-sm">{filtered.length} device{filtered.length !== 1 ? 's' : ''} found</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => setShowCSV(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-white/10 text-white/60 hover:text-white hover:border-white/20 text-sm transition-all">
            <Upload size={14} /> CSV
          </button>
          <button
            onClick={() => setShowTroubleshooter(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl border border-accent/30 bg-accent/10 hover:bg-accent/20 text-accent font-medium text-sm transition-all">
            <Laptop size={15} /> Troubleshoot Laptop
          </button>
          <button onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary hover:bg-primary/90 text-white font-medium text-sm transition-all shadow-lg shadow-primary/20">
            <Plus size={16} /> Add Device
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search devices..."
            className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2.5 text-white text-sm placeholder:text-white/20 focus:outline-none focus:border-primary/50 transition-all" />
        </div>
        <select value={categoryFilter} onChange={e => { setCategoryFilter(e.target.value); setPage(1); }}
          className="bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-white/70 text-sm focus:outline-none focus:border-primary/50 transition-all">
          <option value="" className="bg-card">All Categories</option>
          {categories.map(c => <option key={c} value={c} className="bg-card">{c}</option>)}
        </select>
        <div className="flex border border-white/10 rounded-xl overflow-hidden">
          <button onClick={() => setViewMode('grid')}
            className={`px-3 py-2.5 flex items-center ${viewMode === 'grid' ? 'bg-primary/15 text-primary' : 'text-white/40 hover:text-white'} transition-all`}>
            <Grid size={15} />
          </button>
          <button onClick={() => setViewMode('list')}
            className={`px-3 py-2.5 flex items-center ${viewMode === 'list' ? 'bg-primary/15 text-primary' : 'text-white/40 hover:text-white'} transition-all`}>
            <List size={15} />
          </button>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center py-20">
          <Loader2 size={32} className="text-primary animate-spin" />
        </div>
      )}

      {/* Empty state */}
      {!loading && filtered.length === 0 && (
        <div className="text-center py-20 rounded-2xl border border-white/5" style={{ background: 'rgba(11,17,32,0.5)' }}>
          <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto mb-4">
            <Plus size={24} className="text-primary" />
          </div>
          <p className="text-white/40 font-medium">No devices found</p>
          <p className="text-white/20 text-sm mt-1">Add a device or import from CSV to get started</p>
        </div>
      )}

      {/* Device grid */}
      {!loading && paginated.length > 0 && (
        <div className={viewMode === 'grid'
          ? 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4'
          : 'space-y-3'
        }>
          {paginated.map((device, i) => (
            <DeviceCard
              key={device.deviceId}
              device={device}
              onEdit={setEditingDevice}
              onDelete={handleDelete}
              onPredict={handlePredict}
              delay={i * 0.05}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
            <button key={p} onClick={() => setPage(p)}
              className={`w-8 h-8 rounded-lg text-sm font-medium transition-all ${
                p === page ? 'bg-primary text-white' : 'bg-white/5 text-white/50 hover:bg-white/10'
              }`}>{p}</button>
          ))}
        </div>
      )}

      {/* Prediction result panel */}
      <AnimatePresence>
        {(predicting || predictionResult) && predictingDevice && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
              onClick={() => { setPredictionResult(null); setPredictingDevice(null); }} />
            <motion.div initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 50 }}
              className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto">
              {predicting ? (
                <div className="rounded-2xl border border-primary/20 p-10 text-center" style={{ background: '#0B1120' }}>
                  <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto mb-4">
                    <Loader2 size={28} className="text-primary animate-spin" />
                  </div>
                  <p className="text-white font-semibold text-lg mb-2">Running AI Analysis</p>
                  <p className="text-white/40 text-sm">Analyzing {predictingDevice.deviceName} sensor data...</p>
                </div>
              ) : predictionResult ? (
                <PredictionResultCard
                  result={predictionResult}
                  deviceName={predictingDevice.deviceName}
                  onClose={() => { setPredictionResult(null); setPredictingDevice(null); }}
                />
              ) : null}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Forms */}
      {showForm && <DeviceForm title="Add New Device" onSubmit={handleCreate} onClose={() => setShowForm(false)} />}
      {editingDevice && (
        <DeviceForm
          title={`Edit: ${editingDevice.deviceName}`}
          onSubmit={handleEdit}
          onClose={() => setEditingDevice(null)}
          defaultValues={{
            deviceName: editingDevice.deviceName,
            manufacturer: editingDevice.manufacturer,
            model: editingDevice.model,
            category: editingDevice.category,
            serialNumber: editingDevice.serialNumber,
            installationDate: editingDevice.installationDate,
            location: editingDevice.location,
            notes: editingDevice.notes,
            ...editingDevice.sensorData,
            fanSpeed: editingDevice.sensorData.fanSpeed,
            cpuUsage: editingDevice.sensorData.cpuUsage,
            ramUsage: editingDevice.sensorData.ramUsage,
            operatingHours: editingDevice.sensorData.operatingHours,
            restartCount: editingDevice.sensorData.restartCount,
            errorLogs: editingDevice.sensorData.errorLogs,
          }}
        />
      )}
      {showCSV && <CSVUpload onUpload={handleCSVUpload} onClose={() => setShowCSV(false)} />}
      {showTroubleshooter && <LaptopTroubleshooter onClose={() => setShowTroubleshooter(false)} />}
    </div>
  );
}
