import { useCallback } from 'react';
import {
  collection, addDoc, deleteDoc, doc, getDocs,
  query, where, orderBy, serverTimestamp, Timestamp
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useDeviceStore } from '@/store/deviceStore';
import { useAuthStore } from '@/store/authStore';
import { PredictionResult, SensorData } from '@/types';
import apiClient from '@/lib/axios';
import { generateId } from '@/lib/utils';
import { pushNotification } from '@/store/notificationStore';

function timestampToString(val: unknown): string {
  if (!val) return new Date().toISOString();
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

export function usePredictions() {
  const { user } = useAuthStore();
  const { predictions, setPredictions, addPrediction } = useDeviceStore();

  const fetchPredictions = useCallback(async () => {
    if (!user) return;
    try {
      const q = user.role === 'superadmin'
        ? query(collection(db, 'predictions'))
        : query(collection(db, 'predictions'), where('ownerUid', '==', user.uid));
      const snap = await getDocs(q);
      const preds: PredictionResult[] = snap.docs.map(d => {
        const data = d.data();
        return {
          ...data,
          predictionId: d.id,
          createdAt: timestampToString(data.createdAt),
        } as PredictionResult;
      });
      // Sort in-memory to prevent missing Firestore index errors
      preds.sort((a, b) => new Date(b.createdAt || '').getTime() - new Date(a.createdAt || '').getTime());
      setPredictions(preds);
    } catch (err) {
      console.error('Failed to fetch predictions', err);
    }
  }, [user, setPredictions]);

  const runPrediction = useCallback(async (
    sensorData: SensorData,
    deviceId: string,
    deviceName: string
  ): Promise<PredictionResult> => {
    if (!user) throw new Error('Not authenticated');

    // Call the FastAPI backend
    const response = await apiClient.post('/predict', {
      temperature: sensorData.temperature,
      voltage: sensorData.voltage,
      current: sensorData.current,
      battery: sensorData.battery,
      humidity: sensorData.humidity,
      fan_speed: sensorData.fanSpeed,
      cpu_usage: sensorData.cpuUsage,
      ram_usage: sensorData.ramUsage,
      age: sensorData.age,
      operating_hours: sensorData.operatingHours,
      restart_count: sensorData.restartCount,
      error_logs: sensorData.errorLogs,
    });

    const apiResult = response.data;
    const now = new Date().toISOString();

    const prediction: PredictionResult = {
      predictionId: generateId(),
      deviceId,
      ownerUid: user.uid,
      healthScore: apiResult.health_score,
      failureProbability: apiResult.failure_probability,
      predictedFailure: apiResult.predicted_failure,
      confidenceScore: apiResult.confidence_score,
      riskLevel: apiResult.risk_level,
      remainingUsefulLife: apiResult.remaining_useful_life,
      expectedMaintenanceDate: apiResult.expected_maintenance_date,
      featureImportance: apiResult.feature_importance,
      recommendations: apiResult.recommendations,
      predictionTime: apiResult.prediction_time,
      createdAt: now,
    };

    // Store in Firestore
    let finalId = prediction.predictionId;
    try {
      const docRef = await addDoc(collection(db, 'predictions'), {
        ...prediction,
        deviceName,
        createdAt: serverTimestamp(),
      });
      if (docRef.id) finalId = docRef.id;
    } catch (firestoreError: any) {
      console.warn('Firestore addDoc failed for prediction, using generated ID:', firestoreError);
    }

    const stored = { ...prediction, predictionId: finalId };
    
    // Sync store and localStorage
    const currentPredictions = useDeviceStore.getState().predictions;
    const updatedPredictions = [stored, ...currentPredictions];
    localStorage.setItem(`predictions_${user.uid}`, JSON.stringify(updatedPredictions));

    addPrediction(stored);
    pushNotification({
      type: stored.riskLevel === 'Critical' || stored.riskLevel === 'High' ? 'warning' : 'prediction',
      title: stored.riskLevel === 'Critical' ? '⚠️ Critical Risk Detected' : stored.riskLevel === 'High' ? '🟠 High Risk Detected' : '✅ Prediction Complete',
      message: `${deviceName} — Risk: ${stored.riskLevel} | Health: ${Math.round(stored.healthScore)}% | RUL: ${stored.remainingUsefulLife} days`,
    });
    return stored;
  }, [user, addPrediction]);

  const deletePrediction = useCallback(async (predictionId: string): Promise<void> => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'predictions', predictionId));
    } catch (firestoreError: any) {
      console.warn('Firestore deleteDoc failed for prediction, deleting in localStorage:', firestoreError);
    }
    const current = useDeviceStore.getState().predictions;
    const updated = current.filter(p => p.predictionId !== predictionId);
    localStorage.setItem(`predictions_${user.uid}`, JSON.stringify(updated));
    const { setPredictions: set } = useDeviceStore.getState();
    set(updated);
  }, [user]);

  return { predictions, fetchPredictions, runPrediction, deletePrediction };
}
