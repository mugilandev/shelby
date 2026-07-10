import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, Save, Thermometer, Zap, Battery, Wind, Cpu, HardDrive, Clock, AlertTriangle } from 'lucide-react';
import { DeviceFormData, DEVICE_CATEGORIES } from '@/types';
import { cn } from '@/lib/utils';

const deviceSchema = z.object({
  deviceName: z.string().min(1, 'Device name is required').max(100),
  manufacturer: z.string().min(1, 'Manufacturer is required').max(100),
  model: z.string().min(1, 'Model is required').max(100),
  category: z.string().min(1, 'Category is required'),
  serialNumber: z.string().min(1, 'Serial number is required'),
  installationDate: z.string().min(1, 'Installation date is required'),
  location: z.string().min(1, 'Location is required'),
  notes: z.string().optional().default(''),
  temperature: z.number().min(0).max(150),
  voltage: z.number().min(0).max(300),
  current: z.number().min(0).max(100),
  battery: z.number().min(0).max(100),
  humidity: z.number().min(0).max(100),
  fanSpeed: z.number().min(0).max(10000),
  cpuUsage: z.number().min(0).max(100),
  ramUsage: z.number().min(0).max(100),
  age: z.number().min(0).max(50),
  operatingHours: z.number().min(0).max(200000),
  restartCount: z.number().int().min(0),
  errorLogs: z.number().int().min(0),
});

interface DeviceFormProps {
  onSubmit: (data: DeviceFormData) => Promise<void>;
  onClose: () => void;
  defaultValues?: Partial<DeviceFormData>;
  title: string;
}

function Field({ label, error, children, icon: Icon }: {
  label: string; error?: any; children: React.ReactNode; icon?: React.ElementType
}) {
  const errorMessage = error && (typeof error === 'string' ? error : error.message);
  return (
    <div>
      <label className="flex items-center gap-1.5 text-xs font-medium text-white/60 mb-1.5 uppercase tracking-wide">
        {Icon && <Icon size={12} />}
        {label}
      </label>
      {children}
      {errorMessage && <p className="text-danger text-xs mt-1">{String(errorMessage)}</p>}
    </div>
  );
}

function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={cn(
        'w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white text-sm placeholder:text-white/20',
        'focus:outline-none focus:border-primary/50 focus:bg-white/8 transition-all',
        className
      )}
    />
  );
}

