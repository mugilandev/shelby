import { create } from 'zustand';
import { Device, PredictionResult } from '@/types';

interface DeviceState {
  devices: Device[];
  predictions: PredictionResult[];
  loading: boolean;
  setDevices: (devices: Device[]) => void;
  addDevice: (device: Device) => void;
  updateDevice: (deviceId: string, device: Partial<Device>) => void;
  removeDevice: (deviceId: string) => void;
  setPredictions: (predictions: PredictionResult[]) => void;
  addPrediction: (prediction: PredictionResult) => void;
  setLoading: (loading: boolean) => void;
}

export const useDeviceStore = create<DeviceState>((set) => ({
  devices: [],
  predictions: [],
  loading: false,
  setDevices: (devices) => set({ devices }),
  addDevice: (device) => set((state) => ({ devices: [device, ...state.devices] })),
  updateDevice: (deviceId, updated) =>
    set((state) => ({
      devices: state.devices.map((d) =>
        d.deviceId === deviceId ? { ...d, ...updated } : d
      ),
    })),
  removeDevice: (deviceId) =>
    set((state) => ({
      devices: state.devices.filter((d) => d.deviceId !== deviceId),
    })),
  setPredictions: (predictions) => set({ predictions }),
  addPrediction: (prediction) =>
    set((state) => ({ predictions: [prediction, ...state.predictions] })),
  setLoading: (loading) => set({ loading }),
}));
