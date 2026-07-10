// TypeScript type definitions for PredictX AI

export interface User {
  uid: string;
  name: string;
  email: string;
  photoURL?: string;
  role: 'superadmin' | 'admin' | 'user';
  createdAt: string;
  lastLogin: string;
}

export interface Device {
  deviceId: string;
  ownerUid: string;
  deviceName: string;
  manufacturer: string;
  model: string;
  category: string;
  serialNumber: string;
  installationDate: string;
  location: string;
  notes: string;
  sensorData: SensorData;
  prediction?: PredictionResult;
  createdAt: string;
  updatedAt: string;
}

export interface SensorData {
  temperature: number;
  voltage: number;
  current: number;
  battery: number;
  humidity: number;
  fanSpeed: number;
  cpuUsage: number;
  ramUsage: number;
  age: number;
  operatingHours: number;
  restartCount: number;
  errorLogs: number;
}

export interface FeatureImportance {
  feature: string;
  importance: number;
  contribution: 'positive' | 'negative';
}

export interface PredictionResult {
  predictionId?: string;
  deviceId?: string;
  ownerUid?: string;
  healthScore: number;
  failureProbability: number;
  predictedFailure: string;
  confidenceScore: number;
  riskLevel: 'Low' | 'Moderate' | 'High' | 'Critical';
  remainingUsefulLife: number;
  expectedMaintenanceDate: string;
  featureImportance: FeatureImportance[];
  recommendations: string[];
  predictionTime: number;
  createdAt?: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'success' | 'warning' | 'error' | 'info';
  read: boolean;
  createdAt: string;
}

export interface Report {
  reportId: string;
  ownerUid: string;
  deviceId: string;
  deviceName: string;
  pdfUrl?: string;
  createdAt: string;
}

export interface DeviceFormData {
  deviceName: string;
  manufacturer: string;
  model: string;
  category: string;
  serialNumber: string;
  installationDate: string;
  location: string;
  notes: string;
  temperature: number;
  voltage: number;
  current: number;
  battery: number;
  humidity: number;
  fanSpeed: number;
  cpuUsage: number;
  ramUsage: number;
  age: number;
  operatingHours: number;
  restartCount: number;
  errorLogs: number;
}

export type RiskLevel = 'Low' | 'Moderate' | 'High' | 'Critical';

export const DEVICE_CATEGORIES = [
  'Server', 'Workstation', 'Laptop', 'IoT Device', 'Industrial Machine',
  'Network Equipment', 'Storage Device', 'Power Supply', 'Sensor', 'Other'
];

export const FAILURE_TYPES = [
  'None', 'Battery Failure', 'Cooling Fan Failure', 'Power Supply Failure',
  'Motherboard Failure', 'Hard Disk Failure', 'SSD Failure', 'Memory Failure',
  'Voltage Instability', 'Overheating', 'Sensor Failure', 'Unknown Failure'
];

export interface TroubleshootRequest {
  productName: string;
  productId: string;
  problem: string;
}

export interface TroubleshootResponse {
  manualExcerpt: string;
  solutions: string[];
  suggestions: string[];
  isCritical: boolean;
  expertAdvice?: string;
}
