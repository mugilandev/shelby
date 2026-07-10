import { useCallback } from 'react';
import {
  collection, addDoc, updateDoc, deleteDoc, doc, getDocs,
  query, where, orderBy, serverTimestamp, Timestamp
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useDeviceStore } from '@/store/deviceStore';
import { useAuthStore } from '@/store/authStore';
import { Device, DeviceFormData } from '@/types';
import { generateId } from '@/lib/utils';
import { pushNotification } from '@/store/notificationStore';

function timestampToString(val: unknown): string {
  if (!val) return new Date().toISOString();
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

export function useDevices() {
  const { user } = useAuthStore();
  const { devices, setDevices, addDevice, updateDevice, removeDevice, setLoading } = useDeviceStore();

  const fetchDevices = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      let devs: Device[] = [];
      try {
        const q = user.role === 'superadmin'
          ? query(collection(db, 'devices'))
          : query(collection(db, 'devices'), where('ownerUid', '==', user.uid));
        const snap = await getDocs(q);
        devs = snap.docs.map(d => {
          const data = d.data();
          return {
            ...data,
            deviceId: d.id,
            createdAt: timestampToString(data.createdAt),
            updatedAt: timestampToString(data.updatedAt),
          } as Device;
        });
      } catch (firestoreError: any) {
        console.warn('Firestore fetch failed, falling back to localStorage:', firestoreError);
        const localData = localStorage.getItem(`devices_${user.uid}`);
        if (localData) {
          devs = JSON.parse(localData);
        }
      }
      // Sort in-memory to prevent missing Firestore index errors
      devs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setDevices(devs);
    } catch (err) {
      console.error('Failed to fetch devices', err);
    } finally {
      setLoading(false);
    }
  }, [user, setDevices, setLoading]);

  const createDevice = useCallback(async (formData: DeviceFormData): Promise<Device> => {
    if (!user) throw new Error('Not authenticated');
    const deviceId = generateId();
    const device: Omit<Device, 'createdAt' | 'updatedAt'> = {
      deviceId,
      ownerUid: user.uid,
      deviceName: formData.deviceName,
      manufacturer: formData.manufacturer,
      model: formData.model,
      category: formData.category,
      serialNumber: formData.serialNumber,
      installationDate: formData.installationDate,
      location: formData.location,
      notes: formData.notes,
      sensorData: {
        temperature: formData.temperature,
        voltage: formData.voltage,
        current: formData.current,
        battery: formData.battery,
        humidity: formData.humidity,
        fanSpeed: formData.fanSpeed,
        cpuUsage: formData.cpuUsage,
        ramUsage: formData.ramUsage,
        age: formData.age,
        operatingHours: formData.operatingHours,
        restartCount: formData.restartCount,
        errorLogs: formData.errorLogs,
      },
    };

    let finalId = deviceId;
    try {
      const docRef = await addDoc(collection(db, 'devices'), {
        ...device,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      finalId = docRef.id;
    } catch (firestoreError: any) {
      console.warn('Firestore addDoc failed, using generated ID:', firestoreError);
    }

    const now = new Date().toISOString();
    const full: Device = { ...device, deviceId: finalId, createdAt: now, updatedAt: now };

    // Update state and sync to localStorage
    const currentDevices = useDeviceStore.getState().devices;
    const updatedDevices = [full, ...currentDevices];
    localStorage.setItem(`devices_${user.uid}`, JSON.stringify(updatedDevices));

    addDevice(full);
    pushNotification({
      type: 'device',
      title: '➕ Device Added',
      message: `${formData.deviceName} (${formData.manufacturer} ${formData.model}) registered`,
    });
    return full;
  }, [user, addDevice]);

  const editDevice = useCallback(async (deviceId: string, formData: Partial<DeviceFormData>): Promise<void> => {
    if (!user) return;
    const ref = doc(db, 'devices', deviceId);
    const updates: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (formData.deviceName) updates.deviceName = formData.deviceName;
    if (formData.manufacturer) updates.manufacturer = formData.manufacturer;
    if (formData.model) updates.model = formData.model;
    if (formData.category) updates.category = formData.category;
    if (formData.location) updates.location = formData.location;
    if (formData.notes !== undefined) updates.notes = formData.notes;

    const sensor: Record<string, number> = {};
    if (formData.temperature !== undefined) sensor.temperature = formData.temperature;
    if (formData.voltage !== undefined) sensor.voltage = formData.voltage;
    if (formData.current !== undefined) sensor.current = formData.current;
    if (formData.battery !== undefined) sensor.battery = formData.battery;
    if (formData.humidity !== undefined) sensor.humidity = formData.humidity;
    if (formData.fanSpeed !== undefined) sensor.fanSpeed = formData.fanSpeed;
    if (formData.cpuUsage !== undefined) sensor.cpuUsage = formData.cpuUsage;
    if (formData.ramUsage !== undefined) sensor.ramUsage = formData.ramUsage;
    if (formData.age !== undefined) sensor.age = formData.age;
    if (formData.operatingHours !== undefined) sensor.operatingHours = formData.operatingHours;
    if (formData.restartCount !== undefined) sensor.restartCount = formData.restartCount;
    if (formData.errorLogs !== undefined) sensor.errorLogs = formData.errorLogs;
    if (Object.keys(sensor).length > 0) updates['sensorData'] = sensor;

    try {
      await updateDoc(ref, updates);
    } catch (firestoreError: any) {
      console.warn('Firestore updateDoc failed, editing in localStorage:', firestoreError);
    }

    const now = new Date().toISOString();
    const currentDevices = useDeviceStore.getState().devices;
    const updatedDevices = currentDevices.map(d => {
      if (d.deviceId === deviceId) {
        return {
          ...d,
          ...updates,
          sensorData: { ...d.sensorData, ...sensor },
          updatedAt: now
        } as Device;
      }
      return d;
    });
    localStorage.setItem(`devices_${user.uid}`, JSON.stringify(updatedDevices));
    // Get current device from store to merge sensorData correctly
    const dev = currentDevices.find(d => d.deviceId === deviceId);
    const mergedSensorData = dev ? { ...dev.sensorData, ...sensor } : undefined;
    updateDevice(deviceId, { ...updates, sensorData: mergedSensorData, updatedAt: now } as Partial<Device>);
  }, [user, updateDevice]);

  const deleteDevice = useCallback(async (deviceId: string): Promise<void> => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'devices', deviceId));
    } catch (firestoreError: any) {
      console.warn('Firestore deleteDoc failed, deleting in localStorage:', firestoreError);
    }

    const currentDevices = useDeviceStore.getState().devices;
    const updatedDevices = currentDevices.filter(d => d.deviceId !== deviceId);
    localStorage.setItem(`devices_${user.uid}`, JSON.stringify(updatedDevices));
    removeDevice(deviceId);
  }, [user, removeDevice]);

  return { devices, fetchDevices, createDevice, editDevice, deleteDevice };
}