export default function DeviceForm({ onSubmit, onClose, defaultValues, title }: DeviceFormProps) {
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'info' | 'sensors'>('info');

  const { register, handleSubmit, formState: { errors } } = useForm<any>({
    resolver: zodResolver(deviceSchema) as any,
    defaultValues: {
      temperature: 45, voltage: 220, current: 5, battery: 80, humidity: 50,
      fanSpeed: 3000, cpuUsage: 40, ramUsage: 50, age: 1, operatingHours: 1000,
      restartCount: 0, errorLogs: 0, installationDate: new Date().toISOString().split('T')[0],
      ...defaultValues,
    },
  });

  const onFormSubmit = async (data: any) => {
    setLoading(true);
    try {
      await onSubmit(data as DeviceFormData);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'info', label: 'Device Info' },
    { id: 'sensors', label: 'Sensor Data' },
  ] as const;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          onClick={onClose}
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="relative w-full max-w-2xl max-h-[90vh] overflow-hidden rounded-2xl border border-white/10 flex flex-col"
          style={{ background: '#0B1120' }}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-white/5">
            <h2 className="text-white font-bold text-lg">{title}</h2>
            <button onClick={onClose} className="text-white/40 hover:text-white transition-colors">
              <X size={20} />
            </button>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 p-4 border-b border-white/5">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'flex-1 py-2 px-4 rounded-xl text-sm font-medium transition-all',
                  activeTab === tab.id
                    ? 'bg-primary/15 text-primary border border-primary/20'
                    : 'text-white/50 hover:text-white hover:bg-white/5'
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit(onFormSubmit)} className="flex-1 overflow-y-auto">
            <div className="p-6">
              {activeTab === 'info' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field label="Device Name" error={errors.deviceName?.message}>
                    <Input {...register('deviceName')} placeholder="e.g. Server Rack A1" />
                  </Field>
                  <Field label="Manufacturer" error={errors.manufacturer?.message}>
                    <Input {...register('manufacturer')} placeholder="e.g. Dell, HP" />
                  </Field>
                  <Field label="Model" error={errors.model?.message}>
                    <Input {...register('model')} placeholder="e.g. PowerEdge R740" />
                  </Field>
                  <Field label="Category" error={errors.category?.message}>
                    <select
                      {...register('category')}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-primary/50 transition-all"
                    >
                      <option value="" className="bg-card">Select category</option>
                      {DEVICE_CATEGORIES.map(c => (
                        <option key={c} value={c} className="bg-card">{c}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Serial Number" error={errors.serialNumber?.message}>
                    <Input {...register('serialNumber')} placeholder="e.g. SN-2024-001" />
                  </Field>
                  <Field label="Installation Date" error={errors.installationDate?.message}>
                    <Input type="date" {...register('installationDate')} />
                  </Field>
                  <Field label="Location" error={errors.location?.message}>
                    <Input {...register('location')} placeholder="e.g. Data Center, Room 3B" />
                  </Field>
                  <Field label="Notes" error={errors.notes?.message}>
                    <Input {...register('notes')} placeholder="Optional notes..." />
                  </Field>
                </div>
              )}

              {activeTab === 'sensors' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field label="Temperature (°C)" error={errors.temperature?.message} icon={Thermometer}>
                    <Input type="number" step="0.1" {...register('temperature', { valueAsNumber: true })} />
                  </Field>
                  <Field label="Voltage (V)" error={errors.voltage?.message} icon={Zap}>
                    <Input type="number" step="0.1" {...register('voltage', { valueAsNumber: true })} />
                  </Field>
                  <Field label="Current (A)" error={errors.current?.message} icon={Zap}>
                    <Input type="number" step="0.1" {...register('current', { valueAsNumber: true })} />
                  </Field>
                  <Field label="Battery Health (%)" error={errors.battery?.message} icon={Battery}>
                    <Input type="number" step="0.1" min="0" max="100" {...register('battery', { valueAsNumber: true })} />
                  </Field>
                  <Field label="Humidity (%)" error={errors.humidity?.message}>
                    <Input type="number" step="0.1" min="0" max="100" {...register('humidity', { valueAsNumber: true })} />
                  </Field>
                  <Field label="Fan Speed (RPM)" error={errors.fanSpeed?.message} icon={Wind}>
                    <Input type="number" step="1" {...register('fanSpeed', { valueAsNumber: true })} />
                  </Field>
                  <Field label="CPU Usage (%)" error={errors.cpuUsage?.message} icon={Cpu}>
                    <Input type="number" step="0.1" min="0" max="100" {...register('cpuUsage', { valueAsNumber: true })} />
                  </Field>
                  <Field label="RAM Usage (%)" error={errors.ramUsage?.message} icon={HardDrive}>
                    <Input type="number" step="0.1" min="0" max="100" {...register('ramUsage', { valueAsNumber: true })} />
                  </Field>
                  <Field label="Device Age (years)" error={errors.age?.message} icon={Clock}>
                    <Input type="number" step="0.1" min="0" {...register('age', { valueAsNumber: true })} />
                  </Field>
                  <Field label="Operating Hours" error={errors.operatingHours?.message} icon={Clock}>
                    <Input type="number" step="1" min="0" {...register('operatingHours', { valueAsNumber: true })} />
                  </Field>
                  <Field label="Restart Count" error={errors.restartCount?.message} icon={AlertTriangle}>
                    <Input type="number" step="1" min="0" {...register('restartCount', { valueAsNumber: true })} />
                  </Field>
                  <Field label="Error Log Count" error={errors.errorLogs?.message} icon={AlertTriangle}>
                    <Input type="number" step="1" min="0" {...register('errorLogs', { valueAsNumber: true })} />
                  </Field>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-white/5 flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 rounded-xl border border-white/10 text-white/60 hover:text-white hover:border-white/20 transition-all text-sm font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-white font-medium text-sm transition-all flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {loading ? (
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Save size={16} />
                )}
                {loading ? 'Saving...' : 'Save Device'}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
